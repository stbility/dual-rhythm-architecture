import { describe, expect, it } from 'vitest';
import { calculate, validateVariables } from '..';

describe('canonical input validation', () => {
  it.each([NaN, Infinity, -Infinity, -0.01, 100.01, '50', null, undefined])(
    'rejects invalid value %s',
    (value) => {
      expect(validateVariables({ er: value, pr: 50, ri: 50, a: 50 } as never).valid).toBe(false);
    },
  );

  it('rejects missing and additional variables', () => {
    expect(validateVariables({ er: 50, pr: 50, ri: 50 }).valid).toBe(false);
    expect(validateVariables({ er: 50, pr: 50, ri: 50, a: 50, oss: 50 }).valid).toBe(false);
  });

  it('never calculates after validation failure', () => {
    expect(() => calculate({ er: 101, pr: 50, ri: 50, a: 50 })).toThrow('Validation Error');
  });
});
