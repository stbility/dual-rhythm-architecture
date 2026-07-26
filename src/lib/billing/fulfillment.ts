import type Stripe from 'stripe';
import type { ProductTier } from '@/types';
import { bindCustomerToOrganization, grantOneTimeEntitlement, grantProfessional, organizationForCustomer, setSubscriptionEntitlement, setTeamEntitlement } from './database';
import { oneTimeAllowanceForTier, tierForCheckoutSession, tierForPrice } from './catalog';
import { assertCheckoutPriceContract, assertProfessionalCheckoutFulfillment, assertTeamSubscriptionFulfillment, getStripe, resolveContractPriceId } from './stripe';
import { createAdminClient } from '@/lib/supabase/admin';

function customerId(value: string | Stripe.Customer | Stripe.DeletedCustomer | null): string | null {
  return typeof value === 'string' ? value : value?.id ?? null;
}

export function subscriptionStatusToEntitlement(status: Stripe.Subscription.Status): 'active' | 'past_due' | 'canceled' | 'expired' {
  if (status === 'active' || status === 'trialing') return 'active';
  if (status === 'canceled') return 'canceled';
  if (status === 'past_due' || status === 'unpaid') return 'past_due';
  return 'expired';
}

export async function resolveOrganizationForObject(object: { customer?: string | Stripe.Customer | Stripe.DeletedCustomer | null; metadata?: Stripe.Metadata | null }): Promise<string | null> {
  const metadataOrganization = object.metadata?.organization_id;
  if (metadataOrganization) return metadataOrganization;
  const id = customerId(object.customer ?? null);
  return id ? organizationForCustomer(id) : null;
}

async function organizationExists(organizationId: string): Promise<boolean> {
  const { data } = await createAdminClient().from('theossindex_organizations').select('id').eq('id', organizationId).maybeSingle();
  return Boolean(data?.id);
}

/**
 * Resolves the buyer's organization for a Payment Link checkout session, which carries
 * no application metadata. Order: metadata → client_reference_id → bound Stripe customer.
 */
export async function resolveOrganizationForSession(session: Stripe.Checkout.Session): Promise<string | null> {
  const metadataOrganization = session.metadata?.organization_id;
  if (metadataOrganization) return metadataOrganization;
  const clientReference = session.client_reference_id?.trim();
  if (clientReference && (await organizationExists(clientReference))) return clientReference;
  const id = customerId(session.customer);
  return id ? organizationForCustomer(id) : null;
}

/**
 * Grants the CEO Diagnostic entitlement for a paid professional checkout session.
 * Idempotent: the grant is keyed by the checkout session id, so webhook delivery,
 * webhook retries and checkout-return reconciliation can never double-grant.
 */
export async function fulfillProfessionalCheckout(session: Stripe.Checkout.Session): Promise<{ organizationId: string; granted: boolean }> {
  const organizationId = session.metadata?.organization_id;
  if (!organizationId) throw new Error('Checkout session is missing organization metadata.');
  assertProfessionalCheckoutFulfillment(session);
  const configuredPriceId = await resolveContractPriceId('professional');
  if (!configuredPriceId) throw new Error('Professional price is not configured.');
  await assertCheckoutPriceContract('professional', configuredPriceId);
  const id = customerId(session.customer);
  const customerOrganization = id ? await organizationForCustomer(id) : null;
  if (!id || customerOrganization !== organizationId) throw new Error('Checkout customer does not belong to the metadata organization.');
  const lineItems = await getStripe().checkout.sessions.listLineItems(session.id, { limit: 2 });
  if (lineItems.data.length !== 1 || lineItems.data[0]?.price?.id !== configuredPriceId || lineItems.data[0]?.quantity !== 1) {
    throw new Error('Professional checkout line item does not match the configured product.');
  }
  const result = await grantProfessional(organizationId, session.id);
  return { organizationId, granted: result.granted };
}

/**
 * Activates (or updates) the Quarterly Track entitlement from a Stripe subscription.
 * Idempotent: an existing active team entitlement is updated in place.
 */
export async function fulfillTeamSubscription(subscription: Stripe.Subscription, organizationId: string): Promise<{ organizationId: string; status: 'active' | 'past_due' | 'canceled' | 'expired' }> {
  const configuredPriceId = await resolveContractPriceId('team');
  if (!configuredPriceId) throw new Error('Team price is not configured.');
  assertTeamSubscriptionFulfillment(subscription, configuredPriceId);
  await assertCheckoutPriceContract('team', configuredPriceId);
  const status = subscriptionStatusToEntitlement(subscription.status);
  await setTeamEntitlement({ organizationId, status, stripeSubscription: subscription });
  return { organizationId, status };
}

export type PaymentLinkFulfillment =
  | { outcome: 'fulfilled'; organizationId: string; tier: ProductTier; granted: boolean }
  | { outcome: 'unmatched'; tier: ProductTier }
  | { outcome: 'ignored'; reason: string };

/**
 * Fulfills a Payment Link checkout session for any funnel tier. The tier is resolved
 * from the purchased price (configured price id, or amount + interval signature).
 * Returns 'unmatched' when the buyer cannot be tied to an organization yet — the
 * reconciliation endpoint claims these purchases later by verified email.
 */
export async function fulfillPaymentLinkCheckout(session: Stripe.Checkout.Session, explicitOrganizationId?: string): Promise<PaymentLinkFulfillment> {
  if (session.payment_status !== 'paid' && session.mode !== 'subscription') {
    return { outcome: 'ignored', reason: `Payment not complete (status: ${session.payment_status ?? 'unknown'}).` };
  }
  const tier = await tierForCheckoutSession(session, (sessionId) => getStripe().checkout.sessions.listLineItems(sessionId, { limit: 2 }));
  if (!tier) return { outcome: 'ignored', reason: 'Line items do not match any catalog product.' };
  const organizationId = explicitOrganizationId ?? await resolveOrganizationForSession(session);
  if (!organizationId) return { outcome: 'unmatched', tier };

  const id = customerId(session.customer);
  if (id) await bindCustomerToOrganization({ organizationId, stripeCustomerId: id });

  if (session.mode === 'subscription') {
    const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id;
    if (!subscriptionId) throw new Error('Checkout session has no subscription.');
    const subscription = await getStripe().subscriptions.retrieve(subscriptionId);
    const status = subscriptionStatusToEntitlement(subscription.status);
    await setSubscriptionEntitlement({ organizationId, tier, status, stripeSubscription: subscription });
    return { outcome: 'fulfilled', organizationId, tier, granted: status === 'active' };
  }

  const result = await grantOneTimeEntitlement({ organizationId, tier, assessmentsRemaining: oneTimeAllowanceForTier(tier), sourceReference: session.id });
  return { outcome: 'fulfilled', organizationId, tier, granted: result.granted };
}

/**
 * Syncs any subscription-tier entitlement (team / consultant / enterprise / certification)
 * from a subscription object, detecting the tier from its price. Returns null when the
 * price is not a catalog product (nothing to do).
 */
export async function fulfillSubscriptionObject(subscription: Stripe.Subscription, organizationId: string): Promise<{ tier: ProductTier; status: 'active' | 'past_due' | 'canceled' | 'expired' } | null> {
  const tier = tierForPrice(subscription.items.data[0]?.price);
  if (!tier || tier === 'free' || tier === 'professional') return null;
  const status = subscriptionStatusToEntitlement(subscription.status);
  await setSubscriptionEntitlement({ organizationId, tier, status, stripeSubscription: subscription });
  return { tier, status };
}
