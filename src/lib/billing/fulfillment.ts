import type Stripe from 'stripe';
import { grantProfessional, organizationForCustomer, setTeamEntitlement } from './database';
import { assertCheckoutPriceContract, assertProfessionalCheckoutFulfillment, assertTeamSubscriptionFulfillment, getStripe, PRICE_IDS } from './stripe';

function customerId(value: string | Stripe.Customer | Stripe.DeletedCustomer | null): string | null {
  return typeof value === 'string' ? value : value?.id ?? null;
}

export async function resolveOrganizationForObject(object: { customer?: string | Stripe.Customer | Stripe.DeletedCustomer | null; metadata?: Stripe.Metadata | null }): Promise<string | null> {
  const metadataOrganization = object.metadata?.organization_id;
  if (metadataOrganization) return metadataOrganization;
  const id = customerId(object.customer ?? null);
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
  const result = await grantProfessional(organizationId, session.id);
  return { organizationId, granted: result.granted };
}

/**
 * Activates (or updates) the Quarterly Track entitlement from a Stripe subscription.
 * Idempotent: an existing active team entitlement is updated in place.
 */
export async function fulfillTeamSubscription(subscription: Stripe.Subscription, organizationId: string): Promise<{ organizationId: string; status: 'active' | 'past_due' | 'canceled' | 'expired' }> {
  const configuredPriceId = PRICE_IDS.team();
  if (!configuredPriceId) throw new Error('Team price is not configured.');
  assertTeamSubscriptionFulfillment(subscription, configuredPriceId);
  await assertCheckoutPriceContract('team', configuredPriceId);
  const active = subscription.status === 'active' || subscription.status === 'trialing';
  const status = subscription.status === 'canceled' ? 'canceled' : active ? 'active' : subscription.status === 'past_due' || subscription.status === 'unpaid' ? 'past_due' : 'expired';
  await setTeamEntitlement({ organizationId, status, stripeSubscription: subscription });
  return { organizationId, status };
}
