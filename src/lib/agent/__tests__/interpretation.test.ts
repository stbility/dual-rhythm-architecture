import { describe, expect, it } from 'vitest';
import { INDICATOR_IDS, type RawIndicatorResponses } from '@/types';
import { executeCanvasRuntime, InMemoryRuntimeRepository } from '@/lib/runtime';
import { createScenario } from '@/lib/strategy';
import { interpretScenario } from '../interpretation';

const identity = { userId: crypto.randomUUID(), organizationId: crypto.randomUUID() };
const responses = Object.fromEntries(INDICATOR_IDS.map((id) => [id, 3])) as RawIndicatorResponses;

describe('rule-based interpretation agent', () => {
  it('creates versioned strategy and execution entries without an external model', async () => {
    const repository = new InMemoryRuntimeRepository();
    const output = await executeCanvasRuntime(responses, { identity, repository, now: () => new Date('2026-07-14T00:00:00.000Z') });
    expect(output.narrative.map((entry) => entry.category)).toEqual(expect.arrayContaining(['strategy', 'execution']));
    expect(output.narrative.every((entry) => entry.templateVersion === '1.0.0')).toBe(true);
    expect(await repository.listNarrative(identity, output.assessmentId)).toEqual(output.narrative);
  });

  it('generates auditable 3/6/12/24-month transformation milestones', async () => {
    const repository = new InMemoryRuntimeRepository();
    const current = await executeCanvasRuntime(responses, { identity, repository, now: () => new Date('2026-07-14T00:00:00.000Z') });
    const scenario = createScenario({ assessmentId: current.assessmentId, name: 'Dual-Rhythm path', createdBy: identity.userId, milestones: [3, 6, 12, 24].map((horizonMonths) => ({ horizonMonths, targets: responses })), now: () => new Date('2026-07-14T00:00:00.000Z') });
    const entries = interpretScenario({ current, scenario });
    expect(entries).toHaveLength(4);
    expect(entries.map(({ ruleId }) => ruleId)).toEqual([3, 6, 12, 24].map((horizon) => `scenario:${scenario.id}:horizon:${horizon}`));
    expect(entries.every(({ body }) => body.includes('not a prediction'))).toBe(true);
  });
});
