import { buildStrategyComparison } from '@/lib/strategy';
import type { CanvasMappingOutput, CanvasModuleId, MeasurementResult, NTEntry, RSCScenario, RuntimeOutput, TheOSSIndexOutput } from '@/types';
import { CANVAS_MAPPING, INDICATORS } from '@/types';

export const INTERPRETATION_TEMPLATE_VERSION = '1.0.0';
export const ACTION_INSTRUCTION_TEMPLATE_VERSION = '1.0.0';

export const ACTION_INSTRUCTION_TEMPLATES: Readonly<Record<CanvasModuleId, string>> = {
  emotional_volatility: 'Reduce avoidable reactive escalation and stabilize workload distribution before increasing output pressure.',
  decision_recovery_time: 'Shorten and document decision-recovery cycles before increasing operating complexity.',
  deep_work_ratio: 'Protect recurring deep-work blocks before adding initiatives or increasing delivery intensity.',
  meeting_density: 'Remove avoidable meeting interruption and restore execution capacity before expanding commitments.',
  cognitive_load_peaks: 'Rebalance concurrent high-priority load before raising performance targets.',
  output_cycle_length: 'Stabilize delivery-cycle cadence before attempting to increase speed.',
  recovery_window_protection: 'Design and enforce recovery windows as an operating control rather than assuming recovery will occur.',
  strategic_pause_frequency: 'Schedule a recurring review and recalibration pause before the next expansion decision.',
  ai_intervention_intensity: 'Establish human review, exception handling, and recovery controls before increasing AI intervention.',
};

function entry(assessmentId: string, createdBy: string, createdAt: string, category: NTEntry['category'], ruleId: string, title: string, body: string): NTEntry {
  return { id: crypto.randomUUID(), assessmentId, category, title, body, ruleId, templateVersion: INTERPRETATION_TEMPLATE_VERSION, createdAt, createdBy };
}

export function interpretSnapshot(input: {
  assessmentId: string;
  createdBy: string;
  createdAt: string;
  measurement: MeasurementResult;
  canvas: CanvasMappingOutput;
  index: TheOSSIndexOutput;
}): NTEntry[] {
  const weakest = INDICATORS.toSorted((left, right) => input.measurement.normalized[left.id] - input.measurement.normalized[right.id])[0];
  const mappedModuleIds = CANVAS_MAPPING[weakest.id];
  const modules = mappedModuleIds.map((id) => input.canvas.modules.find((module) => module.id === id)?.label ?? id).join(' and ');
  const actionInstructions = mappedModuleIds.map((id) => {
    const label = input.canvas.modules.find((module) => module.id === id)?.label ?? id;
    return `${label}: ${ACTION_INSTRUCTION_TEMPLATES[id]}`;
  }).join(' ');
  const entries = [
    entry(input.assessmentId, input.createdBy, input.createdAt, 'strategy', `risk-zone:${input.index.riskZone}`, 'Current structural position', `The OSS Index™ is ${input.index.theossindex}/100 in the ${input.index.riskZone} zone. This is a rule-based interpretation of the recorded Runtime snapshot.`),
    entry(input.assessmentId, input.createdBy, input.createdAt, 'execution', `weakest-indicator:${weakest.id}`, 'Priority operating signal', `${weakest.label} is the lowest normalized signal. Review its mapped operating contexts: ${modules}.`),
    entry(input.assessmentId, input.createdBy, input.createdAt, 'execution', `action-instruction:${weakest.id}:${mappedModuleIds.join('+')}`, 'Controlled action instruction', `${actionInstructions} This instruction is selected by versioned rules from the recorded snapshot; it is not a prediction or an independent certification result.`),
  ];
  for (const alert of input.index.alerts) {
    entries.push(entry(input.assessmentId, input.createdBy, input.createdAt, 'governance', `alert:${alert.type}`, alert.level === 'red' ? 'Red governance alert' : 'Governance review', alert.message));
  }
  return entries;
}

const scenarioStages = {
  3: { category: 'strategy', title: '3-month structural stabilization' },
  6: { category: 'execution', title: '6-month operating rhythm integration' },
  12: { category: 'governance', title: '12-month governance consolidation' },
  24: { category: 'strategy', title: '24-month structural advantage pathway' },
} as const;

export function interpretScenario(input: { current: RuntimeOutput; scenario: RSCScenario }): NTEntry[] {
  const comparison = buildStrategyComparison({
    currentRaw: input.current.measurement.raw,
    currentScore: input.current.index.theossindex,
    currentRiskZone: input.current.index.riskZone,
    scenario: input.scenario,
  }).slice(1);

  return comparison.map((point) => {
    const stage = scenarioStages[point.horizonMonths as keyof typeof scenarioStages];
    const modules = point.affectedModules.length
      ? point.affectedModules.map(({ label }) => label).join(', ')
      : 'no Canvas module change from the current inputs';
    return entry(
      input.scenario.assessmentId,
      input.scenario.createdBy,
      input.scenario.createdAt,
      stage.category,
      `scenario:${input.scenario.id}:horizon:${point.horizonMonths}`,
      stage.title,
      `Traditional baseline ${point.traditionalBaseline}/100; Dual-Rhythm explicit scenario ${point.dualRhythmScenario}/100 in ${point.scenarioRiskZone}. Structural focus: ${modules}. This is an auditable scenario milestone, not a prediction.`,
    );
  });
}
