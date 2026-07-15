import { describe, expect, it } from 'vitest';
import {
  calculate,
  calculateSSC,
  calculateTheOSSIndex,
  determineRiskZone,
  toClassificationScore,
} from '..';

describe('TheOSSIndex canonical formula', () => {
  it('calculates known values without changing the formula', () => {
    expect(calculateSSC(80, 80, 80)).toBeCloseTo(80, 12);
    expect(calculateTheOSSIndex(80, 100)).toBeCloseTo(40, 12);
  });

  it('preserves full precision and classifies the rounded integer', () => {
    const result = calculate(
      { er: 70.1, pr: 80.2, ri: 60.3, a: 21.4 },
      { now: () => new Date('2026-07-14T00:00:00.000Z') },
    );
    const expected = Math.cbrt(70.1 * 80.2 * 60.3) / 1.214;
    expect(result.theossindexAudit).toBe(expected);
    expect(result.theossindex).toBe(Math.round(expected));
    expect(result.timestamp).toBe('2026-07-14T00:00:00.000Z');
  });

  it('handles canonical zero and maximum inputs', () => {
    expect(calculate({ er: 0, pr: 100, ri: 100, a: 0 }).theossindex).toBe(0);
    expect(calculate({ er: 100, pr: 100, ri: 100, a: 0 }).theossindex).toBe(100);
    expect(calculate({ er: 100, pr: 100, ri: 100, a: 100 }).theossindex).toBe(50);
  });

  it.each([
    [34.49, 34, 'Structural Instability'],
    [34.5, 35, 'Destabilization Risk'],
    [49.5, 50, 'Fragile Balance'],
    [64.5, 65, 'Controlled Stability'],
    [79.5, 80, 'Structural Advantage'],
  ] as const)('rounds %s to %s before assigning %s', (raw, rounded, zone) => {
    expect(toClassificationScore(raw)).toBe(rounded);
    expect(determineRiskZone(rounded)).toBe(zone);
  });
});
