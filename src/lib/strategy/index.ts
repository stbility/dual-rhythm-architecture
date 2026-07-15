import { measure } from '@/lib/measurement';
import { calculate } from '@/lib/theossindex';
import type { RawIndicatorResponses, RSCScenario, ScenarioHorizonMonths } from '@/types';

const HORIZONS: ScenarioHorizonMonths[] = [3, 6, 12, 24];

export function createScenario(input: { assessmentId: string; name: string; milestones: Array<{ horizonMonths: number; targets: unknown }>; createdBy: string; now?: () => Date }): RSCScenario {
  const now = input.now ?? (() => new Date());
  const milestoneMap = new Map(input.milestones.map((milestone) => [milestone.horizonMonths, milestone.targets]));
  if (input.milestones.length !== HORIZONS.length || HORIZONS.some((horizon) => !milestoneMap.has(horizon))) {
    throw new TypeError('Scenario milestones must contain exactly 3, 6, 12, and 24 months.');
  }
  if (!input.name.trim()) throw new TypeError('Scenario name is required.');
  return {
    id: crypto.randomUUID(),
    assessmentId: input.assessmentId,
    name: input.name.trim(),
    status: 'draft',
    explicitlyScenario: true,
    milestones: HORIZONS.map((horizonMonths) => {
      const targets = milestoneMap.get(horizonMonths) as RawIndicatorResponses;
      const measurement = measure(targets);
      return { horizonMonths, targets: measurement.raw, output: calculate(measurement.variables, { now }) };
    }),
    version: '1.0.0',
    createdAt: now().toISOString(),
    createdBy: input.createdBy,
  };
}

export * from './comparison';
