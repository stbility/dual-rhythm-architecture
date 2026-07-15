import type { CanvasMappingOutput } from './canvas';
import type { MeasurementResult } from './measurement';
import type { NTEntry } from './nt';
import type { RSCScenario } from './rsc';
import type { TheOSSIndexOutput, TrendResult } from './theossindex';
import type { VersionEnvelope } from './versions';
export type RuntimeStatus = 'idle' | 'collecting' | 'validating' | 'calculating' | 'rendering' | 'generating' | 'completed' | 'validation_error' | 'engine_error' | 'persistence_queued';
export interface RuntimeOutput {
  assessmentId: string;
  status: RuntimeStatus;
  measurement: MeasurementResult;
  canvas: CanvasMappingOutput;
  index: TheOSSIndexOutput;
  trend: TrendResult | null;
  strategy: RSCScenario | null;
  narrative: NTEntry[];
  versions: VersionEnvelope;
  createdAt: string;
}
