import { describe, expect, it } from 'vitest';
import type Stripe from 'stripe';
import { OFFICIAL_STRIPE_ACCOUNT_ID, summarizeStripeBinding } from './stripe';

function price(input: { amount: number; recurring: boolean; livemode?: boolean }): Stripe.Price {
  return {
    id: crypto.randomUUID(),
    object: 'price',
    active: true,
    billing_scheme: 'per_unit',
    created: 0,
    currency: 'usd',
    custom_unit_amount: null,
    livemode: input.livemode ?? false,
    lookup_key: null,
    metadata: {},
    nickname: null,
    product: 'prod_test',
    recurring: input.recurring ? { interval: 'month', interval_count: 1, meter: null, trial_period_days: null, usage_type: 'licensed' } : null,
    tax_behavior: 'unspecified',
    tiers_mode: null,
    transform_quantity: null,
    type: input.recurring ? 'recurring' : 'one_time',
    unit_amount: input.amount,
    unit_amount_decimal: null,
  };
}

describe('official Stripe binding', () => {
  it('accepts only the approved account and commercial price contracts', () => {
    const result = summarizeStripeBinding({
      accountId: OFFICIAL_STRIPE_ACCOUNT_ID,
      professional: price({ amount: 5_500, recurring: false }),
      team: price({ amount: 29_900, recurring: true }),
    });
    expect(result).toMatchObject({ ready: true, accountMatches: true, mode: 'test' });
  });

  it('rejects a different account, a mixed mode, or an incorrect amount', () => {
    const result = summarizeStripeBinding({
      accountId: 'acct_wrong',
      professional: price({ amount: 4_900, recurring: false }),
      team: price({ amount: 29_900, recurring: true, livemode: true }),
    });
    expect(result.ready).toBe(false);
    expect(result.accountMatches).toBe(false);
    expect(result.mode).toBe('mixed');
    expect(result.professional.contractMatches).toBe(false);
  });
});
