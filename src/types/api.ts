import type { CanonicalVariables } from './canonical';
import type { Entitlement } from './entitlement';
import type { RawIndicatorResponses } from './measurement';
import type { NTEntry } from './nt';
import type { RSCScenario } from './rsc';
import type { RuntimeOutput } from './runtime';
import type { TheOSSIndexOutput } from './theossindex';
export interface CanvasAssessmentRequest { responses: RawIndicatorResponses; draft?: boolean }
export type CanvasAssessmentResponse = RuntimeOutput;
export type TheOSSIndexAssessmentRequest = CanonicalVariables;
export interface TheOSSIndexAssessmentResponse extends TheOSSIndexOutput {
  assessmentId: string;
  version: 'v1';
  status: 'success';
}
export interface DashboardSnapshotResponse {
  current: RuntimeOutput | null;
  history: RuntimeOutput[];
  scenarios: RSCScenario[];
  narrative: NTEntry[];
  entitlement: Entitlement;
}
export interface ApiError { status: 'error'; code: string; message: string; timestamp: string; details?: Record<string, unknown> }
