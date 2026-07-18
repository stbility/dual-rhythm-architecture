import type { CanonicalVariables } from './canonical';

export type RiskZone = 'Structural Advantage' | 'Controlled Stability' | 'Fragile Balance' | 'Destabilization Risk' | 'Structural Instability';
export type AlertLevel = 'yellow' | 'red';
export type AlertType = 'high_performance_low_recovery_trap' | 'rhythm_governance_review' | 'relative_decline_yellow' | 'relative_decline_red' | 'nonlinear_risk_condition';
export interface Alert { type: AlertType; level: AlertLevel; message: string; details?: Record<string, unknown> }
export interface TheOSSIndexOutput extends CanonicalVariables {
  ssc: number;
  theossindexAudit: number;
  theossindex: number;
  riskZone: RiskZone;
  alerts: Alert[];
  canonicalVersion: string;
  formulaVersion: string;
  engineVersion: string;
  timestamp: string;
}
export interface TrendResult {
  absoluteDelta: number;
  relativeDeltaPercent: number | null;
  direction: 'improving' | 'declining' | 'stable';
  governanceReview: boolean;
  alertLevel: AlertLevel | null;
  previousScore: number;
  currentScore: number;
  period: string;
}
export interface QuarterlyObservation { quarter: string; ri: number; a: number }
