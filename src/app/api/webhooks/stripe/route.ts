import type Stripe from 'stripe';
import { apiError } from '@/lib/api/http';
import { fulfillPaymentLinkCheckout, fulfillProfessionalCheckout, fulfillSubscriptionObject, fulfillTeamSubscription, resolveOrganizationForObject } from '@/lib/billing/fulfillment';
import { organizationForCustomer, resetMonthlyAllowance, setTeamEntitlement } from '@/lib/billing/database';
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

  let note: string | null = null;

  try {
    // checkout.session.completed covers instant card payments; async_payment_succeeded
    // covers delayed-notification payment methods (bank debits, transfers, etc.).
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const session = event.data.object;
      if (session.metadata?.tier === 'professional') {
        await fulfillProfessionalCheckout(session);
      } else if (!session.metadata?.tier) {
        // Payment Link purchase (no application metadata): resolve tier from the price.
        const result = await fulfillPaymentLinkCheckout(session);
        if (result.outcome === 'unmatched') {
          note = `UNMATCHED_PAYMENT: ${result.tier} purchase could not be tied to an organization; awaiting email reconciliation.`;
        } else if (result.outcome === 'ignored') {
          note = `IGNORED: ${result.reason}`;
        }
      }
      // metadata.tier === 'team' (server-created checkout) is granted via subscription events.
    }

    if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object;
      const organizationId = await resolveOrganizationForObject(subscription);
      if (!organizationId) {
        note = 'UNMATCHED_SUBSCRIPTION: organization could not be resolved.';
      } else if (event.type === 'customer.subscription.deleted') {
        const synced = await fulfillSubscriptionObject({ ...subscription, status: 'canceled' }, organizationId);
        if (!synced) await setTeamEntitlement({ organizationId, status: 'canceled', stripeSubscription: subscription });
      } else {
        const synced = await fulfillSubscriptionObject(subscription, organizationId);
        if (!synced) {
          // Not a Payment Link catalog price: only the server-created team contract is supported.
          await fulfillTeamSubscription(subscription, organizationId);
        }
      }
    }

    if (event.type === 'invoice.payment_failed' || event.type === 'invoice.payment_succeeded') {
      const invoice = event.data.object;
      const id = customerId(invoice.customer);
      const organizationId = id ? await organizationForCustomer(id) : null;
      if (!organizationId) {
        note = 'UNMATCHED_INVOICE: organization could not be resolved.';
      } else if (event.type === 'invoice.payment_failed') {
        const subscriptions = await getStripe().subscriptions.list({ customer: id ?? undefined, status: 'all', limit: 20 });
        for (const subscription of subscriptions.data) {
          if (subscription.status === 'active' || subscription.status === 'trialing' || subscription.status === 'past_due') {
            await fulfillSubscriptionObject({ ...subscription, status: 'past_due' }, organizationId);
          }
        }
      } else {
        const subscriptions = await getStripe().subscriptions.list({ customer: id ?? undefined, status: 'all', limit: 20 });
        for (const subscription of subscriptions.data) {
          if (subscription.status === 'active' || subscription.status === 'trialing') {
            const synced = await fulfillSubscriptionObject(subscription, organizationId);
            // Successful renewal invoice: refresh metered monthly allowances (e.g. consultant 10/month).
            if (synced) await resetMonthlyAllowance({ organizationId, tier: synced.tier });
          }
        }
      }
    }

    await admin.from('org_stripe_events').update({ processed_at: new Date().toISOString(), status: 'completed', ...(note ? { processing_error: note } : {}) }).eq('stripe_event_id', event.id);
    return Response.json({ received: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Webhook processing failed.';
    await admin.from('org_stripe_events').update({ processing_error: message, status: 'failed' }).eq('stripe_event_id', event.id);
    return apiError('WEBHOOK_PROCESSING_ERROR', message, 500);
  }
}
