import type { CanonicalVariables, CanonicalVariable } from '@/types';
import { VARIABLE_RANGE } from '@/types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const REQUIRED_VARIABLES: readonly CanonicalVariable[] = ['er', 'pr', 'ri', 'a'];

export function validateVariables(input: Partial<CanonicalVariables> | unknown): ValidationResult {
  const errors: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['Canonical variables must be an object.'] };
  }

  const values = input as Record<string, unknown>;
  for (const key of REQUIRED_VARIABLES) {
    const value = values[key];
    if (value === undefined || value === null) {
      errors.push(`Missing required variable: ${key.toUpperCase()}`);
    } else if (typeof value !== 'number' || !Number.isFinite(value)) {
      errors.push(`${key.toUpperCase()} must be a finite number.`);
    } else if (value < VARIABLE_RANGE.min || value > VARIABLE_RANGE.max) {
      errors.push(`${key.toUpperCase()} must be between 0 and 100.`);
    }
  }

  const additional = Object.keys(values).filter(
    (key) => !REQUIRED_VARIABLES.includes(key as CanonicalVariable),
  );
  if (additional.length > 0) {
    errors.push(`Unsupported canonical variables: ${additional.sort().join(', ')}`);
  }

  return { valid: errors.length === 0, errors };
}

export function isValidScore(value: unknown): value is number {
  return typeof value === 'number'
    && Number.isFinite(value)
    && value >= VARIABLE_RANGE.min
    && value <= VARIABLE_RANGE.max;
}

export function assertValidVariables(input: Partial<CanonicalVariables> | unknown): asserts input is CanonicalVariables {
  const result = validateVariables(input);
  if (!result.valid) {
    throw new TypeError(`Validation Error: ${result.errors.join(' ')}`);
  }
}
