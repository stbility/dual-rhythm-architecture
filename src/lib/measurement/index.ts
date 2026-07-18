import type {
  CanonicalVariable,
  MeasurementResult,
  NormalizedIndicatorResponses,
  RawIndicatorResponses,
  RawLikertValue,
} from '@/types';
import { CONTRACT_VERSIONS, INDICATORS, INDICATOR_IDS } from '@/types';

export class MeasurementValidationError extends Error {
  constructor(public readonly errors: string[]) {
    super(`Measurement Validation Error: ${errors.join(' ')}`);
    this.name = 'MeasurementValidationError';
  }
}

export function normalizeIndicator(raw: RawLikertValue, direction: 'stability_positive' | 'risk_negative' | 'acceleration_intensity'): number {
  return direction === 'risk_negative' ? (5 - raw) * 25 : (raw - 1) * 25;
}

export function validateResponses(input: unknown): asserts input is RawIndicatorResponses {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new MeasurementValidationError(['Responses must be an object.']);
  }
  const responses = input as Record<string, unknown>;
  const errors: string[] = [];
  for (const id of INDICATOR_IDS) {
    const value = responses[id];
    if (!Number.isInteger(value) || Number(value) < 1 || Number(value) > 5) errors.push(`${id} must be an integer from 1 to 5.`);
  }
  const extras = Object.keys(responses).filter((id) => !INDICATOR_IDS.includes(id as never));
  if (extras.length) errors.push(`Unsupported indicators: ${extras.sort().join(', ')}.`);
  if (errors.length) throw new MeasurementValidationError(errors);
}

export function measure(input: unknown): MeasurementResult {
  validateResponses(input);
  const normalized = {} as NormalizedIndicatorResponses;
  const totals: Record<CanonicalVariable, number> = { er: 0, pr: 0, ri: 0, a: 0 };
  for (const indicator of INDICATORS) {
    const value = normalizeIndicator(input[indicator.id], indicator.direction);
    normalized[indicator.id] = value;
    totals[indicator.dimension] += value * indicator.weight;
  }
  return {
    raw: { ...input },
    normalized,
    variables: totals,
    measurementVersion: CONTRACT_VERSIONS.measurement,
  };
}
