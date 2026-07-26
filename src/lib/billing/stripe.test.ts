import { describe, expect, it } from 'vitest';
import type Stripe from 'stripe';
import { assertProfessionalCheckoutFulfillment, assertTeamSubscriptionFulfillment, OFFICIAL_STRIPE_ACCOUNT_ID, selectContractPrice, summarizeStripeBinding } from './stripe';

function price(input: { amount: number; recurring: boolean; intervalCount?: number; livemode?: boolean }): Stripe.Price {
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
    recurring: input.recurring ? { interval: 'month', interval_count: input.intervalCount ?? 1, meter: null, trial_period_days: null, usage_type: 'licensed' } : null,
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
      professional: price({ amount: 29_900, recurring: false }),
      team: price({ amount: 69_900, recurring: true, intervalCount: 3 }),
    });
    expect(result).toMatchObject({ ready: true, accountMatches: true, mode: 'test' });
  });

  it('rejects a different account, a mixed mode, or an incorrect amount', () => {
    const result = summarizeStripeBinding({
      accountId: 'acct_wrong',
      professional: price({ amount: 5_500, recurring: false }),
      team: price({ amount: 29_900, recurring: true, livemode: true }),
    });
    expect(result.ready).toBe(false);
    expect(result.accountMatches).toBe(false);
    expect(result.mode).toBe('mixed');
    expect(result.professional.contractMatches).toBe(false);
  });

  it('accepts only paid Professional fulfillment for the approved amount', () => {
    expect(() => assertProfessionalCheckoutFulfillment({
      mode: 'payment',
      payment_status: 'paid',
      amount_total: 29_900,
      currency: 'usd',
      metadata: { tier: 'professional' },
    })).not.toThrow();
    expect(() => assertProfessionalCheckoutFulfillment({
      mode: 'payment',
      payment_status: 'paid',
      amount_total: 5_500,
      currency: 'usd',
      metadata: { tier: 'professional' },
    })).toThrow(/fulfillment contract/);
  });

  it('selects the unique contract-matching price without any configured price id', () => {
    const professional = price({ amount: 29_900, recurring: false });
    const team = price({ amount: 69_900, recurring: true, intervalCount: 3 });
    const noise = [
      price({ amount: 49_900, recurring: true }),
      price({ amount: 250_000, recurring: true }),
      price({ amount: 29_900, recurring: true }),
    ];
    expect(selectContractPrice([...noise, professional, team], 'professional')?.id).toBe(professional.id);
    expect(selectContractPrice([...noise, professional, team], 'team')?.id).toBe(team.id);
    expect(selectContractPrice(noise, 'professional')).toBeNull();
  });

  it('refuses to guess when two active prices match the same contract', () => {
    const duplicates = [price({ amount: 29_900, recurring: false }), price({ amount: 29_900, recurring: false })];
    expect(() => selectContractPrice(duplicates, 'professional')).toThrow(/disambiguate/);
  });

  it('accepts only one Team item using the configured quarterly price', () => {
    const item = {
      id: 'si_test',
      object: 'subscription_item',
      billing_thresholds: null,
      created: 0,
      current_period_end: 0,
      current_period_start: 0,
      discounts: [],
      metadata: {},
      plan: {} as Stripe.Plan,
      price: { id: 'price_team' } as Stripe.Price,
      quantity: 1,
      subscription: 'sub_test',
      tax_rates: [],
    } as Stripe.SubscriptionItem;
    const items = { object: 'list' as const, data: [item], has_more: false, url: '' };
    expect(() => assertTeamSubscriptionFulfillment({ metadata: { tier: 'team' }, items }, 'price_team')).not.toThrow();
    expect(() => assertTeamSubscriptionFulfillment({ metadata: { tier: 'team' }, items }, 'price_wrong')).toThrow(/fulfillment contract/);
  });
});
