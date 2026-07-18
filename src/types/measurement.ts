import type { CanonicalVariable, CanonicalVariables } from './canonical';

export type RawLikertValue = 1 | 2 | 3 | 4 | 5;
export type IndicatorDirection = 'stability_positive' | 'risk_negative' | 'acceleration_intensity';

export const INDICATOR_IDS = [
  'er_initiative_load_density',
  'er_cross_functional_synchronization',
  'er_decision_cycle_compression',
  'er_strategy_execution_alignment',
  'er_initiative_abandonment',
  'pr_resource_elasticity',
  'pr_leadership_escalation',
  'pr_decision_bottleneck',
  'pr_workload_volatility',
  'pr_priority_fluctuation',
  'ri_burnout_risk',
  'ri_recovery_cycle',
  'ri_executive_turnover_probability',
  'ri_cognitive_overload',
  'ri_fatigue_accumulation',
  'a_revenue_growth_velocity',
  'a_ai_integration_velocity',
  'a_initiative_expansion',
  'a_market_volatility_exposure',
  'a_decision_density_growth',
] as const;

export type IndicatorId = typeof INDICATOR_IDS[number];

export interface IndicatorDefinition {
  id: IndicatorId;
  label: string;
  dimension: CanonicalVariable;
  direction: IndicatorDirection;
  weight: number;
}

const erWeights = [0.2, 0.25, 0.15, 0.25, 0.15] as const;
const prWeights = [0.25, 0.2, 0.2, 0.2, 0.15] as const;
const riWeights = [0.25, 0.2, 0.15, 0.2, 0.2] as const;
const aWeights = [0.15, 0.25, 0.2, 0.15, 0.25] as const;

export const INDICATORS: readonly IndicatorDefinition[] = [
  { id: 'er_initiative_load_density', label: 'Initiative load density', dimension: 'er', direction: 'risk_negative', weight: erWeights[0] },
  { id: 'er_cross_functional_synchronization', label: 'Cross-functional synchronization rate', dimension: 'er', direction: 'stability_positive', weight: erWeights[1] },
  { id: 'er_decision_cycle_compression', label: 'Decision cycle compression level', dimension: 'er', direction: 'risk_negative', weight: erWeights[2] },
  { id: 'er_strategy_execution_alignment', label: 'Strategy-to-execution alignment ratio', dimension: 'er', direction: 'stability_positive', weight: erWeights[3] },
  { id: 'er_initiative_abandonment', label: 'Initiative abandonment rate', dimension: 'er', direction: 'risk_negative', weight: erWeights[4] },
  { id: 'pr_resource_elasticity', label: 'Resource elasticity ratio', dimension: 'pr', direction: 'stability_positive', weight: prWeights[0] },
  { id: 'pr_leadership_escalation', label: 'Leadership escalation frequency', dimension: 'pr', direction: 'risk_negative', weight: prWeights[1] },
  { id: 'pr_decision_bottleneck', label: 'Decision bottleneck concentration', dimension: 'pr', direction: 'risk_negative', weight: prWeights[2] },
  { id: 'pr_workload_volatility', label: 'Workload volatility index', dimension: 'pr', direction: 'risk_negative', weight: prWeights[3] },
  { id: 'pr_priority_fluctuation', label: 'Strategic priority fluctuation rate', dimension: 'pr', direction: 'risk_negative', weight: prWeights[4] },
  { id: 'ri_burnout_risk', label: 'Burnout risk index', dimension: 'ri', direction: 'risk_negative', weight: riWeights[0] },
  { id: 'ri_recovery_cycle', label: 'Recovery cycle duration', dimension: 'ri', direction: 'risk_negative', weight: riWeights[1] },
  { id: 'ri_executive_turnover_probability', label: 'Executive turnover probability', dimension: 'ri', direction: 'risk_negative', weight: riWeights[2] },
  { id: 'ri_cognitive_overload', label: 'Cognitive overload signals', dimension: 'ri', direction: 'risk_negative', weight: riWeights[3] },
  { id: 'ri_fatigue_accumulation', label: 'Organizational fatigue accumulation rate', dimension: 'ri', direction: 'risk_negative', weight: riWeights[4] },
  { id: 'a_revenue_growth_velocity', label: 'Revenue growth velocity', dimension: 'a', direction: 'acceleration_intensity', weight: aWeights[0] },
  { id: 'a_ai_integration_velocity', label: 'AI integration velocity', dimension: 'a', direction: 'acceleration_intensity', weight: aWeights[1] },
  { id: 'a_initiative_expansion', label: 'Initiative expansion rate', dimension: 'a', direction: 'acceleration_intensity', weight: aWeights[2] },
  { id: 'a_market_volatility_exposure', label: 'Market volatility exposure', dimension: 'a', direction: 'acceleration_intensity', weight: aWeights[3] },
  { id: 'a_decision_density_growth', label: 'Decision density growth rate', dimension: 'a', direction: 'acceleration_intensity', weight: aWeights[4] },
] as const;

export type RawIndicatorResponses = Record<IndicatorId, RawLikertValue>;
export type NormalizedIndicatorResponses = Record<IndicatorId, number>;

export interface MeasurementResult {
  raw: RawIndicatorResponses;
  normalized: NormalizedIndicatorResponses;
  variables: CanonicalVariables;
  measurementVersion: '1.0.0';
}
