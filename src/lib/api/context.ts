import { createClient } from '@/lib/supabase/server';
import { runtimeRepository, type RuntimeIdentity, type RuntimeRepository } from '@/lib/runtime';
import { SupabaseRuntimeRepository } from '@/lib/runtime/supabase-repository';
import { getInjectedTestIdentity } from './identity';
import type { Entitlement, ProductTier } from '@/types';

export interface RequestContext { identity: RuntimeIdentity; repository: RuntimeRepository; entitlement: Entitlement; userEmail: string | null; isTestIdentity: boolean }

function entitlement(tier: ProductTier, assessmentsRemaining: number | null): Entitlement {
  return {
    tier,
    status: 'active',
    assessmentsRemaining,
    canViewHistory: tier === 'team',
    canDownloadPdf: tier === 'professional' || tier === 'team',
    canUseStrategy: tier === 'team',
    canUseNarrative: tier === 'team',
  };
}

export async function getRequestContext(request: Request): Promise<RequestContext | null> {
  const testIdentity = getInjectedTestIdentity(request);
  if (testIdentity) return { identity: testIdentity, repository: runtimeRepository, entitlement: entitlement('team', null), userEmail: 'test@example.com', isTestIdentity: true };
  try {
    const supabase = await createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return null;
    const { data: profile, error: profileError } = await supabase.from('theossindex_users').select('primary_organization_id').eq('id', user.id).single();
    if (profileError || !profile) return null;
    const { data: entitlementRow, error: entitlementError } = await supabase.from('org_entitlements').select('tier,entitlement_status,assessments_remaining').eq('organization_id', profile.primary_organization_id).eq('entitlement_status', 'active').lte('starts_at', new Date().toISOString()).or(`ends_at.is.null,ends_at.gt.${new Date().toISOString()}`).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (entitlementError || !entitlementRow) return null;
    return { identity: { userId: user.id, organizationId: profile.primary_organization_id }, repository: new SupabaseRuntimeRepository(), entitlement: entitlement(entitlementRow.tier, entitlementRow.assessments_remaining), userEmail: user.email ?? null, isTestIdentity: false };
  } catch {
    return null;
  }
}
