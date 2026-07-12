// ============================================================
// [Governance Layer] — HOW we interpret and govern
// Risk Zone determination — Decision rules, NOT calculation.
// Inherited from: skills/dra-canonical/SKILL.md Section V
// ============================================================

import type { RiskZone } from '@/types';
import { RISK_ZONE_THRESHOLDS } from '@/types';

/**
 * Determines the risk zone based on The OSS Index score.
 * 80-100: Structural Advantage
 * 65-79:  Controlled Stability
 * 50-64:  Fragile Balance
 * 35-49:  Destabilization Risk
 * 0-34:   Structural Instability
 */
export function determineRiskZone(theossindex: number): RiskZone {
  if (theossindex >= RISK_ZONE_THRESHOLDS.STRUCTURAL_ADVANTAGE) {
    return 'Structural Advantage';
  }
  if (theossindex >= RISK_ZONE_THRESHOLDS.CONTROLLED_STABILITY) {
    return 'Controlled Stability';
  }
  if (theossindex >= RISK_ZONE_THRESHOLDS.FRAGILE_BALANCE) {
    return 'Fragile Balance';
  }
  if (theossindex >= RISK_ZONE_THRESHOLDS.DESTABILIZATION_RISK) {
    return 'Destabilization Risk';
  }
  return 'Structural Instability';
}

/**
 * Returns the score range for a given risk zone.
 */
export function getRiskZoneRange(zone: RiskZone): { min: number; max: number } {
  switch (zone) {
    case 'Structural Advantage':
      return { min: 80, max: 100 };
    case 'Controlled Stability':
      return { min: 65, max: 79 };
    case 'Fragile Balance':
      return { min: 50, max: 64 };
    case 'Destabilization Risk':
      return { min: 35, max: 49 };
    case 'Structural Instability':
      return { min: 0, max: 34 };
  }
}

/**
 * Returns a human-readable interpretation of the risk zone.
 */
export function getRiskZoneInterpretation(zone: RiskZone): string {
  switch (zone) {
    case 'Structural Advantage':
      return 'Competitive stability moat. The organization has strong structural coherence under acceleration.';
    case 'Controlled Stability':
      return 'Acceleration manageable. The organization can sustain current pace with monitoring.';
    case 'Fragile Balance':
      return 'Volatility risk rising. Structural weaknesses are emerging under acceleration pressure.';
    case 'Destabilization Risk':
      return 'Recovery degradation visible. Immediate intervention recommended to restore stability.';
    case 'Structural Instability':
      return 'High collapse probability. Mandatory structural intervention required. Freeze expansion.';
  }
}
