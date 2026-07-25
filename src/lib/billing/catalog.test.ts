import { describe, expect, it } from 'vitest';
import { monthlyAllowanceForTier, oneTimeAllowanceForTier, subscriptionAllowanceForTier, tierForPriceSignature } from './catalog';

describe('billing catalog price-signature mapping', () => {
  it('maps every funnel product signature to its commercial tier', () => {
    expect(tierForPriceSignature({ unitAmount: 0, currency: 'usd', recurring: null })).toBe('free');
    expect(tierForPriceSignature({ unitAmount: 29_900, currency: 'usd', recurring: null })).toBe('professional');
    expect(tierForPriceSignature({ unitAmount: 49_900, currency: 'usd', recurring: { interval: 'month', interval_count: 1 } })).toBe('consultant');
    expect(tierForPriceSignature({ unitAmount: 69_900, currency: 'usd', recurring: { interval: 'month', interval_count: 3 } })).toBe('team');
    expect(tierForPriceSignature({ unitAmount: 250_000, currency: 'usd', recurring: { interval: 'month', interval_count: 1 } })).toBe('enterprise');
    expect(tierForPriceSignature({ unitAmount: 500_000, currency: 'usd', recurring: { interval: 'year', interval_count: 1 } })).toBe('certification');
  });

  it('rejects unknown or foreign-currency signatures', () => {
    expect(tierForPriceSignature({ unitAmount: 9_900, currency: 'usd', recurring: null })).toBeNull();
    expect(tierForPriceSignature({ unitAmount: 29_900, currency: 'eur', recurring: null })).toBeNull();
    expect(tierForPriceSignature({ unitAmount: 49_900, currency: 'usd', recurring: { interval: 'year', interval_count: 1 } })).toBeNull();
    expect(tierForPriceSignature({ unitAmount: 69_900, currency: 'usd', recurring: { interval: 'month', interval_count: 1 } })).toBeNull();
    expect(tierForPriceSignature({ unitAmount: null, currency: 'usd', recurring: null })).toBeNull();
  });

  it('grants one assessment with one-time score products and none for subscriptions', () => {
    expect(oneTimeAllowanceForTier('free')).toBe(1);
    expect(oneTimeAllowanceForTier('professional')).toBe(1);
    expect(oneTimeAllowanceForTier('team')).toBeNull();
    expect(oneTimeAllowanceForTier('consultant')).toBeNull();
    expect(oneTimeAllowanceForTier('enterprise')).toBeNull();
    expect(oneTimeAllowanceForTier('certification')).toBeNull();
  });

  it('meters the Consultant License at exactly 10 client assessments per month', () => {
    expect(monthlyAllowanceForTier('consultant')).toBe(10);
    expect(subscriptionAllowanceForTier('consultant')).toBe(10);
    expect(monthlyAllowanceForTier('team')).toBeNull();
    expect(monthlyAllowanceForTier('enterprise')).toBeNull();
    expect(monthlyAllowanceForTier('certification')).toBeNull();
  });
});
