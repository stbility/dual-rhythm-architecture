// ============================================================
// [Governance Layer] — Early Warning detection
// Decision rules, NOT calculation.
// Inherited from: skills/dra-canonical/SKILL.md Section X
// ============================================================

import type { CanonicalVariables, Alert } from '@/types';
import { EARLY_WARNING_THRESHOLDS } from '@/types';

/**
 * Early Warning Engine:
 * When ER > 75 AND PR > 70 AND RI < 55 AND A > 70,
 * the system is defined as: High Performance / Low Recovery Trap.
 * This is the most dangerous structural condition.
 * The OSS Index triggers a Red Alert.
 */
export function checkEarlyWarning(variables: CanonicalVariables): Alert[] {
  const alerts: Alert[] = [];

  const isHighPerfLowRecovery =
    variables.er > EARLY_WARNING_THRESHOLDS.ER &&
    variables.pr > EARLY_WARNING_THRESHOLDS.PR &&
    variables.ri < EARLY_WARNING_THRESHOLDS.RI &&
    variables.a > EARLY_WARNING_THRESHOLDS.A;

  if (isHighPerfLowRecovery) {
    alerts.push({
      type: 'early_warning',
      level: 'red',
      message: 'High Performance / Low Recovery Trap detected. This is the most dangerous structural condition.',
      details: {
        er: variables.er,
        pr: variables.pr,
        ri: variables.ri,
        a: variables.a,
        thresholds: EARLY_WARNING_THRESHOLDS,
      },
    });
  }

  return alerts;
}

/**
 * Checks individual variable thresholds for additional warnings.
 */
export function checkVariableThresholds(variables: CanonicalVariables): Alert[] {
  const alerts: Alert[] = [];

  if (variables.ri < EARLY_WARNING_THRESHOLDS.RI) {
    alerts.push({
      type: 'early_warning',
      level: 'yellow',
      message: `Recovery Integrity (${variables.ri}) is below warning threshold (${EARLY_WARNING_THRESHOLDS.RI}). Recovery degradation risk.`,
      details: { variable: 'RI', value: variables.ri, threshold: EARLY_WARNING_THRESHOLDS.RI },
    });
  }

  if (variables.a > EARLY_WARNING_THRESHOLDS.A) {
    alerts.push({
      type: 'early_warning',
      level: 'yellow',
      message: `Acceleration Intensity (${variables.a}) exceeds warning threshold (${EARLY_WARNING_THRESHOLDS.A}). Stability pressure rising.`,
      details: { variable: 'A', value: variables.a, threshold: EARLY_WARNING_THRESHOLDS.A },
    });
  }

  return alerts;
}
