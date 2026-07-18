import type { CanonicalVariables, TheOSSIndexOutput } from '@/types';
import { determineRiskZone, toClassificationScore } from './risk-engine';
import { checkEarlyWarning } from './threshold-engine';
import { assertValidVariables } from './validation';

export const CANONICAL_VERSION = '1.0.0';
export const ENGINE_VERSION = '1.0.0';
export const FORMULA_VERSION = '1.0.0';

export function calculateSSC(er: number, pr: number, ri: number): number {
  return Math.cbrt(er * pr * ri);
}

export function calculateTheOSSIndex(ssc: number, a: number): number {
  return ssc / (1 + a / 100);
}

export interface CalculateOptions {
  now?: () => Date;
}

export function calculate(
  variables: CanonicalVariables,
  options: CalculateOptions = {},
): TheOSSIndexOutput {
  assertValidVariables(variables);

  const { er, pr, ri, a } = variables;
  const ssc = calculateSSC(er, pr, ri);
  const theossindexAudit = calculateTheOSSIndex(ssc, a);
  const theossindex = toClassificationScore(theossindexAudit);

  return {
    er,
    pr,
    ri,
    a,
    ssc,
    theossindexAudit,
    theossindex,
    riskZone: determineRiskZone(theossindex),
    alerts: checkEarlyWarning(variables),
    canonicalVersion: CANONICAL_VERSION,
    formulaVersion: FORMULA_VERSION,
    engineVersion: ENGINE_VERSION,
    timestamp: (options.now ?? (() => new Date()))().toISOString(),
  };
}
