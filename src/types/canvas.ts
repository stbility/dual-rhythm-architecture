import type { IndicatorId } from './measurement';

export const CANVAS_MODULE_IDS = [
  'emotional_volatility',
  'decision_recovery_time',
  'deep_work_ratio',
  'meeting_density',
  'cognitive_load_peaks',
  'output_cycle_length',
  'recovery_window_protection',
  'strategic_pause_frequency',
  'ai_intervention_intensity',
] as const;

export type CanvasModuleId = typeof CANVAS_MODULE_IDS[number];

export const CANVAS_MODULE_LABELS: Record<CanvasModuleId, string> = {
  emotional_volatility: 'Emotional Volatility',
  decision_recovery_time: 'Decision Recovery Time',
  deep_work_ratio: 'Deep Work Ratio',
  meeting_density: 'Meeting Density',
  cognitive_load_peaks: 'Cognitive Load Peaks',
  output_cycle_length: 'Output Cycle Length',
  recovery_window_protection: 'Recovery Window Protection',
  strategic_pause_frequency: 'Strategic Pause Frequency',
  ai_intervention_intensity: 'AI Intervention Intensity',
};

export const CANVAS_MAPPING: Readonly<Record<IndicatorId, readonly CanvasModuleId[]>> = {
  er_initiative_load_density: ['meeting_density', 'output_cycle_length'],
  er_cross_functional_synchronization: ['meeting_density', 'decision_recovery_time'],
  er_decision_cycle_compression: ['decision_recovery_time', 'cognitive_load_peaks'],
  er_strategy_execution_alignment: ['deep_work_ratio', 'strategic_pause_frequency'],
  er_initiative_abandonment: ['output_cycle_length', 'emotional_volatility'],
  pr_resource_elasticity: ['recovery_window_protection', 'output_cycle_length'],
  pr_leadership_escalation: ['emotional_volatility', 'decision_recovery_time'],
  pr_decision_bottleneck: ['meeting_density', 'decision_recovery_time'],
  pr_workload_volatility: ['cognitive_load_peaks', 'recovery_window_protection'],
  pr_priority_fluctuation: ['strategic_pause_frequency', 'deep_work_ratio'],
  ri_burnout_risk: ['recovery_window_protection', 'emotional_volatility'],
  ri_recovery_cycle: ['recovery_window_protection', 'output_cycle_length'],
  ri_executive_turnover_probability: ['emotional_volatility', 'strategic_pause_frequency'],
  ri_cognitive_overload: ['cognitive_load_peaks', 'deep_work_ratio'],
  ri_fatigue_accumulation: ['recovery_window_protection', 'meeting_density'],
  a_revenue_growth_velocity: ['output_cycle_length'],
  a_ai_integration_velocity: ['ai_intervention_intensity', 'deep_work_ratio'],
  a_initiative_expansion: ['meeting_density', 'cognitive_load_peaks'],
  a_market_volatility_exposure: ['emotional_volatility', 'strategic_pause_frequency'],
  a_decision_density_growth: ['decision_recovery_time', 'ai_intervention_intensity'],
};

export interface CanvasMappingOutput {
  canvasVersion: '1.0.0';
  modules: Array<{
    id: CanvasModuleId;
    label: string;
    indicatorIds: IndicatorId[];
  }>;
}
