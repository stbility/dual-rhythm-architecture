import { describe, expect, it } from 'vitest';
import { buildEntitlement, selectAuthoritativeEntitlement } from './policy';

describe('server entitlement policy', () => {
  it('maps every commercial tier to its approved server capabilities', () => {
    expect(buildEntitlement('free', 1)).toMatchObject({
      canViewHistory: false,
      canDownloadPdf: false,
      canUseStrategy: false,
      canUseNarrative: false,
      reportVariant: 'none',
    });
    expect(buildEntitlement('professional', 1)).toMatchObject({
      canViewHistory: false,
      canDownloadPdf: true,
      canUseStrategy: false,
      canUseNarrative: false,
      reportVariant: 'ceo-diagnostic',
    });
    expect(buildEntitlement('team', null)).toMatchObject({
      canViewHistory: true,
      canDownloadPdf: true,
      canUseStrategy: true,
      canUseNarrative: true,
      reportVariant: 'quarterly-track',
    });
    expect(buildEntitlement('enterprise', null)).toMatchObject({
      canViewHistory: true,
      canDownloadPdf: true,
      canUseStrategy: true,
      canUseNarrative: true,
      reportVariant: 'enterprise-board',
    });
    expect(buildEntitlement('consultant', null)).toMatchObject({
      canViewHistory: true,
      canDownloadPdf: true,
      canUseStrategy: true,
      canUseNarrative: true,
      reportVariant: 'quarterly-track',
    });
    expect(buildEntitlement('certification', null)).toMatchObject({
      canViewHistory: true,
      canDownloadPdf: true,
      canUseStrategy: true,
      canUseNarrative: true,
      reportVariant: 'enterprise-board',
    });
  });

  it('removes protected capabilities from inactive entitlements', () => {
    expect(buildEntitlement('enterprise', null, 'past_due')).toMatchObject({
      canViewHistory: false,
      canDownloadPdf: false,
      canUseStrategy: false,
      canUseNarrative: false,
      reportVariant: 'none',
    });
  });

  it('prefers the highest active commercial tier instead of the newest free row', () => {
    const selected = selectAuthoritativeEntitlement([
      { tier: 'free', entitlement_status: 'active', assessments_remaining: 1, created_at: '2026-07-18T12:00:00.000Z' },
      { tier: 'enterprise', entitlement_status: 'active', assessments_remaining: null, created_at: '2026-07-18T10:00:00.000Z' },
      { tier: 'team', entitlement_status: 'active', assessments_remaining: null, created_at: '2026-07-18T11:00:00.000Z' },
    ]);
    expect(selected?.tier).toBe('enterprise');
  });
});
