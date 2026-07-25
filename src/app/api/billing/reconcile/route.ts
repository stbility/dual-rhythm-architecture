import type Stripe from 'stripe';
import { apiError, parseJson } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { fulfillPaymentLinkCheckout, fulfillProfessionalCheckout, fulfillTeamSubscription } from '@/lib/billing/fulfillment';
import { organizationForCustomer } from '@/lib/billing/database';
import { getStripe } from '@/lib/billing/stripe';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

type ReconcileResult = { status: string; tier: string };

function sessionCustomerId(session: Stripe.Checkout.Session): string | null {
  return typeof session.customer === 'string' ? session.customer : session.customer?.id ?? null;
}

function sessionEmail(session: Stripe.Checkout.Session): string | null {
  return session.customer_details?.email ?? session.customer_email ?? null;
}

/**
 * Verifies the caller is entitled to claim this checkout session:
 * organization metadata, client_reference_id, a bound Stripe customer,
 * or the buyer's email matching the caller's verified account email.
 */
async function sessionBelongsToOrganization(session: Stripe.Checkout.Session, organizationId: string, userEmail: string | null): Promise<boolean> {
  if (session.metadata?.organization_id === organizationId) return true;
  if (session.client_reference_id === organizationId) return true;
  const id = sessionCustomerId(session);
  if (id && (await organizationForCustomer(id)) === organizationId) return true;
  const buyerEmail = sessionEmail(session);
  if (buyerEmail && userEmail && buyerEmail.toLowerCase() === userEmail.toLowerCase()) return true;
  return false;
}

async function fulfillSession(session: Stripe.Checkout.Session, organizationId: string): Promise<ReconcileResult> {
  if (session.metadata?.tier === 'professional') {
    const fulfillment = await fulfillProfessionalCheckout(session);
    return { status: fulfillment.granted ? 'granted' : 'already_granted', tier: 'professional' };
  }
  if (session.metadata?.tier === 'team') {
    const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id;
    if (!subscriptionId) throw new Error('Checkout session has no subscription.');
    const subscription = await getStripe().subscriptions.retrieve(subscriptionId);
    const fulfillment = await fulfillTeamSubscription(subscription, organizationId);
    if (fulfillment.status !== 'active') throw new Error(`Subscription is not active (status: ${fulfillment.status}).`);
    return { status: 'granted', tier: 'team' };
  }
  // Payment Link purchase: tier comes from the purchased price; the caller's
  // organization was already verified, so claim it explicitly.
  const result = await fulfillPaymentLinkCheckout(session, organizationId);
  if (result.outcome === 'ignored') throw new Error(result.reason);
  return { status: result.outcome === 'fulfilled' ? (result.granted ? 'granted' : 'already_granted') : 'unmatched', tier: result.tier };
}

/**
 * Self-healing entitlement reconciliation.
 *
 * When a buyer returns from Stripe Checkout, the client posts the checkout session id
 * here. The server verifies the session directly with Stripe and grants the entitlement
 * using the exact same fulfillment path as the signed webhook. This closes the gap where
 * a webhook endpoint is unregistered, misconfigured, or its delivery is lost: the buyer
 * is never left paid-but-unprovisioned.
 *
 * Without a session id ("restore purchase"), the server scans the organization's bound
 * Stripe customer AND Stripe customers matching the caller's verified email — this is
 * how Payment Link purchases made before login are claimed.
 *
 * Idempotent at two levels:
 *  1. A reconciliation audit row (reconcile_<session_id>) dedupes repeat client calls.
 *  2. The entitlement grant itself is keyed by the Stripe session id, so a late webhook
 *     delivery after a successful reconciliation cannot double-grant.
 */
export async function POST(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);

  try {
    const body = await parseJson(request) as { sessionId?: string };
    const sessionId = body.sessionId?.trim();
    if (sessionId && !sessionId.startsWith('cs_')) return apiError('INVALID_SESSION', 'A valid Stripe checkout session id is required.', 400);

    const stripe = getStripe();
    const sessions: Stripe.Checkout.Session[] = [];
    if (sessionId) {
      sessions.push(await stripe.checkout.sessions.retrieve(sessionId));
    } else {
      const candidateCustomers = new Set<string>();
      const { data: customerRow } = await createAdminClient().from('org_stripe_customers').select('stripe_customer_id').eq('organization_id', context.identity.organizationId).maybeSingle();
      if (customerRow?.stripe_customer_id) candidateCustomers.add(customerRow.stripe_customer_id);
      if (context.userEmail) {
        const byEmail = await stripe.customers.list({ email: context.userEmail, limit: 10 });
        for (const customer of byEmail.data) candidateCustomers.add(customer.id);
      }
      if (candidateCustomers.size === 0) return apiError('NO_BILLING_ACCOUNT', 'No Stripe customer is linked to this account.', 404);

      for (const id of candidateCustomers) {
        const listed = await stripe.checkout.sessions.list({ customer: id, status: 'complete', limit: 20 });
        sessions.push(...listed.data);
      }
      // Deduplicate across customers and keep claimable sessions only.
      const seen = new Set<string>();
      const claimable = sessions.filter((session) => {
        if (seen.has(session.id)) return false;
        seen.add(session.id);
        return true;
      });
      if (claimable.length === 0) return apiError('NO_PAYMENT_FOUND', 'No completed payment was found for this account.', 404);
      sessions.length = 0;
      sessions.push(...claimable);
    }

    const admin = createAdminClient();
    const results: ReconcileResult[] = [];
    const failures: string[] = [];
    for (const session of sessions) {
      if (!(await sessionBelongsToOrganization(session, context.identity.organizationId, context.userEmail))) {
        failures.push(`Session ${session.id} does not belong to your account.`);
        continue;
      }
      const auditId = `reconcile_${session.id}`;
      const { error: eventInsertError } = await admin.from('org_stripe_events').insert({
        stripe_event_id: auditId,
        event_type: 'checkout.session.reconciled',
        payload: { sessionId: session.id, organizationId: context.identity.organizationId, userId: context.identity.userId },
        status: 'submitted',
      });
      if (eventInsertError?.code === '23505') { results.push({ status: 'already_reconciled', tier: session.metadata?.tier ?? 'payment-link' }); continue; }
      if (eventInsertError) return apiError('RECONCILE_PERSISTENCE_ERROR', eventInsertError.message, 500);

      try {
        const result = await fulfillSession(session, context.identity.organizationId);
        await admin.from('org_stripe_events').update({ processed_at: new Date().toISOString(), status: 'completed' }).eq('stripe_event_id', auditId);
        results.push(result);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Reconciliation failed.';
        await admin.from('org_stripe_events').update({ processing_error: message, status: 'failed' }).eq('stripe_event_id', auditId);
        failures.push(message);
      }
    }

    if (results.length === 0) return apiError('RECONCILE_FAILED', failures[0] ?? 'Reconciliation failed.', 422);
    return Response.json(sessionId ? results[0] : { status: 'restored', results, failures });
  } catch (error) {
    if (error instanceof SyntaxError) return apiError('INVALID_JSON', error.message, 400);
    return apiError('RECONCILE_ERROR', error instanceof Error ? error.message : 'Reconciliation could not be completed.', 500);
  }
}
