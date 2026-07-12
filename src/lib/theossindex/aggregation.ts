// ============================================================
// [Measurement Layer] — HOW we collect and aggregate data
// 20 sub-indicators -> ER, PR, RI, A via weighted average.
// This is an implementation detail, NOT a canonical formula change.
// The canonical formula only operates on ER/PR/RI/A.
// ============================================================

import type { AssessmentInput, DimensionIndicators, DimensionKey, CanonicalVariables } from '@/types';
import { DEFAULT_WEIGHTS, VARIABLE_RANGES } from '@/types';

/**
 * Aggregates 5 sub-indicators into a single dimension score (0-100)
 * using weighted average. Default weights are equal (0.2 each).
 */
export function aggregateDimension(dim: DimensionIndicators): number {
  const weights = dim.weights ?? DEFAULT_WEIGHTS;
  const sum = dim.indicators.reduce(
    (acc, val, i) => acc + val * weights[i],
    0
  );
  return clamp(sum);
}

/**
 * Aggregates all 20 sub-indicators into 4 canonical variables.
 * AssessmentInput (20 indicators) -> CanonicalVariables (ER, PR, RI, A)
 */
export function aggregateAssessment(input: AssessmentInput): CanonicalVariables {
  return {
    er: aggregateDimension(input.er),
    pr: aggregateDimension(input.pr),
    ri: aggregateDimension(input.ri),
    a: aggregateDimension(input.a),
  };
}

/**
 * Validates that all indicators are within 0-100 range.
 */
export function validateIndicators(indicators: [number, number, number, number, number]): boolean {
  return indicators.every(
    (v) => typeof v === 'number' && !isNaN(v) && v >= VARIABLE_RANGES.MIN && v <= VARIABLE_RANGES.MAX
  );
}

/**
 * Validates the full assessment input (all 20 indicators).
 */
export function validateAssessmentInput(input: AssessmentInput): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const dimensions: DimensionKey[] = ['er', 'pr', 'ri', 'a'];

  for (const dim of dimensions) {
    const dimData = input[dim];
    if (!dimData) {
      errors.push(`Missing dimension: ${dim.toUpperCase()}`);
      continue;
    }
    if (!dimData.indicators || dimData.indicators.length !== 5) {
      errors.push(`${dim.toUpperCase()}: expected 5 indicators, got ${dimData.indicators?.length ?? 0}`);
      continue;
    }
    if (!validateIndicators(dimData.indicators)) {
      errors.push(`${dim.toUpperCase()}: indicators must be numbers between 0 and 100`);
    }
    if (dimData.weights) {
      const weightSum = dimData.weights.reduce((a, b) => a + b, 0);
      if (Math.abs(weightSum - 1) > 0.001) {
        errors.push(`${dim.toUpperCase()}: weights must sum to 1.0, got ${weightSum}`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

function clamp(n: number): number {
  return Math.max(VARIABLE_RANGES.MIN, Math.min(VARIABLE_RANGES.MAX, n));
}
