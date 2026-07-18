import type Stripe from 'stripe';
import { apiError } from '@/lib/api/http';
import { assertCheckoutPriceContract, assertProfessionalCheckoutFulfillment, assertTeamSubscriptionFulfillment, getStripe, PRICE_IDS } from '@/lib/billing/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { grantProfessional, organizationForCustomer, setTeamEntitlement } from '@/lib/billing/database';

export const runtime = 'nodejs';

function customerId(value: string | Stripe.Customer | Stripe.DeletedCustomer | null): string | null {
  return typeof value === 'string' ? value : value?.id ?? null;
}

async function resolveOrganization(object: { customer?: string | Stripe.Customer | Stripe.DeletedCustomer | null; metadata?: Stripe.Metadata | null }): Promise<string | null> {
  const metadataOrganization = object.metadata?.organization_id;
  if (metadataOrganization) return metadataOrganization;
  const id = customerId(object.customer ?? null);
  return id ? organizationForCustomer(id) : null;
}

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return apiError('WEBHOOK_CONFIGURATION_ERROR', 'Stripe webhook configuration is missing.', 503);
  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, secret);
  } catch {
    return apiError('INVALID_SIGNATURE', 'Stripe webhook signature is invalid.', 400);
  }

  const admin = createAdminClient();
  const { error: eventInsertError } = await admin.from('org_stripe_events').insert({ stripe_event_id: event.id, event_type: event.type, payload: event, status: 'submitted' });
  if (eventInsertError?.code === '23505') return Response.json({ received: true, duplicate: true });
  if (eventInsertError) return apiError('WEBHOOK_PERSISTENCE_ERROR', eventInsertError.message, 500);

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const organizationId = session.metadata?.organization_id;
      if (!organizationId) throw new Error('Checkout session is missing organization metadata.');
      if (session.metadata?.tier === 'professional') {
        assertProfessionalCheckoutFulfillment(session);
        const configuredPriceId = PRICE_IDS.professional();
        if (!configuredPriceId) throw new Error('Professional price is not configured.');
        await assertCheckoutPriceContract('professional', configuredPriceId);
        const id = customerId(session.customer);
        const customerOrganization = id ? await organizationForCustomer(id) : null;
        if (!id || customerOrganization !== organizationId) throw new Error('Checkout customer does not belong to the metadata organization.');
        const lineItems = await getStripe().checkout.sessions.listLineItems(session.id, { limit: 2 });
        if (lineItems.data.length !== 1 || lineItems.data[0]?.price?.id !== configuredPriceId || lineItems.data[0]?.quantity !== 1) {
          throw new Error('Professional checkout line item does not match the configured product.');
        }
        await grantProfessional(organizationId);
      }
    }

    if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object;
      const organizationId = await resolveOrganization(subscription);
      if (!organizationId) throw new Error('Subscription organization could not be resolved.');
      const configuredPriceId = PRICE_IDS.team();
      if (!configuredPriceId) throw new Error('Team price is not configured.');
      assertTeamSubscriptionFulfillment(subscription, configuredPriceId);
      await assertCheckoutPriceContract('team', configuredPriceId);
      const active = subscription.status === 'active' || subscription.status === 'trialing';
      const status = event.type === 'customer.subscription.deleted' || subscription.status === 'canceled' ? 'canceled' : active ? 'active' : subscription.status === 'past_due' || subscription.status === 'unpaid' ? 'past_due' : 'expired';
      await setTeamEntitlement({ organizationId, status, stripeSubscription: subscription });
    }

    if (event.type === 'invoice.payment_failed' || event.type === 'invoice.payment_succeeded') {
      const invoice = event.data.object;
      const id = customerId(invoice.customer);
      const organizationId = id ? await organizationForCustomer(id) : null;
      if (!organizationId) throw new Error('Invoice organization could not be resolved.');
      if (event.type === 'invoice.payment_failed') await setTeamEntitlement({ organizationId, status: 'past_due' });
      if (event.type === 'invoice.payment_succeeded') {
        const subscriptions = await getStripe().subscriptions.list({ customer: id ?? undefined, status: 'all', limit: 10 });
        const subscription = subscriptions.data.find((item) => item.status === 'active' || item.status === 'trialing');
        if (subscription) await setTeamEntitlement({ organizationId, status: 'active', stripeSubscription: subscription });
      }
    }

    await admin.from('org_stripe_events').update({ processed_at: new Date().toISOString(), status: 'completed' }).eq('stripe_event_id', event.id);
    return Response.json({ received: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Webhook processing failed.';
    await admin.from('org_stripe_events').update({ processing_error: message, status: 'failed' }).eq('stripe_event_id', event.id);
    return apiError('WEBHOOK_PROCESSING_ERROR', message, 500);
  }
}
