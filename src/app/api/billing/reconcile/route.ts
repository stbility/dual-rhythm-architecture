import type Stripe from 'stripe';
import { apiError, parseJson } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { fulfillProfessionalCheckout, fulfillTeamSubscription } from '@/lib/billing/fulfillment';
import { getStripe } from '@/lib/billing/stripe';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

type ReconcileResult = { status: string; tier: 'professional' | 'team' };

async function fulfillSession(session: Stripe.Checkout.Session, organizationId: string): Promise<ReconcileResult> {
  if (session.metadata?.organization_id !== organizationId) {
    throw new Error('Checkout session does not belong to your organization.');
  }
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
  throw new Error('Checkout session tier is not recognized.');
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
      // Restore-purchase path for buyers who paid before session tracking existed:
      // scan the organization’s own Stripe customer for completed checkout sessions.
      const { data: customerRow } = await createAdminClient().from('org_stripe_customers').select('stripe_customer_id').eq('organization_id', context.identity.organizationId).maybeSingle();
      if (!customerRow?.stripe_customer_id) return apiError('NO_BILLING_ACCOUNT', 'No Stripe customer is linked to this organization.', 404);
      const listed = await stripe.checkout.sessions.list({ customer: customerRow.stripe_customer_id, status: 'complete', limit: 20 });
      sessions.push(...listed.data.filter((session) => session.metadata?.organization_id === context.identity.organizationId));
      if (sessions.length === 0) return apiError('NO_PAYMENT_FOUND', 'No completed payment was found for this organization.', 404);
    }

    const admin = createAdminClient();
    const results: ReconcileResult[] = [];
    const failures: string[] = [];
    for (const session of sessions) {
      const auditId = `reconcile_${session.id}`;
      const { error: eventInsertError } = await admin.from('org_stripe_events').insert({
        stripe_event_id: auditId,
        event_type: 'checkout.session.reconciled',
        payload: { sessionId: session.id, organizationId: context.identity.organizationId, userId: context.identity.userId },
        status: 'submitted',
      });
      if (eventInsertError?.code === '23505') { results.push({ status: 'already_reconciled', tier: session.metadata?.tier === 'team' ? 'team' : 'professional' }); continue; }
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
