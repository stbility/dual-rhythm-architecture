import type Stripe from 'stripe';
import type { ProductTier } from '@/types';

/**
 * Maps Stripe prices to commercial tiers for purchases made through
 * Stripe Payment Links (which carry no application metadata).
 *
 * Resolution order:
 *  1. Explicitly configured price ids (STRIPE_*_PRICE_ID env vars).
 *  2. Amount + billing-interval signature (USD). The six funnel products
 *     have unique signatures: 0 / 29900 one-time / 49900 monthly /
 *     69900 quarterly / 250000 monthly / 500000 yearly.
 */

interface PriceSignature {
  unitAmount: number | null;
  currency: string | null;
  recurring: { interval: string; interval_count: number } | null;
}

const TIER_PRICE_ID_ENV: Array<{ tier: ProductTier; env: string }> = [
  { tier: 'professional', env: 'STRIPE_PROFESSIONAL_PRICE_ID' },
  { tier: 'team', env: 'STRIPE_TEAM_PRICE_ID' },
  { tier: 'consultant', env: 'STRIPE_CONSULTANT_PRICE_ID' },
  { tier: 'enterprise', env: 'STRIPE_ENTERPRISE_PRICE_ID' },
  { tier: 'certification', env: 'STRIPE_CERTIFICATION_PRICE_ID' },
];

export function tierForPriceId(priceId: string | null | undefined): ProductTier | null {
  if (!priceId) return null;
  for (const { tier, env } of TIER_PRICE_ID_ENV) {
    const configured = process.env[env]?.trim();
    if (configured && configured === priceId) return tier;
  }
  return null;
}

export function tierForPriceSignature(signature: PriceSignature): ProductTier | null {
  const { unitAmount, currency, recurring } = signature;
  if (unitAmount === null || currency !== 'usd') return null;

  if (!recurring) {
    if (unitAmount === 0) return 'free';
    if (unitAmount === 29_900) return 'professional';
    return null;
  }

  if (recurring.interval === 'month' && recurring.interval_count === 1) {
    if (unitAmount === 49_900) return 'consultant';
    if (unitAmount === 250_000) return 'enterprise';
  }
  if (recurring.interval === 'month' && recurring.interval_count === 3 && unitAmount === 69_900) return 'team';
  if (recurring.interval === 'year' && recurring.interval_count === 1 && unitAmount === 500_000) return 'certification';
  return null;
}

export function tierForPrice(price: Stripe.Price | null | undefined): ProductTier | null {
  if (!price) return null;
  const byId = tierForPriceId(price.id);
  if (byId) return byId;
  return tierForPriceSignature({
    unitAmount: price.unit_amount,
    currency: price.currency,
    recurring: price.recurring ? { interval: price.recurring.interval, interval_count: price.recurring.interval_count } : null,
  });
}

/** Resolves the purchased tier from a checkout session's line items. Exactly one product per session. */
export async function tierForCheckoutSession(session: Stripe.Checkout.Session, listLineItems: (sessionId: string) => Promise<Stripe.ApiList<Stripe.LineItem>>): Promise<ProductTier | null> {
  const lineItems = await listLineItems(session.id);
  if (lineItems.data.length !== 1) return null;
  return tierForPrice(lineItems.data[0]?.price ?? null);
}

/** One-time assessment allowances granted with one-time purchases. */
export function oneTimeAllowanceForTier(tier: ProductTier): number | null {
  if (tier === 'free' || tier === 'professional') return 1;
  return null;
}

/** Monthly client-assessment allowance for metered subscription tiers (renewed every billing cycle). */
export const MONTHLY_ALLOWANCES: Partial<Record<ProductTier, number>> = {
  consultant: 10,
};

export function monthlyAllowanceForTier(tier: ProductTier): number | null {
  return MONTHLY_ALLOWANCES[tier] ?? null;
}

/** Assessment allowance applied when a subscription-tier entitlement is activated. */
export function subscriptionAllowanceForTier(tier: ProductTier): number | null {
  return monthlyAllowanceForTier(tier);
}
