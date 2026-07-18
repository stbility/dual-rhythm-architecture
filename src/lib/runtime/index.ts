import { mapCanvas } from '@/lib/canvas';
import { interpretSnapshot } from '@/lib/agent/interpretation';
import { measure } from '@/lib/measurement';
import { analyzeTrend, calculate, detectNonlinearRiskCondition, trendToAlerts } from '@/lib/theossindex';
import type { CanonicalVariables, QuarterlyObservation, RawIndicatorResponses, RuntimeOutput } from '@/types';
import { CONTRACT_VERSIONS } from '@/types';
import type { RuntimeIdentity, RuntimeRepository } from './repository';

export interface RuntimeOptions {
  identity: RuntimeIdentity;
  repository: RuntimeRepository;
  assessmentId?: string;
  now?: () => Date;
}

function versions() {
  return {
    canonicalVersion: CONTRACT_VERSIONS.canonical,
    measurementVersion: CONTRACT_VERSIONS.measurement,
    formulaVersion: CONTRACT_VERSIONS.formula,
    engineVersion: CONTRACT_VERSIONS.engine,
    runtimeVersion: CONTRACT_VERSIONS.runtime,
    templateVersion: CONTRACT_VERSIONS.template,
    dataVersion: CONTRACT_VERSIONS.data,
  };
}

export async function executeCanvasRuntime(responses: RawIndicatorResponses, options: RuntimeOptions): Promise<RuntimeOutput> {
  const measurement = measure(responses);
  const now = options.now ?? (() => new Date());
  const history = await options.repository.listHistory(options.identity);
  const index = calculate(measurement.variables, { now });
  const previous = history.at(-1)?.index;
  const trend = previous ? analyzeTrend(index.theossindex, previous.theossindex, `${previous.timestamp} → ${index.timestamp}`) : null;
  const quarterly: QuarterlyObservation[] = [...history.slice(-2).map((item) => ({ quarter: item.createdAt, ri: item.index.ri, a: item.index.a })), { quarter: index.timestamp, ri: index.ri, a: index.a }];
  index.alerts = [...index.alerts, ...(trend ? trendToAlerts(trend) : []), ...detectNonlinearRiskCondition(quarterly)]
    .sort((left, right) => Number(right.level === 'red') - Number(left.level === 'red'));

  const assessmentId = options.assessmentId ?? crypto.randomUUID();
  const canvas = mapCanvas();
  const createdAt = now().toISOString();
  const narrative = interpretSnapshot({ assessmentId, createdBy: options.identity.userId, createdAt, measurement, canvas, index });
  const output: RuntimeOutput = {
    assessmentId,
    status: 'completed',
    measurement,
    canvas,
    index,
    trend,
    strategy: null,
    narrative,
    versions: versions(),
    createdAt,
  };
  await options.repository.persist(options.identity, output);
  if (!options.repository.persistsNarrativeAtomically) await options.repository.appendNarrative(options.identity, narrative);
  return output;
}

export function executeTheOSSIndexRuntime(variables: CanonicalVariables, now: () => Date = () => new Date()) {
  return calculate(variables, { now });
}

export * from './repository';
