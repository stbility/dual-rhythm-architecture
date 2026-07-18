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

export interface CanvasModuleGuidance {
  definition: string;
  observableSignals: readonly [string, string, string];
}

export const CANVAS_MODULE_GUIDANCE: Readonly<Record<CanvasModuleId, CanvasModuleGuidance>> = {
  emotional_volatility: {
    definition: 'The range and unpredictability of emotional response under workload pressure and conflict.',
    observableSignals: ['Emotional swings during operating meetings', 'Leadership escalations following pressure events', 'Consistency of recovery after disagreement'],
  },
  decision_recovery_time: {
    definition: 'The elapsed time required for decision clarity and coordinated action to recover after disruption.',
    observableSignals: ['Time required to reopen a stalled decision', 'Escalation resolution time', 'Time required to regain clarity after a high-pressure event'],
  },
  deep_work_ratio: {
    definition: 'The share of working time protected for uninterrupted cognitive focus.',
    observableSignals: ['Availability of focus blocks of 90 minutes or more', 'Meeting interruptions during planned focus time', 'Task-switching frequency'],
  },
  meeting_density: {
    definition: 'The concentration of meetings relative to the time available for execution and recovery.',
    observableSignals: ['Recurring meeting hours per working week', 'Workdays containing three or more meetings', 'Availability of protected meeting-free blocks'],
  },
  cognitive_load_peaks: {
    definition: 'The frequency and intensity of overload periods that reduce decision quality or execution continuity.',
    observableSignals: ['Deadline-related load spikes', 'Concurrent high-priority initiative count', 'Task switching and escalation during peak periods'],
  },
  output_cycle_length: {
    definition: 'The consistency and predictability of work delivery cycles.',
    observableSignals: ['Project delivery variance', 'Sprint or operating-cycle completion consistency', 'Stability of output timing'],
  },
  recovery_window_protection: {
    definition: 'The degree to which recovery time remains protected and uninterrupted.',
    observableSignals: ['Weekend work intrusion', 'Vacation interruption frequency', 'Enforcement of agreed recovery and break windows'],
  },
  strategic_pause_frequency: {
    definition: 'The cadence of intentional pauses used for system review and recalibration.',
    observableSignals: ['Strategy review cadence', 'Reflection or after-action review frequency', 'Use of planned pause mechanisms before expansion'],
  },
  ai_intervention_intensity: {
    definition: 'The extent and pace at which AI changes operating workflows and decision flows.',
    observableSignals: ['Share of workflows using AI assistance', 'Decision steps delegated to or accelerated by AI', 'Rate of new AI-enabled initiatives entering operation'],
  },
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
  guidanceVersion: '1.0.0';
  modules: Array<{
    id: CanvasModuleId;
    label: string;
    definition: string;
    observableSignals: [string, string, string];
    indicatorIds: IndicatorId[];
  }>;
}
