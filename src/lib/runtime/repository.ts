import type { NTEntry, ReportSnapshot, RSCScenario, RuntimeOutput } from '@/types';

export interface RuntimeIdentity {
  userId: string;
  organizationId: string;
}

export interface RuntimeRepository {
  readonly persistsNarrativeAtomically?: boolean;
  listHistory(identity: RuntimeIdentity): Promise<RuntimeOutput[]>;
  persist(identity: RuntimeIdentity, output: RuntimeOutput): Promise<void>;
  findAssessment(identity: RuntimeIdentity, assessmentId: string): Promise<RuntimeOutput | null>;
  listScenarios(identity: RuntimeIdentity): Promise<RSCScenario[]>;
  appendScenario(identity: RuntimeIdentity, scenario: RSCScenario, narrative?: NTEntry[]): Promise<void>;
  listNarrative(identity: RuntimeIdentity, assessmentId?: string): Promise<NTEntry[]>;
  appendNarrative(identity: RuntimeIdentity, entries: NTEntry[]): Promise<void>;
  saveReport(identity: RuntimeIdentity, report: ReportSnapshot): Promise<void>;
  findReport(identity: RuntimeIdentity, reportId: string): Promise<ReportSnapshot | null>;
  storeReportPdf?(identity: RuntimeIdentity, report: ReportSnapshot, pdf: Uint8Array): Promise<string>;
}

export class InMemoryRuntimeRepository implements RuntimeRepository {
  readonly persistsNarrativeAtomically = false;
  private readonly records = new Map<string, RuntimeOutput[]>();
  private readonly scenarios = new Map<string, RSCScenario[]>();
  private readonly narrative = new Map<string, NTEntry[]>();
  private readonly reports = new Map<string, ReportSnapshot[]>();

  async listHistory(identity: RuntimeIdentity): Promise<RuntimeOutput[]> {
    return structuredClone(this.records.get(identity.organizationId) ?? []);
  }

  async persist(identity: RuntimeIdentity, output: RuntimeOutput): Promise<void> {
    const current = this.records.get(identity.organizationId) ?? [];
    this.records.set(identity.organizationId, [...current, structuredClone(output)]);
  }

  async findAssessment(identity: RuntimeIdentity, assessmentId: string): Promise<RuntimeOutput | null> {
    const found = (this.records.get(identity.organizationId) ?? []).find((item) => item.assessmentId === assessmentId);
    return found ? structuredClone(found) : null;
  }

  async listScenarios(identity: RuntimeIdentity): Promise<RSCScenario[]> {
    return structuredClone(this.scenarios.get(identity.organizationId) ?? []);
  }

  async appendScenario(identity: RuntimeIdentity, scenario: RSCScenario, narrative: NTEntry[] = []): Promise<void> {
    const current = this.scenarios.get(identity.organizationId) ?? [];
    this.scenarios.set(identity.organizationId, [...current, structuredClone(scenario)]);
    if (narrative.length) {
      const currentNarrative = this.narrative.get(identity.organizationId) ?? [];
      this.narrative.set(identity.organizationId, [...currentNarrative, ...structuredClone(narrative)]);
    }
  }

  async listNarrative(identity: RuntimeIdentity, assessmentId?: string): Promise<NTEntry[]> {
    const entries = this.narrative.get(identity.organizationId) ?? [];
    return structuredClone(assessmentId ? entries.filter((entry) => entry.assessmentId === assessmentId) : entries);
  }

  async appendNarrative(identity: RuntimeIdentity, entries: NTEntry[]): Promise<void> {
    const current = this.narrative.get(identity.organizationId) ?? [];
    this.narrative.set(identity.organizationId, [...current, ...structuredClone(entries)]);
  }

  async saveReport(identity: RuntimeIdentity, report: ReportSnapshot): Promise<void> {
    const current = this.reports.get(identity.organizationId) ?? [];
    this.reports.set(identity.organizationId, [...current, structuredClone(report)]);
  }

  async findReport(identity: RuntimeIdentity, reportId: string): Promise<ReportSnapshot | null> {
    const found = (this.reports.get(identity.organizationId) ?? []).find((item) => item.id === reportId);
    return found ? structuredClone(found) : null;
  }

  clear(): void {
    this.records.clear();
    this.scenarios.clear();
    this.narrative.clear();
    this.reports.clear();
  }
}

const runtimeGlobal = globalThis as typeof globalThis & {
  __draLocalRuntimeRepository?: InMemoryRuntimeRepository;
};

export const runtimeRepository = runtimeGlobal.__draLocalRuntimeRepository
  ?? new InMemoryRuntimeRepository();

if (process.env.NODE_ENV !== 'production') {
  runtimeGlobal.__draLocalRuntimeRepository = runtimeRepository;
}
