import { apiError } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { createAdminClient } from '@/lib/supabase/admin';
import { appUrl, getStripe } from '@/lib/billing/stripe';

export async function POST(request: Request) {
  const context = await getRequestContext(request);
  if (!context) return apiError('UNAUTHORIZED', 'Authentication is required.', 401);
  const { data, error } = await createAdminClient().from('org_stripe_customers').select('stripe_customer_id').eq('organization_id', context.identity.organizationId).maybeSingle();
  if (error || !data) return apiError('CUSTOMER_NOT_FOUND', 'No billing customer exists for this organization.', 404);
  try {
    const session = await getStripe().billingPortal.sessions.create({ customer: data.stripe_customer_id, return_url: `${appUrl()}/dashboard/subscription` });
    return Response.json({ url: session.url });
  } catch (portalError) {
    return apiError('PORTAL_ERROR', portalError instanceof Error ? portalError.message : 'Billing portal could not be opened.', 500);
  }
}
