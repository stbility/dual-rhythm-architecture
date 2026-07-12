// ============================================================
// [Canonical Variable Layer] — What we measure
// 4 canonical variables (immutable, cannot add/modify/rename)
// Inherited from: skills/dra-canonical/SKILL.md Section II
// ============================================================

export type CanonicalVariable = 'er' | 'pr' | 'ri' | 'a';

export interface CanonicalVariables {
  er: number;
  pr: number;
  ri: number;
  a: number;
}

export const CANONICAL_VARIABLES: readonly CanonicalVariable[] = ['er', 'pr', 'ri', 'a'] as const;

export const VARIABLE_RANGES = {
  MIN: 0,
  MAX: 100,
} as const;

export const VARIABLE_LABELS: Record<CanonicalVariable, string> = {
  er: 'Execution Rhythm',
  pr: 'Pressure Regulation',
  ri: 'Recovery Integrity',
  a: 'Acceleration Intensity',
} as const;
