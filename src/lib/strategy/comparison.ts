import {
  CANVAS_MAPPING,
  CANVAS_MODULE_IDS,
  CANVAS_MODULE_LABELS,
  type CanvasModuleId,
  type RawIndicatorResponses,
  type RSCScenario,
  type RiskZone,
} from '@/types';

export interface StrategyComparisonPoint {
  horizon: 'Now' | `${number}m`;
  horizonMonths: 0 | 3 | 6 | 12 | 24;
  traditionalBaseline: number;
  dualRhythmScenario: number;
  baselineRiskZone: RiskZone;
  scenarioRiskZone: RiskZone;
  affectedModules: Array<{ id: CanvasModuleId; label: string }>;
}

export function buildStrategyComparison(input: {
  currentRaw: RawIndicatorResponses;
  currentScore: number;
  currentRiskZone: RiskZone;
  scenario: RSCScenario | null;
}): StrategyComparisonPoint[] {
  const current: StrategyComparisonPoint = {
    horizon: 'Now',
    horizonMonths: 0,
    traditionalBaseline: input.currentScore,
    dualRhythmScenario: input.currentScore,
    baselineRiskZone: input.currentRiskZone,
    scenarioRiskZone: input.currentRiskZone,
    affectedModules: [],
  };

  if (!input.scenario) return [current];

  return [current, ...input.scenario.milestones.map((milestone): StrategyComparisonPoint => {
    const changedIndicators = Object.keys(milestone.targets).filter((indicatorId) => (
      milestone.targets[indicatorId as keyof RawIndicatorResponses] !== input.currentRaw[indicatorId as keyof RawIndicatorResponses]
    ));
    const affected = new Set(changedIndicators.flatMap((indicatorId) => CANVAS_MAPPING[indicatorId as keyof typeof CANVAS_MAPPING]));

    return {
      horizon: `${milestone.horizonMonths}m`,
      horizonMonths: milestone.horizonMonths,
      traditionalBaseline: input.currentScore,
      dualRhythmScenario: milestone.output.theossindex,
      baselineRiskZone: input.currentRiskZone,
      scenarioRiskZone: milestone.output.riskZone,
      affectedModules: CANVAS_MODULE_IDS
        .filter((moduleId) => affected.has(moduleId))
        .map((id) => ({ id, label: CANVAS_MODULE_LABELS[id] })),
    };
  })];
}
