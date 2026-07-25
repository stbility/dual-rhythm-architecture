import type Stripe from 'stripe';
import { apiError } from '@/lib/api/http';
import { fulfillProfessionalCheckout, fulfillTeamSubscription, resolveOrganizationForObject } from '@/lib/billing/fulfillment';
import { organizationForCustomer, setTeamEntitlement } from '@/lib/billing/database';
import { getStripe } from '@/lib/billing/stripe';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

function customerId(value: unknown): string | null {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'id' in value && typeof (value as { id?: unknown }).id === 'string') return (value as { id: string }).id;
  return null;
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
    // checkout.session.completed covers instant card payments; async_payment_succeeded
    // covers delayed-notification payment methods (bank debits, transfers, etc.).
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const session = event.data.object;
      if (session.metadata?.tier === 'professional') {
        await fulfillProfessionalCheckout(session);
      }
    }

    if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object;
      const organizationId = await resolveOrganizationForObject(subscription);
      if (!organizationId) throw new Error('Subscription organization could not be resolved.');
      const status = event.type === 'customer.subscription.deleted' ? 'canceled' : undefined;
      if (status === 'canceled') {
        await setTeamEntitlement({ organizationId, status: 'canceled', stripeSubscription: subscription });
      } else {
        await fulfillTeamSubscription(subscription, organizationId);
      }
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
        if (subscription) await fulfillTeamSubscription(subscription, organizationId);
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
