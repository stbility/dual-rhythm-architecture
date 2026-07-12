// ============================================================
// [Validation] — Input validation before calculation
// Inherited from: skills/dra-engine/SKILL.md INPUT VALIDATION RULES
// ============================================================

import type { CanonicalVariables } from '@/types';
import { VARIABLE_RANGES } from '@/types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates canonical variables before calculation.
 * Rules (from dra-engine SKILL.md):
 * - All inputs must exist
 * - All inputs must be numeric
 * - All inputs must be between 0-100
 * - Invalid inputs must trigger Validation Error
 * - No calculation may proceed
 */
export function validateVariables(vars: Partial<CanonicalVariables>): ValidationResult {
  const errors: string[] = [];
  const required: (keyof CanonicalVariables)[] = ['er', 'pr', 'ri', 'a'];

  for (const key of required) {
    const value = vars[key];

    if (value === undefined || value === null) {
      errors.push(`Missing required variable: ${key.toUpperCase()}`);
      continue;
    }

    if (typeof value !== 'number' || isNaN(value)) {
      errors.push(`${key.toUpperCase()} must be a number, got ${typeof value}`);
      continue;
    }

    if (value < VARIABLE_RANGES.MIN || value > VARIABLE_RANGES.MAX) {
      errors.push(`${key.toUpperCase()} must be between ${VARIABLE_RANGES.MIN} and ${VARIABLE_RANGES.MAX}, got ${value}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates a single variable value.
 */
export function isValidScore(value: unknown): value is number {
  return typeof value === 'number' && !isNaN(value) && value >= VARIABLE_RANGES.MIN && value <= VARIABLE_RANGES.MAX;
}

/**
 * Throws a Validation Error if inputs are invalid.
 * Used as a guard before engine calculation.
 */
export function assertValidVariables(vars: Partial<CanonicalVariables>): asserts vars is CanonicalVariables {
  const result = validateVariables(vars);
  if (!result.valid) {
    throw new Error(`Validation Error: ${result.errors.join('; ')}`);
  }
}
