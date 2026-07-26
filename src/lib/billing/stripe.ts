import Stripe from 'stripe';
import { requireApplicationUrl } from '@/lib/config/environment';

export const OFFICIAL_STRIPE_ACCOUNT_ID = 'acct_1Td262GpPtHEpbok';

const EXPECTED_PRICES = {
  professional: { amount: 29_900, recurring: false, intervalCount: 0 },
  team: { amount: 69_900, recurring: true, intervalCount: 3 },
} as const;

export function assertProfessionalCheckoutFulfillment(session: Pick<Stripe.Checkout.Session, 'mode' | 'payment_status' | 'amount_total' | 'currency' | 'metadata'>): void {
  if (
    session.metadata?.tier !== 'professional'
    || session.mode !== 'payment'
    || session.payment_status !== 'paid'
    || session.amount_total !== EXPECTED_PRICES.professional.amount
    || session.currency !== 'usd'
  ) {
    throw new Error('Professional checkout does not match the approved fulfillment contract.');
  }
}

export function assertTeamSubscriptionFulfillment(subscription: Pick<Stripe.Subscription, 'items' | 'metadata'>, expectedPriceId: string): void {
  const item = subscription.items.data[0];
  if (
    subscription.metadata?.tier !== 'team'
    || subscription.items.data.length !== 1
    || !item
    || item.price.id !== expectedPriceId
    || item.quantity !== 1
  ) {
    throw new Error('Team subscription does not match the approved fulfillment contract.');
  }
}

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

function matchesPrice(price: Stripe.Price, expected: typeof EXPECTED_PRICES[keyof typeof EXPECTED_PRICES]): boolean {
  const cadenceMatches = expected.recurring
    ? price.type === 'recurring' && price.recurring?.interval === 'month' && price.recurring.interval_count === expected.intervalCount
    : price.type === 'one_time';
  return price.active && price.currency === 'usd' && price.unit_amount === expected.amount && cadenceMatches;
}

/**
 * Selects the unique price matching the approved commercial contract for a plan.
 * Returns null when no price matches; throws when the match is ambiguous.
 */
export function selectContractPrice(prices: readonly Stripe.Price[], plan: keyof typeof EXPECTED_PRICES): Stripe.Price | null {
  const matches = prices.filter((price) => matchesPrice(price, EXPECTED_PRICES[plan]));
  if (matches.length > 1) throw new Error(`Multiple active Stripe prices match the ${plan} contract; cannot disambiguate.`);
  return matches[0] ?? null;
}

/**
 * Resolves the price id for a plan directly from the bound Stripe account, using the
 * approved amount + cadence contract. No STRIPE_*_PRICE_ID env vars are required:
 * the account itself is the source of truth, and every checkout/fulfillment path
 * re-validates the contract before granting anything.
 */
async function listActivePrices(stripe: Stripe): Promise<Stripe.Price[]> {
  const prices: Stripe.Price[] = [];
  for await (const price of stripe.prices.list({ active: true, limit: 100 })) {
    prices.push(price);
  }
  return prices;
}

export async function resolveContractPriceId(plan: keyof typeof EXPECTED_PRICES): Promise<string | null> {
  return selectContractPrice(await listActivePrices(getStripe()), plan)?.id ?? null;
}

export async function assertCheckoutPriceContract(
  plan: keyof typeof EXPECTED_PRICES,
  priceId: string,
): Promise<void> {
  const stripe = getStripe();
  const [account, price] = await Promise.all([
    stripe.accounts.retrieve(null),
    stripe.prices.retrieve(priceId),
  ]);
  if (account.id !== OFFICIAL_STRIPE_ACCOUNT_ID || !matchesPrice(price, EXPECTED_PRICES[plan])) {
    throw new Error(`Stripe price for ${plan} does not match the approved commercial contract.`);
  }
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
  const [account, prices] = await Promise.all([stripe.accounts.retrieve(null), listActivePrices(stripe)]);
  const professional = selectContractPrice(prices, 'professional');
  const team = selectContractPrice(prices, 'team');
  if (!professional || !team) {
    return {
      ready: false,
      accountMatches: account.id === OFFICIAL_STRIPE_ACCOUNT_ID,
      mode: (professional ?? team)?.livemode ? 'live' : 'test',
      professional: { configured: Boolean(professional), contractMatches: Boolean(professional) },
      team: { configured: Boolean(team), contractMatches: Boolean(team) },
    };
  }
  return summarizeStripeBinding({ accountId: account.id, professional, team });
}
