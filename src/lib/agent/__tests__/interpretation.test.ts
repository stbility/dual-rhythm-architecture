import { describe, expect, it } from 'vitest';
import { CANVAS_MODULE_IDS, INDICATOR_IDS, type RawIndicatorResponses } from '@/types';
import { executeCanvasRuntime, InMemoryRuntimeRepository } from '@/lib/runtime';
import { createScenario } from '@/lib/strategy';
import { ACTION_INSTRUCTION_TEMPLATES, ACTION_INSTRUCTION_TEMPLATE_VERSION, interpretScenario } from '../interpretation';

const identity = { userId: crypto.randomUUID(), organizationId: crypto.randomUUID() };
const responses = Object.fromEntries(INDICATOR_IDS.map((id) => [id, 3])) as RawIndicatorResponses;

describe('rule-based interpretation agent', () => {
  it('creates versioned strategy and execution entries without an external model', async () => {
    const repository = new InMemoryRuntimeRepository();
    const output = await executeCanvasRuntime(responses, { identity, repository, now: () => new Date('2026-07-14T00:00:00.000Z') });
    expect(output.narrative.map((entry) => entry.category)).toEqual(expect.arrayContaining(['strategy', 'execution']));
    expect(output.narrative.every((entry) => entry.templateVersion === '1.0.0')).toBe(true);
    const action = output.narrative.find(({ ruleId }) => ruleId.startsWith('action-instruction:'));
    expect(action).toMatchObject({ title: 'Controlled action instruction', templateVersion: ACTION_INSTRUCTION_TEMPLATE_VERSION });
    expect(action?.body).toContain('not a prediction or an independent certification result');
    expect(await repository.listNarrative(identity, output.assessmentId)).toEqual(output.narrative);
  });

  it('covers all formal Canvas modules with deterministic action templates', async () => {
    expect(Object.keys(ACTION_INSTRUCTION_TEMPLATES).toSorted()).toEqual([...CANVAS_MODULE_IDS].toSorted());
    expect(JSON.stringify(ACTION_INSTRUCTION_TEMPLATES)).not.toMatch(/canvas score|stability capacity|\bSC\b/i);

    const run = async () => executeCanvasRuntime(responses, {
      identity,
      repository: new InMemoryRuntimeRepository(),
      assessmentId: '00000000-0000-4000-8000-000000000001',
      now: () => new Date('2026-07-14T00:00:00.000Z'),
    });
    const [first, second] = await Promise.all([run(), run()]);
    const selectAction = (entries: typeof first.narrative) => entries.find(({ ruleId }) => ruleId.startsWith('action-instruction:'));
    expect(selectAction(first.narrative)?.ruleId).toBe(selectAction(second.narrative)?.ruleId);
    expect(selectAction(first.narrative)?.body).toBe(selectAction(second.narrative)?.body);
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
