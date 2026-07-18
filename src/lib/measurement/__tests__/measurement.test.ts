import { describe, expect, it } from 'vitest';
import { INDICATORS, INDICATOR_IDS, type RawIndicatorResponses } from '@/types';
import { measure, normalizeIndicator } from '..';

function responses(value: 1 | 2 | 3 | 4 | 5): RawIndicatorResponses {
  return Object.fromEntries(INDICATOR_IDS.map((id) => [id, value])) as RawIndicatorResponses;
}

describe('Measurement Contract v1', () => {
  it('normalizes positive, reverse-risk, and acceleration directions', () => {
    expect(normalizeIndicator(1, 'stability_positive')).toBe(0);
    expect(normalizeIndicator(5, 'stability_positive')).toBe(100);
    expect(normalizeIndicator(1, 'risk_negative')).toBe(100);
    expect(normalizeIndicator(5, 'risk_negative')).toBe(0);
    expect(normalizeIndicator(5, 'acceleration_intensity')).toBe(100);
  });

  it('applies fixed differential weights', () => {
    const input = responses(1);
    input.er_cross_functional_synchronization = 5;
    const result = measure(input);
    expect(result.variables.er).toBe(75);
    expect(result.variables.a).toBe(0);
  });

  it('treats canonical recovery cycle duration as a risk-negative RI indicator', () => {
    const shortCycle = responses(3);
    shortCycle.ri_recovery_cycle = 1;
    const longCycle = responses(3);
    longCycle.ri_recovery_cycle = 5;

    expect(measure(shortCycle).normalized.ri_recovery_cycle).toBe(100);
    expect(measure(longCycle).normalized.ri_recovery_cycle).toBe(0);
    expect(INDICATORS.find(({ id }) => id === 'ri_recovery_cycle')).toMatchObject({
      label: 'Recovery cycle duration',
      direction: 'risk_negative',
      weight: 0.2,
    });
  });

  it('rejects missing, extra, fractional, and out-of-range responses', () => {
    expect(() => measure({})).toThrow('Measurement Validation Error');
    expect(() => measure({ ...responses(3), extra: 3 })).toThrow('Unsupported indicators');
    expect(() => measure({ ...responses(3), [INDICATORS[0].id]: 2.5 })).toThrow('integer from 1 to 5');
    expect(() => measure({ ...responses(3), [INDICATORS[0].id]: 6 })).toThrow('integer from 1 to 5');
  });
});
