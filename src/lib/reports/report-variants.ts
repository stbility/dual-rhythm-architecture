import type { ReportVariant } from '@/types';

export type PaidReportVariant = Exclude<ReportVariant, 'none'>;

export const REPORT_VARIANTS: Record<PaidReportVariant, {
  title: string;
  templateVersion: string;
  scope: string;
}> = {
  'ceo-diagnostic': {
    title: 'CEO Diagnostic',
    templateVersion: 'ceo-diagnostic-1.0.0',
    scope: 'One-time point-in-time structural diagnostic with a deterministic governance record.',
  },
  'quarterly-track': {
    title: 'Quarterly Track Governance Report',
    templateVersion: 'quarterly-track-1.0.0',
    scope: 'Quarterly governance delivery with history, explicit Scenario milestones, alerts, and the persistent Narrative Thread.',
  },
  'enterprise-board': {
    title: 'Enterprise Board Pack',
    templateVersion: 'enterprise-board-1.0.0',
    scope: 'Enterprise governance delivery for the capabilities enabled under the active agreement.',
  },
};
