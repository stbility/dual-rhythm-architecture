import { createAdminClient } from '@/lib/supabase/admin';
import { monthlyAllowanceForTier } from './catalog';
import type { ProductTier } from '@/types';
import type Stripe from 'stripe';

const SUBSCRIPTION_TIERS: ReadonlyArray<ProductTier> = ['team', 'consultant', 'enterprise', 'certification'];

export async function bindCustomerToOrganization(input: { organizationId: string; stripeCustomerId: string; userId?: string | null }): Promise<void> {
  const { error } = await createAdminClient().from('org_stripe_customers').insert({ organization_id: input.organizationId, stripe_customer_id: input.stripeCustomerId, created_by: input.userId ?? null });
  // Already bound (unique organization_id or stripe_customer_id) — idempotent success.
  if (error && error.code !== '23505') throw new Error(`Stripe customer binding failed: ${error.message}`);
}

export async function findOrCreateCustomer(input: { organizationId: string; userId: string; email: string | null }): Promise<string> {
  const admin = createAdminClient();
  const { data } = await admin.from('org_stripe_customers').select('stripe_customer_id').eq('organization_id', input.organizationId).maybeSingle();
  if (data?.stripe_customer_id) return data.stripe_customer_id;
  const { getStripe } = await import('./stripe');
  const customer = await getStripe().customers.create({ email: input.email ?? undefined, metadata: { organization_id: input.organizationId, user_id: input.userId } });
  const { error } = await admin.from('org_stripe_customers').insert({ organization_id: input.organizationId, stripe_customer_id: customer.id, created_by: input.userId });
  if (error) throw new Error(`Stripe customer persistence failed: ${error.message}`);
  return customer.id;
}

export async function organizationForCustomer(customerId: string): Promise<string | null> {
  const { data } = await createAdminClient().from('org_stripe_customers').select('organization_id').eq('stripe_customer_id', customerId).maybeSingle();
  return data?.organization_id ?? null;
}

export async function setSubscriptionEntitlement(input: { organizationId: string; tier: ProductTier; status: 'active' | 'past_due' | 'canceled' | 'expired'; stripeSubscription?: Stripe.Subscription }): Promise<void> {
  if (!SUBSCRIPTION_TIERS.includes(input.tier)) throw new Error(`Tier ${input.tier} is not a subscription tier.`);
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const { data: activeEntitlement, error: entitlementReadError } = await admin
    .from('org_entitlements')
    .select('id')
    .eq('organization_id', input.organizationId)
    .eq('tier', input.tier)
    .eq('entitlement_status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (entitlementReadError) throw new Error(`${input.tier} entitlement lookup failed: ${entitlementReadError.message}`);

  if (input.status === 'active') {
    const monthlyAllowance = monthlyAllowanceForTier(input.tier);
    if (activeEntitlement) {
      // Metered tiers (e.g. consultant 10/month) keep their current allowance here;
      // renewal happens on invoice.payment_succeeded via resetMonthlyAllowance.
      const update = monthlyAllowance === null ? { assessments_remaining: null, updated_at: now } : { updated_at: now };
      const { error } = await admin.from('org_entitlements').update(update).eq('id', activeEntitlement.id);
      if (error) throw new Error(`${input.tier} entitlement persistence failed: ${error.message}`);
    } else {
      const { error } = await admin.from('org_entitlements').insert({ organization_id: input.organizationId, tier: input.tier, entitlement_status: 'active', assessments_remaining: monthlyAllowance, allowance_reset_at: monthlyAllowance === null ? null : now, created_by: null });
      if (error) throw new Error(`${input.tier} entitlement persistence failed: ${error.message}`);
    }
  } else if (activeEntitlement) {
    const { error } = await admin.from('org_entitlements').update({ entitlement_status: input.status, updated_at: now }).eq('id', activeEntitlement.id);
    if (error) throw new Error(`${input.tier} entitlement status update failed: ${error.message}`);
  }
  if (input.stripeSubscription) {
    const subscription = input.stripeSubscription;
    const priceId = subscription.items.data[0]?.price.id;
    if (!priceId) throw new Error('Stripe subscription has no price.');
    const periodEnd = subscription.items.data[0]?.current_period_end;
    const { error } = await admin.from('org_stripe_subscriptions').upsert({ organization_id: input.organizationId, stripe_subscription_id: subscription.id, stripe_price_id: priceId, billing_status: subscription.status, current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null, cancel_at_period_end: subscription.cancel_at_period_end, created_by: null, updated_at: now }, { onConflict: 'stripe_subscription_id' });
    if (error) throw new Error(`Subscription persistence failed: ${error.message}`);
  }
}

export async function setTeamEntitlement(input: { organizationId: string; status: 'active' | 'past_due' | 'canceled' | 'expired'; stripeSubscription?: Stripe.Subscription }): Promise<void> {
  return setSubscriptionEntitlement({ ...input, tier: 'team' });
}

/** Renews the monthly assessment allowance for a metered tier (called on each successful renewal invoice). */
export async function resetMonthlyAllowance(input: { organizationId: string; tier: ProductTier }): Promise<boolean> {
  const allowance = monthlyAllowanceForTier(input.tier);
  if (allowance === null) return false;
  const { error } = await createAdminClient()
    .from('org_entitlements')
    .update({ assessments_remaining: allowance, allowance_reset_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq('organization_id', input.organizationId)
    .eq('tier', input.tier)
    .eq('entitlement_status', 'active');
  if (error) throw new Error(`${input.tier} allowance renewal failed: ${error.message}`);
  return true;
}

export async function grantOneTimeEntitlement(input: { organizationId: string; tier: ProductTier; assessmentsRemaining: number | null; sourceReference?: string }): Promise<{ granted: boolean }> {
  const { error } = await createAdminClient().from('org_entitlements').insert({
    organization_id: input.organizationId,
    tier: input.tier,
    entitlement_status: 'active',
    assessments_remaining: input.assessmentsRemaining,
    created_by: null,
    ...(input.sourceReference ? { source_reference: input.sourceReference } : {}),
  });
  // Unique violation on (organization_id, tier, source_reference) means this purchase
  // was already granted (webhook retry or checkout-return reconciliation) — idempotent success.
  if (error?.code === '23505' && input.sourceReference) return { granted: false };
  if (error) throw new Error(`${input.tier} entitlement persistence failed: ${error.message}`);
  return { granted: true };
}

export async function grantProfessional(organizationId: string, sourceReference?: string): Promise<{ granted: boolean }> {
  return grantOneTimeEntitlement({ organizationId, tier: 'professional', assessmentsRemaining: 1, sourceReference });
}
