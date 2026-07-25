import { apiError } from '@/lib/api/http';
import { monthlyAllowanceForTier } from '@/lib/billing/catalog';
import { resetMonthlyAllowance } from '@/lib/billing/database';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

/**
 * Safety net for metered monthly allowances (Consultant License: 10 client
 * assessments/month). The primary renewal trigger is the Stripe
 * invoice.payment_succeeded webhook; this daily cron repairs any allowance
 * whose renewal event was lost in delivery.
 *
 * Invoked by Vercel Cron (Authorization: Bearer $CRON_SECRET).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return apiError('UNAUTHORIZED', 'Cron authentication is required.', 401);
  }

  const allowance = monthlyAllowanceForTier('consultant');
  if (allowance === null) return Response.json({ renewed: 0, reason: 'consultant tier is not metered' });

  const cutoff = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString();
  const admin = createAdminClient();
  const { data: stale, error } = await admin
    .from('org_entitlements')
    .select('organization_id')
    .eq('tier', 'consultant')
    .eq('entitlement_status', 'active')
    .or(`allowance_reset_at.lt.${cutoff},and(allowance_reset_at.is.null,created_at.lt.${cutoff})`);
  if (error) return apiError('CRON_LOOKUP_ERROR', error.message, 500);

  let renewed = 0;
  for (const row of stale ?? []) {
    if (await resetMonthlyAllowance({ organizationId: row.organization_id, tier: 'consultant' })) renewed += 1;
  }
  return Response.json({ renewed, stale: stale?.length ?? 0 });
}
