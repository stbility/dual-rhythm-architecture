export type ProductTier = 'free' | 'professional' | 'team' | 'consultant' | 'enterprise' | 'certification';
export type EntitlementStatus = 'active' | 'past_due' | 'canceled' | 'expired';
export type ReportVariant = 'none' | 'ceo-diagnostic' | 'quarterly-track' | 'enterprise-board';
export interface Entitlement {
  tier: ProductTier;
  status: EntitlementStatus;
  assessmentsRemaining: number | null;
  canViewHistory: boolean;
  canDownloadPdf: boolean;
  canUseStrategy: boolean;
  canUseNarrative: boolean;
  reportVariant: ReportVariant;
}
