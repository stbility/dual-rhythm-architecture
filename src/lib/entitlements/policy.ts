import type { Entitlement, EntitlementStatus, ProductTier, ReportVariant } from '@/types';

const TIER_PRIORITY: Record<ProductTier, number> = {
  free: 0,
  professional: 1,
  team: 2,
  consultant: 3,
  enterprise: 4,
  certification: 5,
};

const ACTIVE_CAPABILITIES: Record<ProductTier, {
  canViewHistory: boolean;
  canDownloadPdf: boolean;
  canUseStrategy: boolean;
  canUseNarrative: boolean;
  reportVariant: ReportVariant;
}> = {
  free: {
    canViewHistory: false,
    canDownloadPdf: false,
    canUseStrategy: false,
    canUseNarrative: false,
    reportVariant: 'none',
  },
  professional: {
    canViewHistory: false,
    canDownloadPdf: true,
    canUseStrategy: false,
    canUseNarrative: false,
    reportVariant: 'ceo-diagnostic',
  },
  team: {
    canViewHistory: true,
    canDownloadPdf: true,
    canUseStrategy: true,
    canUseNarrative: true,
    reportVariant: 'quarterly-track',
  },
  // Consultant License: full practitioner workspace (white-label client portal is a pending module).
  consultant: {
    canViewHistory: true,
    canDownloadPdf: true,
    canUseStrategy: true,
    canUseNarrative: true,
    reportVariant: 'quarterly-track',
  },
  enterprise: {
    canViewHistory: true,
    canDownloadPdf: true,
    canUseStrategy: true,
    canUseNarrative: true,
    reportVariant: 'enterprise-board',
  },
  // Certification Program: credential holders keep full platform access for training and client work.
  certification: {
    canViewHistory: true,
    canDownloadPdf: true,
    canUseStrategy: true,
    canUseNarrative: true,
    reportVariant: 'enterprise-board',
  },
};

export interface EntitlementRow {
  tier: ProductTier;
  entitlement_status: EntitlementStatus;
  assessments_remaining: number | null;
  created_at?: string;
}

export function buildEntitlement(
  tier: ProductTier,
  assessmentsRemaining: number | null,
  status: EntitlementStatus = 'active',
): Entitlement {
  const active = status === 'active';
  const capabilities = ACTIVE_CAPABILITIES[tier];
  return {
    tier,
    status,
    assessmentsRemaining,
    canViewHistory: active && capabilities.canViewHistory,
    canDownloadPdf: active && capabilities.canDownloadPdf,
    canUseStrategy: active && capabilities.canUseStrategy,
    canUseNarrative: active && capabilities.canUseNarrative,
    reportVariant: active ? capabilities.reportVariant : 'none',
  };
}

export function selectAuthoritativeEntitlement(rows: EntitlementRow[]): EntitlementRow | null {
  return rows.toSorted((left, right) => {
    const tierDifference = TIER_PRIORITY[right.tier] - TIER_PRIORITY[left.tier];
    if (tierDifference !== 0) return tierDifference;
    return Date.parse(right.created_at ?? '') - Date.parse(left.created_at ?? '');
  })[0] ?? null;
}
