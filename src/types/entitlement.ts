export type ProductTier = 'free' | 'professional' | 'team' | 'enterprise';
export type EntitlementStatus = 'active' | 'past_due' | 'canceled' | 'expired';
export interface Entitlement { tier: ProductTier; status: EntitlementStatus; assessmentsRemaining: number | null; canViewHistory: boolean; canDownloadPdf: boolean; canUseStrategy: boolean; canUseNarrative: boolean }
