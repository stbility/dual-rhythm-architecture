import { describe, expect, it } from 'vitest';
import { CANVAS_MAPPING, CANVAS_MODULE_GUIDANCE, CANVAS_MODULE_IDS, INDICATOR_IDS, INDICATORS } from '..';

describe('shared contract integrity', () => {
  it('fixes exactly 20 unique indicator IDs', () => {
    expect(INDICATOR_IDS).toHaveLength(20);
    expect(new Set(INDICATOR_IDS).size).toBe(20);
    expect(INDICATORS.map(({ id }) => id)).toEqual(INDICATOR_IDS);
  });

  it('fixes exactly nine unique Canvas module IDs', () => {
    expect(CANVAS_MODULE_IDS).toHaveLength(9);
    expect(new Set(CANVAS_MODULE_IDS).size).toBe(9);
  });

  it.each(['er', 'pr', 'ri', 'a'] as const)('%s weights sum to one', (dimension) => {
    const sum = INDICATORS
      .filter((indicator) => indicator.dimension === dimension)
      .reduce((total, indicator) => total + indicator.weight, 0);
    expect(sum).toBeCloseTo(1, 12);
  });

  it('maps every indicator without using mapping as scoring', () => {
    expect(Object.keys(CANVAS_MAPPING).sort()).toEqual([...INDICATOR_IDS].sort());
    expect(Object.values(CANVAS_MAPPING).every((modules) => modules.length > 0)).toBe(true);
  });

  it('provides versioned evidence guidance for every Canvas module without a module score', () => {
    expect(Object.keys(CANVAS_MODULE_GUIDANCE).sort()).toEqual([...CANVAS_MODULE_IDS].sort());
    for (const guidance of Object.values(CANVAS_MODULE_GUIDANCE)) {
      expect(guidance.definition.length).toBeGreaterThan(20);
      expect(guidance.observableSignals).toHaveLength(3);
    }
    expect(JSON.stringify(CANVAS_MODULE_GUIDANCE)).not.toMatch(/score/i);
  });
});
