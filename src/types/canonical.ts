export type CanonicalVariable = 'er' | 'pr' | 'ri' | 'a';

export interface CanonicalVariables {
  er: number;
  pr: number;
  ri: number;
  a: number;
}

export const CANONICAL_VARIABLES: readonly CanonicalVariable[] = ['er', 'pr', 'ri', 'a'];
export const VARIABLE_RANGE = { min: 0, max: 100 } as const;
export const CANONICAL_LABELS: Record<CanonicalVariable, string> = {
  er: 'Execution Rhythm',
  pr: 'Pressure Regulation',
  ri: 'Recovery Integrity',
  a: 'Acceleration Intensity',
};
