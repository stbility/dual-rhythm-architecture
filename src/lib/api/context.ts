import { createClient } from '@/lib/supabase/server';
import { runtimeRepository, type RuntimeIdentity, type RuntimeRepository } from '@/lib/runtime';
import { SupabaseRuntimeRepository } from '@/lib/runtime/supabase-repository';
import { getInjectedTestIdentity } from './identity';
import { buildEntitlement, selectAuthoritativeEntitlement, type EntitlementRow } from '@/lib/entitlements/policy';
import type { Entitlement } from '@/types';

export interface RequestContext { identity: RuntimeIdentity; repository: RuntimeRepository; entitlement: Entitlement; userEmail: string | null; isTestIdentity: boolean }

export async function getRequestContext(request: Request): Promise<RequestContext | null> {
  const testIdentity = getInjectedTestIdentity(request);
  if (testIdentity) return { identity: testIdentity, repository: runtimeRepository, entitlement: buildEntitlement('team', null), userEmail: 'test@example.com', isTestIdentity: true };
  try {
    const supabase = await createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return null;
    const { data: profile, error: profileError } = await supabase.from('theossindex_users').select('primary_organization_id').eq('id', user.id).maybeSingle();
    if (profileError || !profile) return null;
    const now = new Date().toISOString();
    const { data: entitlementRows, error: entitlementError } = await supabase.from('org_entitlements').select('tier,entitlement_status,assessments_remaining,created_at').eq('organization_id', profile.primary_organization_id).eq('entitlement_status', 'active').lte('starts_at', now).or(`ends_at.is.null,ends_at.gt.${now}`);
    if (entitlementError || !entitlementRows) return null;
    const entitlementRow = selectAuthoritativeEntitlement(entitlementRows as EntitlementRow[]);
    // No active entitlement row (provisioning failure, or a lapsed/canceled subscription):
    // fall back to a read-only free entitlement with zero remaining assessments so the
    // dashboard and billing flows stay reachable instead of failing closed with a 401.
    const entitlement = entitlementRow
      ? buildEntitlement(entitlementRow.tier, entitlementRow.assessments_remaining, entitlementRow.entitlement_status)
      : buildEntitlement('free', 0);
    return { identity: { userId: user.id, organizationId: profile.primary_organization_id }, repository: new SupabaseRuntimeRepository(), entitlement, userEmail: user.email ?? null, isTestIdentity: false };
  } catch {
    return null;
  }
}
