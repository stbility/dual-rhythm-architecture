import { describe, expect, it } from 'vitest';
import type { RuntimeOutput } from '@/types';
import { buildHistorySeries, RISK_ZONE_PRESENTATION } from './dashboard-visuals';

function snapshot(assessmentId: string, createdAt: string, score: number, ri: number): RuntimeOutput {
  return {
    assessmentId,
    createdAt,
    index: { theossindex: score, ri, riskZone: 'Structural Instability' },
  } as RuntimeOutput;
}

describe('Dashboard visual mapping', () => {
  it('reserves governance colors for the five canonical risk zones', () => {
    expect(RISK_ZONE_PRESENTATION['Structural Advantage'].label).toBe('Green');
    expect(RISK_ZONE_PRESENTATION['Controlled Stability'].label).toBe('Green');
    expect(RISK_ZONE_PRESENTATION['Fragile Balance'].label).toBe('Yellow');
    expect(RISK_ZONE_PRESENTATION['Destabilization Risk'].label).toBe('Orange');
    expect(RISK_ZONE_PRESENTATION['Structural Instability'].label).toBe('Red');
  });

  it('adds the current snapshot to a history series exactly once', () => {
    const previous = snapshot('previous', '2025-01-01T00:00:00.000Z', 45, 51);
    const current = snapshot('current', '2026-01-01T00:00:00.000Z', 52, 58);

    expect(buildHistorySeries([previous], current).map((point) => point.assessmentId)).toEqual(['previous', 'current']);
    expect(buildHistorySeries([previous, current], current).map((point) => point.assessmentId)).toEqual(['previous', 'current']);
  });
});
