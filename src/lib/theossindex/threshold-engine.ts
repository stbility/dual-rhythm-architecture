import type { Alert, CanonicalVariables, QuarterlyObservation } from '@/types';

const EARLY_WARNING_THRESHOLDS = { er: 75, pr: 70, ri: 55, a: 70 } as const;

export function checkEarlyWarning(variables: CanonicalVariables): Alert[] {
  const trapped = variables.er > EARLY_WARNING_THRESHOLDS.er
    && variables.pr > EARLY_WARNING_THRESHOLDS.pr
    && variables.ri < EARLY_WARNING_THRESHOLDS.ri
    && variables.a > EARLY_WARNING_THRESHOLDS.a;
  return trapped ? [{
    type: 'high_performance_low_recovery_trap',
    level: 'red',
    message: 'High Performance / Low Recovery Trap detected.',
    details: { ...variables, thresholds: EARLY_WARNING_THRESHOLDS },
  }] : [];
}

export function detectNonlinearRiskCondition(history: readonly QuarterlyObservation[]): Alert[] {
  if (history.length < 3) return [];
  const [first, second, third] = history.slice(-3);
  const triggered = second.ri < first.ri
    && third.ri < second.ri
    && second.a > first.a
    && third.a > second.a;
  return triggered ? [{
    type: 'nonlinear_risk_condition',
    level: 'red',
    message: 'Canonical nonlinear-risk condition: RI declined for two consecutive quarters while A rose.',
    details: { quarters: [first, second, third] },
  }] : [];
}
