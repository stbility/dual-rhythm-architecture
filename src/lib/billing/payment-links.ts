import type { ProductTier } from '@/types';

/**
 * Public Stripe Payment Links for the six-product conversion funnel.
 * These URLs are safe to expose client-side; entitlement granting happens
 * exclusively server-side via the Stripe webhook / reconciliation path.
 */
export const PAYMENT_LINKS = {
  quickScore: process.env.NEXT_PUBLIC_PL_QUICK_SCORE ?? 'https://buy.stripe.com/bJefZhcnpbI407CdmZ2Fa00',
  ceoDiagnostic: process.env.NEXT_PUBLIC_PL_CEO_DIAGNOSTIC ?? 'https://buy.stripe.com/dRmdR9879bI45rW96J2Fa01',
  consultant: process.env.NEXT_PUBLIC_PL_CONSULTANT ?? 'https://buy.stripe.com/bJe9AT3QTh2ocUofv72Fa02',
  quarterlyTrack: process.env.NEXT_PUBLIC_PL_QUARTERLY_TRACK ?? 'https://buy.stripe.com/4gM8wPfzBaE05rW2Il2Fa03',
  enterprise: process.env.NEXT_PUBLIC_PL_ENTERPRISE ?? 'https://buy.stripe.com/fZubJ19bd7rO07C96J2Fa04',
  // Certification Program payment link is pending — set NEXT_PUBLIC_PL_CERTIFICATION once issued.
  certification: process.env.NEXT_PUBLIC_PL_CERTIFICATION ?? '',
} as const;

export interface CatalogProduct {
  id: keyof typeof PAYMENT_LINKS;
  name: string;
  tier: ProductTier | null;
  price: string;
  tagline: string;
  features: string[];
  cta: string;
}

export const PRODUCT_CATALOG: CatalogProduct[] = [
  {
    id: 'quickScore',
    name: 'Quick Score',
    tier: 'free',
    price: '$0',
    tagline: 'Measure the current structural signal',
    features: ['20-question guided assessment', 'The OSS Index™ score + risk zone', 'HPLR Trap detection', 'Email-gated result'],
    cta: 'Start Quick Score',
  },
  {
    id: 'ceoDiagnostic',
    name: 'CEO Diagnostic',
    tier: 'professional',
    price: '$299 per report',
    tagline: 'A boardroom-ready point-in-time diagnostic',
    features: ['One complete assessment', 'Four-dimension structural breakdown', 'Private PDF report', 'Email delivery'],
    cta: 'Buy CEO Diagnostic',
  },
  {
    id: 'quarterlyTrack',
    name: 'Quarterly Track',
    tier: 'team',
    price: '$699 / 3 months',
    tagline: 'Monitor structural movement over time',
    features: ['Unlimited assessments while active', 'History + trend visualization', 'Yellow/Red alert auto-notify', 'PDF reports'],
    cta: 'Start Quarterly Track',
  },
  {
    id: 'enterprise',
    name: 'Enterprise Platform',
    tier: 'enterprise',
    price: '$2,500 / month',
    tagline: 'Org-wide structural intelligence',
    features: ['API access + multi-team view', 'Custom PDF branding', 'Org-wide dashboard integration', 'Priority support'],
    cta: 'Start Enterprise Platform',
  },
  {
    id: 'consultant',
    name: 'Consultant License',
    tier: 'consultant',
    price: '$499 / month',
    tagline: 'Monetize DRA™ with your own clients',
    features: ['10 client assessments / month', 'White-label client portal', 'ORG™ Practitioner badge', 'Full practitioner workspace'],
    cta: 'Start Consultant License',
  },
  {
    id: 'certification',
    name: 'Certification Program',
    tier: 'certification',
    price: '$5,000 / year',
    tagline: 'Become an ORG™ Stability Certified practitioner',
    features: ['Training + certification assessment', 'ORG™ Stability Cert™ credential', 'LinkedIn badge + client rights', 'Annual renewal'],
    cta: 'Apply for Certification',
  },
];
