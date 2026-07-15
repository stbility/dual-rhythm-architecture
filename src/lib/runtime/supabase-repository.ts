import { createAdminClient } from '@/lib/supabase/admin';
import type { NTEntry, ReportSnapshot, RSCScenario, RuntimeOutput } from '@/types';
import type { RuntimeIdentity, RuntimeRepository } from './repository';

function fail(error: { message: string } | null, context: string): void {
  if (error) throw new Error(`${context}: ${error.message}`);
}

export class SupabaseRuntimeRepository implements RuntimeRepository {
  readonly persistsNarrativeAtomically = true;
  async listHistory(identity: RuntimeIdentity): Promise<RuntimeOutput[]> {
    const { data, error } = await createAdminClient().from('theossindex_history').select('snapshot').eq('organization_id', identity.organizationId).order('created_at', { ascending: true });
    fail(error, 'History query failed');
    return (data ?? []).map((row) => row.snapshot as RuntimeOutput);
  }

  async persist(identity: RuntimeIdentity, output: RuntimeOutput): Promise<void> {
    const { error } = await createAdminClient().rpc('persist_runtime_snapshot', { p_user_id: identity.userId, p_organization_id: identity.organizationId, p_snapshot: output });
    fail(error, 'Runtime transaction failed');
  }

  async findAssessment(identity: RuntimeIdentity, assessmentId: string): Promise<RuntimeOutput | null> {
    const { data, error } = await createAdminClient().from('theossindex_history').select('snapshot').eq('organization_id', identity.organizationId).eq('assessment_id', assessmentId).maybeSingle();
    fail(error, 'Assessment query failed');
    return data ? data.snapshot as RuntimeOutput : null;
  }

  async listScenarios(identity: RuntimeIdentity): Promise<RSCScenario[]> {
    const { data, error } = await createAdminClient().from('rsc_scenarios').select('id,assessment_id,name,status,strategy_version,created_at,created_by,rsc_milestones(horizon_months,runtime_snapshot,rsc_targets(indicator_id,raw_target))').eq('organization_id', identity.organizationId).order('created_at', { ascending: true });
    fail(error, 'Scenario query failed');
    return (data ?? []).map((row) => ({
      id: row.id,
      assessmentId: row.assessment_id,
      name: row.name,
      status: row.status === 'completed' ? 'active' : row.status as RSCScenario['status'],
      explicitlyScenario: true,
      milestones: row.rsc_milestones.toSorted((a, b) => a.horizon_months - b.horizon_months).map((milestone) => ({
        horizonMonths: milestone.horizon_months as 3 | 6 | 12 | 24,
        targets: Object.fromEntries(milestone.rsc_targets.map((target) => [target.indicator_id, target.raw_target])) as RSCScenario['milestones'][number]['targets'],
        output: milestone.runtime_snapshot as RSCScenario['milestones'][number]['output'],
      })),
      version: row.strategy_version as '1.0.0',
      createdAt: row.created_at,
      createdBy: row.created_by,
    }));
  }

  async appendScenario(identity: RuntimeIdentity, scenario: RSCScenario, narrative: NTEntry[] = []): Promise<void> {
    const { error } = await createAdminClient().rpc('persist_rsc_scenario_with_narrative', {
      p_user_id: identity.userId,
      p_organization_id: identity.organizationId,
      p_scenario: scenario,
      p_narrative: narrative,
    });
    fail(error, 'Scenario transaction failed');
  }

  async listNarrative(identity: RuntimeIdentity, assessmentId?: string): Promise<NTEntry[]> {
    let query = createAdminClient().from('nt_entries').select('id,assessment_id,category,title,body,rule_id,template_version,created_at,created_by').eq('organization_id', identity.organizationId).order('created_at', { ascending: true });
    if (assessmentId) query = query.eq('assessment_id', assessmentId);
    const { data, error } = await query;
    fail(error, 'Narrative query failed');
    return (data ?? []).map((row) => ({ id: row.id, assessmentId: row.assessment_id, category: row.category, title: row.title, body: row.body, ruleId: row.rule_id, templateVersion: row.template_version, createdAt: row.created_at, createdBy: row.created_by }));
  }

  async appendNarrative(identity: RuntimeIdentity, entries: NTEntry[]): Promise<void> {
    if (!entries.length) return;
    const rows = entries.map((entry) => ({ id: entry.id, organization_id: identity.organizationId, assessment_id: entry.assessmentId, category: entry.category, title: entry.title, body: entry.body, rule_id: entry.ruleId, template_version: entry.templateVersion, created_by: entry.createdBy, created_at: entry.createdAt }));
    const { error } = await createAdminClient().from('nt_entries').insert(rows);
    fail(error, 'Narrative insert failed');
  }

  async saveReport(identity: RuntimeIdentity, report: ReportSnapshot): Promise<void> {
    const runtime = report.runtime;
    const { error } = await createAdminClient().from('theossindex_reports').insert({ id: report.id, assessment_id: report.assessmentId, organization_id: identity.organizationId, report_status: report.status, runtime_snapshot: runtime, storage_path: report.storagePath, generation_error: report.error, template_version: report.templateVersion, formula_version: runtime.versions.formulaVersion, engine_version: runtime.versions.engineVersion, runtime_version: runtime.versions.runtimeVersion, status: report.status === 'ready' ? 'completed' : report.status === 'failed' ? 'failed' : 'submitted', created_by: identity.userId });
    fail(error, 'Report snapshot insert failed');
  }

  async findReport(identity: RuntimeIdentity, reportId: string): Promise<ReportSnapshot | null> {
    const { data, error } = await createAdminClient().from('theossindex_reports').select('id,assessment_id,report_status,runtime_snapshot,template_version,storage_path,generation_error,created_at').eq('organization_id', identity.organizationId).eq('id', reportId).maybeSingle();
    fail(error, 'Report query failed');
    return data ? { id: data.id, assessmentId: data.assessment_id, status: data.report_status, runtime: data.runtime_snapshot as RuntimeOutput, templateVersion: data.template_version, storagePath: data.storage_path, generatedAt: data.report_status === 'ready' ? data.created_at : null, error: data.generation_error } : null;
  }

  async storeReportPdf(identity: RuntimeIdentity, report: ReportSnapshot, pdf: Uint8Array): Promise<string> {
    const path = `${identity.organizationId}/${report.assessmentId}/${report.id}.pdf`;
    const { error } = await createAdminClient().storage.from('theossindex-reports').upload(path, pdf, { contentType: 'application/pdf', upsert: false });
    fail(error, 'Private report upload failed');
    return path;
  }
}
