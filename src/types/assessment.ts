// ============================================================
// [Measurement Layer] — How we collect data
// 20 sub-indicators (4 dimensions x 5 indicators)
// Inherited from: skills/dra-canonical/SKILL.md Section III
// ============================================================

export interface DimensionIndicators {
  indicators: [number, number, number, number, number];
  weights?: [number, number, number, number, number];
}

export interface AssessmentInput {
  er: DimensionIndicators;
  pr: DimensionIndicators;
  ri: DimensionIndicators;
  a: DimensionIndicators;
}

export interface AssessmentResponse {
  assessmentId: string;
  timestamp: string;
  version: 'v1';
  er: number;
  pr: number;
  ri: number;
  a: number;
  ssc: number;
  theossindex: number;
  riskZone: string;
  alerts: Array<{
    type: string;
    level: string;
    message: string;
  }>;
  status: 'success' | 'error';
}

export const DEFAULT_WEIGHTS: [number, number, number, number, number] = [0.2, 0.2, 0.2, 0.2, 0.2];

export const INDICATOR_DEFINITIONS = {
  er: [
    'Initiative load density',
    'Cross-functional synchronization rate',
    'Decision cycle compression level',
    'Strategy-to-execution alignment ratio',
    'Initiative abandonment rate',
  ],
  pr: [
    'Resource elasticity ratio',
    'Leadership escalation frequency',
    'Decision bottleneck concentration',
    'Workload volatility index',
    'Strategic priority fluctuation rate',
  ],
  ri: [
    'Burnout risk index',
    'Recovery cycle duration',
    'Executive turnover probability',
    'Cognitive overload signals',
    'Organizational fatigue accumulation rate',
  ],
  a: [
    'Revenue growth velocity',
    'AI integration velocity',
    'Initiative expansion rate',
    'Market volatility exposure',
    'Decision density growth rate',
  ],
} as const;

export type DimensionKey = keyof typeof INDICATOR_DEFINITIONS;
