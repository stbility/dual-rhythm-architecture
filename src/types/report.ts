import type { RuntimeOutput } from './runtime';
export type ReportStatus = 'pending' | 'generating' | 'ready' | 'failed';
export interface ReportSnapshot { id: string; assessmentId: string; status: ReportStatus; runtime: RuntimeOutput; templateVersion: string; storagePath: string | null; generatedAt: string | null; error: string | null }
