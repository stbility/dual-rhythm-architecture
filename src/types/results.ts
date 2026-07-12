// ============================================================
// [Governance Layer types] — Risk zones, alerts, trends
// Inherited from: skills/dra-canonical/SKILL.md Sections V, VIII, X
// ============================================================

import type { CanonicalVariables } from './variables';

export type RiskZone =
  | 'Structural Advantage'
  | 'Controlled Stability'
  | 'Fragile Balance'
  | 'Destabilization Risk'
  | 'Structural Instability';

export type AlertLevel = 'yellow' | 'red';

export type AlertType =
  | 'early_warning'
  | 'trend_yellow'
  | 'trend_red'
  | 'validation';

export interface Alert {
  type: AlertType;
  level: AlertLevel;
  message: string;
  details?: Record<string, unknown>;
}

export type TrendDirection = 'improving' | 'declining' | 'stable';

export interface TrendResult {
  delta: number;          // percentage change
  direction: TrendDirection;
  alertLevel: AlertLevel | null;
  previousScore: number;
  currentScore: number;
  period: string;         // e.g. "Q1 2026 → Q2 2026"
}

export interface EngineOutput {
  er: number;
  pr: number;
  ri: number;
  a: number;
  ssc: number;
  theossindex: number;
  risk_zone: RiskZone;
  alerts: Alert[];
  timestamp: string;
}

export interface HistoryRecord {
  id: string;
  timestamp: string;
  variables: CanonicalVariables;
  ssc: number;
  theossindex: number;
  risk_zone: RiskZone;
  alerts: Alert[];
  formula_version: string;
  engine_version: string;
}

export const RISK_ZONE_THRESHOLDS = {
  STRUCTURAL_ADVANTAGE: 80,
  CONTROLLED_STABILITY: 65,
  FRAGILE_BALANCE: 50,
  DESTABILIZATION_RISK: 35,
} as const;

export const RISK_ZONE_COLORS: Record<RiskZone, string> = {
  'Structural Advantage': '#10B981',
  'Controlled Stability': '#10B981',
  'Fragile Balance': '#F59E0B',
  'Destabilization Risk': '#F97316',
  'Structural Instability': '#EF4444',
} as const;

export const TREND_THRESHOLDS = {
  YELLOW: 8,
  RED: 15,
} as const;

export const EARLY_WARNING_THRESHOLDS = {
  ER: 75,
  PR: 70,
  RI: 55,
  A: 70,
} as const;
