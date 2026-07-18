export const CONTRACT_VERSIONS = {
  canonical: '1.0.0',
  measurement: '1.0.0',
  canvas: '1.0.0',
  formula: '1.0.0',
  engine: '1.0.0',
  runtime: '1.0.0',
  strategy: '1.0.0',
  narrative: '1.0.0',
  template: '1.0.0',
  data: '1.0.0',
} as const;

export interface VersionEnvelope {
  canonicalVersion: string;
  measurementVersion: string;
  formulaVersion: string;
  engineVersion: string;
  runtimeVersion: string;
  templateVersion: string;
  dataVersion: string;
}
