import Stripe from 'stripe';
import { environmentValue, requireApplicationUrl, requireEnvironmentValue } from '@/lib/config/environment';

export const OFFICIAL_STRIPE_ACCOUNT_ID = 'acct_1Td262GpPtHEpbok';

const EXPECTED_PRICES = {
  professional: { amount: 5_500, recurring: false },
  team: { amount: 29_900, recurring: true },
} as const;

export interface StripeBindingStatus {
  ready: boolean;
  accountMatches: boolean;
  mode: 'test' | 'live' | 'mixed';
  professional: { configured: boolean; contractMatches: boolean };
  team: { configured: boolean; contractMatches: boolean };
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY is missing.');
  return new Stripe(key, { typescript: true });
}

export function appUrl(): string {
  return requireApplicationUrl();
}

export const PRICE_IDS = {
  professional: () => environmentValue('STRIPE_PROFESSIONAL_PRICE_ID'),
  team: () => environmentValue('STRIPE_TEAM_PRICE_ID'),
};

function matchesPrice(price: Stripe.Price, expected: typeof EXPECTED_PRICES[keyof typeof EXPECTED_PRICES]): boolean {
  const cadenceMatches = expected.recurring
    ? price.type === 'recurring' && price.recurring?.interval === 'month' && price.recurring.interval_count === 1
    : price.type === 'one_time';
  return price.active && price.currency === 'usd' && price.unit_amount === expected.amount && cadenceMatches;
}

export function summarizeStripeBinding(input: { accountId: string; professional: Stripe.Price; team: Stripe.Price }): StripeBindingStatus {
  const modes = new Set([input.professional.livemode, input.team.livemode]);
  const mode = modes.size > 1 ? 'mixed' : input.professional.livemode ? 'live' : 'test';
  const professionalMatches = matchesPrice(input.professional, EXPECTED_PRICES.professional);
  const teamMatches = matchesPrice(input.team, EXPECTED_PRICES.team);
  const accountMatches = input.accountId === OFFICIAL_STRIPE_ACCOUNT_ID;
  return {
    ready: accountMatches && mode !== 'mixed' && professionalMatches && teamMatches,
    accountMatches,
    mode,
    professional: { configured: true, contractMatches: professionalMatches },
    team: { configured: true, contractMatches: teamMatches },
  };
}

export async function verifyStripeBinding(): Promise<StripeBindingStatus> {
  const stripe = getStripe();
  const professionalId = requireEnvironmentValue('STRIPE_PROFESSIONAL_PRICE_ID');
  const teamId = requireEnvironmentValue('STRIPE_TEAM_PRICE_ID');
  const [account, professional, team] = await Promise.all([
    stripe.accounts.retrieve(null),
    stripe.prices.retrieve(professionalId),
    stripe.prices.retrieve(teamId),
  ]);
  return summarizeStripeBinding({ accountId: account.id, professional, team });
}
