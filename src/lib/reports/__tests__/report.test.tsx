import { describe, expect, it } from 'vitest';
import { mkdir, writeFile } from 'node:fs/promises';
import { INDICATORS, type RawIndicatorResponses, type RawLikertValue } from '@/types';
import { interpretScenario } from '@/lib/agent/interpretation';
import { executeCanvasRuntime, InMemoryRuntimeRepository } from '@/lib/runtime';
import { createScenario } from '@/lib/strategy';
import { pendingReport, renderExecutiveReport } from '..';

describe('Executive PDF report', () => {
  it('renders a PDF from the exact Runtime snapshot', async () => {
    const identity = { userId: crypto.randomUUID(), organizationId: crypto.randomUUID() };
    const responses = Object.fromEntries(INDICATORS.map(({ id }) => [id, 3])) as RawIndicatorResponses;
    const output = await executeCanvasRuntime(responses, { identity, repository: new InMemoryRuntimeRepository(), assessmentId: '00000000-0000-4000-8000-000000000033', now: () => new Date('2026-07-14T00:00:00.000Z') });
    const targetForLevel = (level: RawLikertValue): RawIndicatorResponses => Object.fromEntries(INDICATORS.map((indicator) => {
      if (indicator.dimension === 'a') return [indicator.id, Math.max(1, 6 - level) as RawLikertValue];
      return [indicator.id, indicator.direction === 'risk_negative' ? Math.max(1, 6 - level) : level];
    })) as RawIndicatorResponses;
    const scenario = createScenario({
      assessmentId: output.assessmentId,
      name: 'Auditable Dual-Rhythm pathway',
      createdBy: identity.userId,
      milestones: ([3, 6, 12, 24] as const).map((horizonMonths, index) => ({ horizonMonths, targets: targetForLevel(([3, 4, 4, 5] as RawLikertValue[])[index]) })),
      now: () => new Date('2026-07-14T00:00:00.000Z'),
    });
    output.strategy = scenario;
    output.narrative = [...output.narrative, ...interpretScenario({ current: output, scenario })];
    const pdf = await renderExecutiveReport(output);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pdf.byteLength).toBeGreaterThan(15_000);
    expect(pdf.toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(5);
    expect(output.index.theossindex).toBe(Math.round(output.index.theossindexAudit));
    expect(output.strategy.milestones.map(({ horizonMonths }) => horizonMonths)).toEqual([3, 6, 12, 24]);
    expect(output.narrative.filter(({ ruleId }) => ruleId.startsWith(`scenario:${scenario.id}`))).toHaveLength(4);
    if (process.env.WRITE_PDF_PREVIEW === 'true') {
      await mkdir('tmp/pdfs', { recursive: true });
      await writeFile('tmp/pdfs/theossindex-executive-report.pdf', pdf);
      await writeFile('tmp/pdfs/theossindex-runtime-snapshot.json', JSON.stringify(output, null, 2));
    }
  }, 15_000);

  it('keeps one five-layer snapshot while selecting product-specific report delivery', async () => {
    const identity = { userId: crypto.randomUUID(), organizationId: crypto.randomUUID() };
    const responses = Object.fromEntries(INDICATORS.map(({ id }) => [id, 3])) as RawIndicatorResponses;
    const output = await executeCanvasRuntime(responses, {
      identity,
      repository: new InMemoryRuntimeRepository(),
      assessmentId: '00000000-0000-4000-8000-000000000299',
      now: () => new Date('2026-07-14T00:00:00.000Z'),
    });

    const ceoSnapshot = structuredClone(output);
    ceoSnapshot.strategy = null;
    const ceoPdf = await renderExecutiveReport(ceoSnapshot, 'ceo-diagnostic');
    const enterprisePdf = await renderExecutiveReport(output, 'enterprise-board');

    expect(ceoPdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(enterprisePdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pendingReport(output, 'ceo-diagnostic').templateVersion).toBe('ceo-diagnostic-1.0.0');
    expect(pendingReport(output, 'quarterly-track').templateVersion).toBe('quarterly-track-1.0.0');
    expect(pendingReport(output, 'enterprise-board').templateVersion).toBe('enterprise-board-1.0.0');
    expect(output.index.theossindex).toBe(33);
  }, 15_000);
});
