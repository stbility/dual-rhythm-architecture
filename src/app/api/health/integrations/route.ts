import { apiError } from '@/lib/api/http';
import { getRequestContext } from '@/lib/api/context';
import { deploymentEnvironment } from '@/lib/config/environment';
import { verifyStripeBinding } from '@/lib/billing/stripe';
import { verifyResendBinding } from '@/lib/email/verification';
import { createAdminClient } from '@/lib/supabase/admin';
import { OFFICIAL_SUPABASE_PROJECT_NAME } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: Request) {
  const context = await getRequestContext(request);
  if (!context || context.isTestIdentity) return apiError('UNAUTHORIZED', 'A real authenticated owner session is required.', 401);

  const admin = createAdminClient();
  const { data: membership, error: membershipError } = await admin
    .from('org_memberships')
    .select('role')
    .eq('organization_id', context.identity.organizationId)
    .eq('user_id', context.identity.userId)
    .eq('member_status', 'active')
    .maybeSingle();
  if (membershipError || membership?.role !== 'owner') return apiError('FORBIDDEN', 'Only an organization owner can run integration verification.', 403);

  try {
    const [{ error: databaseError }, stripe, resend] = await Promise.all([
      admin.from('canvas_modules').select('id', { count: 'exact', head: true }),
      verifyStripeBinding(),
      verifyResendBinding(),
    ]);
    const supabaseReady = !databaseError;
    const ready = supabaseReady && stripe.ready && resend.ready;
    return Response.json({
      status: ready ? 'ready' : 'degraded',
      environment: deploymentEnvironment(),
      supabase: { project: OFFICIAL_SUPABASE_PROJECT_NAME, ready: supabaseReady },
      stripe,
      resend,
    }, { status: ready ? 200 : 503, headers: { 'cache-control': 'no-store' } });
  } catch {
    return apiError('INTEGRATION_VERIFICATION_FAILED', 'One or more platform connections could not be verified.', 503);
  }
}
