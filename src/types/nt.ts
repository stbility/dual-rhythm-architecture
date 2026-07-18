export type NTEntryCategory = 'strategy' | 'execution' | 'governance';
export interface NTEntry { id: string; assessmentId: string; category: NTEntryCategory; title: string; body: string; ruleId: string; templateVersion: string; createdAt: string; createdBy: string }
