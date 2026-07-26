import { apiError, parseJson } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { findOrCreateCustomer } from '@/lib/billing/database';
import { appUrl, assertCheckoutPriceContract, getStripe, resolveContractPriceId } from '@/lib/billing/stripe';

export async function POST(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  try {
    const body = await parseJson(request) as { plan?: 'professional' | 'team' };
    if (body.plan !== 'professional' && body.plan !== 'team') return apiError('INVALID_PLAN', 'Plan must be professional or team.', 400);
    const priceId = await resolveContractPriceId(body.plan);
    if (!priceId) return apiError('BILLING_NOT_CONFIGURED', `Stripe price for ${body.plan} is not configured.`, 503);
    try {
      await assertCheckoutPriceContract(body.plan, priceId);
    } catch {
      return apiError('BILLING_CONTRACT_MISMATCH', `Stripe price for ${body.plan} does not match the approved product.`, 503);
    }
    const customer = await findOrCreateCustomer({ organizationId: context.identity.organizationId, userId: context.identity.userId, email: context.userEmail });
    const metadata = { organization_id: context.identity.organizationId, user_id: context.identity.userId, tier: body.plan };
    const session = await getStripe().checkout.sessions.create({
      customer,
      mode: body.plan === 'professional' ? 'payment' : 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      metadata,
      ...(body.plan === 'team' ? { subscription_data: { metadata } } : {}),
      success_url: `${appUrl()}/dashboard/subscription?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl()}/products?checkout=canceled`,
    });
    if (!session.url) return apiError('CHECKOUT_ERROR', 'Stripe did not return a Checkout URL.', 502);
    return Response.json({ url: session.url });
  } catch (error) {
    return apiError('CHECKOUT_ERROR', error instanceof Error ? error.message : 'Checkout could not be created.', 500);
  }
}
