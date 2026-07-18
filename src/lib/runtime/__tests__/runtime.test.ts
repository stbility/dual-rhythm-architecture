import { describe, expect, it } from 'vitest';
import { INDICATOR_IDS, type RawIndicatorResponses } from '@/types';
import { executeCanvasRuntime, InMemoryRuntimeRepository } from '..';

const identity = { userId: '00000000-0000-4000-8000-000000000001', organizationId: '00000000-0000-4000-8000-000000000002' };
const responses = (value: 1 | 2 | 3 | 4 | 5) => Object.fromEntries(INDICATOR_IDS.map((id) => [id, value])) as RawIndicatorResponses;

describe('synchronized runtime', () => {
  it('creates one coherent output and persists it', async () => {
    const repository = new InMemoryRuntimeRepository();
    const output = await executeCanvasRuntime(responses(3), {
      identity,
      repository,
      assessmentId: '00000000-0000-4000-8000-000000000003',
      now: () => new Date('2026-07-14T00:00:00.000Z'),
    });
    expect(output.status).toBe('completed');
    expect(output.canvas.modules).toHaveLength(9);
    expect(output.index.theossindex).toBe(Math.round(output.index.theossindexAudit));
    expect((await repository.listHistory(identity))).toEqual([output]);
  });

  it('uses the prior persisted assessment for trend governance', async () => {
    const repository = new InMemoryRuntimeRepository();
    await executeCanvasRuntime(responses(2), { identity, repository });
    const declining = responses(2);
    declining.er_cross_functional_synchronization = 1;
    declining.er_strategy_execution_alignment = 1;
    declining.pr_resource_elasticity = 1;
    const output = await executeCanvasRuntime(declining, { identity, repository });
    expect(output.trend).not.toBeNull();
  });
});
