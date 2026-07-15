import { describe, expect, it } from 'vitest';
import { INDICATOR_IDS, type RawIndicatorResponses } from '@/types';
import { buildStrategyComparison, createScenario } from '..';

const targets = Object.fromEntries(INDICATOR_IDS.map((id) => [id, 3])) as RawIndicatorResponses;

describe('Rhythm Strategy Curve scenarios', () => {
  it('computes all four explicit scenario milestones through the canonical pipeline', () => {
    const scenario = createScenario({ assessmentId: crypto.randomUUID(), name: 'Coherent growth', createdBy: crypto.randomUUID(), milestones: [3, 6, 12, 24].map((horizonMonths) => ({ horizonMonths, targets })), now: () => new Date('2026-07-14T00:00:00.000Z') });
    expect(scenario.explicitlyScenario).toBe(true);
    expect(scenario.milestones.map((item) => item.horizonMonths)).toEqual([3, 6, 12, 24]);
    expect(scenario.milestones.every((item) => item.output.formulaVersion === '1.0.0')).toBe(true);
  });

  it('rejects an incomplete horizon set', () => {
    expect(() => createScenario({ assessmentId: crypto.randomUUID(), name: 'Incomplete', createdBy: crypto.randomUUID(), milestones: [{ horizonMonths: 3, targets }] })).toThrow(/exactly 3, 6, 12, and 24/);
  });

  it('builds a non-predictive red baseline and green scenario with Canvas module annotations', () => {
    const changedTargets = { ...targets, er_initiative_load_density: 1 as const };
    const scenario = createScenario({
      assessmentId: crypto.randomUUID(),
      name: 'Dual-Rhythm path',
      createdBy: crypto.randomUUID(),
      milestones: [3, 6, 12, 24].map((horizonMonths) => ({ horizonMonths, targets: changedTargets })),
      now: () => new Date('2026-07-14T00:00:00.000Z'),
    });
    const comparison = buildStrategyComparison({
      currentRaw: targets,
      currentScore: 33,
      currentRiskZone: 'Structural Instability',
      scenario,
    });

    expect(comparison.map((point) => point.horizonMonths)).toEqual([0, 3, 6, 12, 24]);
    expect(comparison.every((point) => point.traditionalBaseline === 33)).toBe(true);
    expect(comparison[1].affectedModules.map(({ id }) => id)).toEqual(['meeting_density', 'output_cycle_length']);
    expect(comparison[1].dualRhythmScenario).toBe(scenario.milestones[0].output.theossindex);
  });
});
