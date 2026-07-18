import React from 'react';
import { renderToBuffer } from '@react-pdf/renderer';
import type { ReportSnapshot, RuntimeOutput } from '@/types';
import { ExecutiveReport } from './ExecutiveReport';

interface LayoutNode { value?: string; children?: LayoutNode[] }
interface InternalRenderProps { _INTERNAL__LAYOUT__DATA_?: LayoutNode }

const REQUIRED_REPORT_TEXT = [
  'The Stability Triad Model',
  'Dual-Rhythm Architecture',
  'Canvas',
  'The OSS Index',
  'Rhythm Strategy Curve',
  'Narrative Thread',
  'Traditional baseline',
  'Dual-Rhythm scenario',
] as const;

function collectText(node: LayoutNode | undefined): string {
  if (!node) return '';
  return [node.value ?? '', ...(node.children ?? []).map(collectText)].join(' ');
}

export function validateRenderedReport(input: { buffer: Buffer; layout: LayoutNode | undefined; assessmentId: string }): { pageCount: number; text: string } {
  if (input.buffer.subarray(0, 5).toString() !== '%PDF-') throw new Error('PDF validation failed: invalid file header.');
  if (!input.buffer.toString('latin1').includes('%%EOF')) throw new Error('PDF validation failed: missing end-of-file marker.');
  const pageCount = input.layout?.children?.length ?? 0;
  if (pageCount < 5) throw new Error(`PDF validation failed: expected at least 5 pages, received ${pageCount}.`);
  const text = collectText(input.layout).replace(/\s+/g, ' ').trim();
  const missing = [...REQUIRED_REPORT_TEXT, input.assessmentId].filter((required) => !text.includes(required));
  if (missing.length) throw new Error(`PDF validation failed: missing rendered text: ${missing.join(', ')}.`);
  return { pageCount, text };
}

export async function renderExecutiveReport(runtime: RuntimeOutput): Promise<Buffer> {
  let layout: LayoutNode | undefined;
  const buffer = await renderToBuffer(<ExecutiveReport runtime={runtime} onRender={(props) => { layout = (props as InternalRenderProps)._INTERNAL__LAYOUT__DATA_; }} />);
  validateRenderedReport({ buffer, layout, assessmentId: runtime.assessmentId });
  return buffer;
}

export function pendingReport(runtime: RuntimeOutput): ReportSnapshot {
  return {
    id: crypto.randomUUID(),
    assessmentId: runtime.assessmentId,
    status: 'pending',
    runtime: structuredClone(runtime),
    templateVersion: runtime.versions.templateVersion,
    storagePath: null,
    generatedAt: null,
    error: null,
  };
}
