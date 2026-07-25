import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const migrationDirectory = resolve(process.cwd(), 'supabase/migrations');
const expectedMigrationFiles = [
  '20260715090136_production_mvp_schema.sql',
  '20260715090237_auth_runtime_persistence.sql',
  '20260715090624_database_advisor_fixes.sql',
  '20260715140805_atomic_rsc_scenario_persistence.sql',
  '20260715142053_align_ri_recovery_cycle_canonical.sql',
  '20260715143034_atomic_rsc_narrative_persistence.sql',
  '20260716182959_audit_operation_completeness.sql',
  '20260716183304_fix_scenario_narrative_ambiguity.sql',
  '20260718140652_enterprise_entitlement_runtime_access.sql',
  '20260725021824_entitlement_grant_idempotency.sql',
  '20260725041152_product_tier_consultant_certification.sql',
  '20260725043906_consultant_monthly_allowance.sql',
] as const;

const sql = readFileSync(
  resolve(migrationDirectory, expectedMigrationFiles[0]),
  'utf8',
);
const authSql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[1]), 'utf8');
const scenarioSql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[3]), 'utf8');
const canonicalAlignmentSql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[4]), 'utf8');
const scenarioNarrativeSql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[5]), 'utf8');
const auditCompletenessSql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[6]), 'utf8');
const scenarioNarrativeFixSql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[7]), 'utf8');
const enterpriseEntitlementSql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[8]), 'utf8');

describe('production schema migration', () => {
  it('matches the official production migration history without empty files', () => {
    expect(readdirSync(migrationDirectory).filter((file) => file.endsWith('.sql')).sort()).toEqual(expectedMigrationFiles);
    for (const file of expectedMigrationFiles) {
      expect(readFileSync(resolve(migrationDirectory, file), 'utf8').trim().length).toBeGreaterThan(0);
    }
  });

  it.each([
    'theossindex_assessments', 'theossindex_scores', 'theossindex_history', 'theossindex_reports',
    'theossindex_benchmarks', 'theossindex_certifications', 'theossindex_audit',
    'canvas_modules', 'canvas_indicators', 'canvas_responses',
    'rsc_scenarios', 'rsc_milestones', 'rsc_targets', 'nt_entries',
    'org_memberships', 'org_entitlements', 'org_stripe_events',
  ])('creates %s', (table) => {
    expect(sql).toContain(`create table public.${table}`);
  });

  it('enables RLS and avoids per-row auth function calls', () => {
    expect(sql).toContain('enable row level security');
    expect(sql).not.toMatch(/(?<!select )auth\.uid\(\)/);
  });

  it('blocks mutation of append-only canonical records', () => {
    for (const trigger of ['scores_immutable', 'history_immutable', 'reports_immutable', 'audit_immutable', 'narrative_immutable']) {
      expect(sql).toContain(`create trigger ${trigger}`);
    }
  });

  it('seeds nine modules and all 20 indicator IDs', async () => {
    const { CANVAS_MODULE_IDS, INDICATOR_IDS } = await import('@/types');
    for (const id of [...CANVAS_MODULE_IDS, ...INDICATOR_IDS]) expect(sql).toContain(`'${id}'`);
  });

  it('keeps report storage private and client writes unavailable', () => {
    expect(sql).toContain("values ('theossindex-reports', 'theossindex-reports', false");
    expect(sql).toContain('create policy report_objects_select');
    expect(sql).not.toContain('report_objects_insert');
  });

  it('provisions a personal organization and one free assessment after sign-up', () => {
    expect(authSql).toContain('create trigger on_auth_user_created');
    expect(authSql).toContain("values (organization_id, 'free', 'active', 1, new.id)");
  });

  it('persists and consumes an assessment entitlement in one database function', () => {
    expect(authSql).toContain('create function public.persist_runtime_snapshot');
    expect(authSql).toContain('for update');
    expect(authSql).toContain('DRA_ENTITLEMENT_EXHAUSTED');
    expect(authSql).toContain('set assessments_remaining = assessments_remaining - 1');
    expect(authSql).toContain('grant execute on function public.persist_runtime_snapshot');
  });

  it('persists a complete scenario and its audit record in one database transaction', () => {
    expect(scenarioSql).toContain('create function public.persist_rsc_scenario');
    expect(scenarioSql).toContain("jsonb_array_length(p_scenario -> 'milestones') <> 4");
    expect(scenarioSql).toContain('target_count <> 20');
    expect(scenarioSql).toContain('insert into public.rsc_milestones');
    expect(scenarioSql).toContain('insert into public.rsc_targets');
    expect(scenarioSql).toContain("set status = 'completed'");
    expect(scenarioSql).toContain("'scenario.completed'");
    expect(scenarioSql).toContain('revoke all on function public.persist_rsc_scenario');
    expect(scenarioSql).toContain('grant execute on function public.persist_rsc_scenario');
  });

  it('aligns the RI recovery cycle seed with the immutable canonical definition before history exists', () => {
    expect(canonicalAlignmentSql).toContain('DRA_CANONICAL_ALIGNMENT_REQUIRES_EMPTY_HISTORY');
    expect(canonicalAlignmentSql).toContain("label = 'Recovery cycle duration'");
    expect(canonicalAlignmentSql).toContain("direction = 'risk_negative'");
    expect(canonicalAlignmentSql).toContain("where id = 'ri_recovery_cycle'");
  });

  it('persists the four scenario Narrative milestones in the same outer transaction', () => {
    expect(scenarioNarrativeSql).toContain('create function public.persist_rsc_scenario_with_narrative');
    expect(scenarioNarrativeSql).toContain('jsonb_array_length(p_narrative) <> 4');
    expect(scenarioNarrativeSql).toContain('scenario_id := public.persist_rsc_scenario');
    expect(scenarioNarrativeSql).toContain('insert into public.nt_entries');
    expect(scenarioNarrativeSql).toContain('DRA_SCENARIO_NARRATIVE_PERSISTENCE_FAILED');
    expect(scenarioNarrativeSql).toContain('revoke execute on function public.persist_rsc_scenario');
  });

  it('provides atomic audited persistence for identity, standalone Narrative, reports, and Scenario Narrative', () => {
    expect(auditCompletenessSql).toContain("'identity.provisioned'");
    expect(auditCompletenessSql).toContain('create function public.append_nt_entries');
    expect(auditCompletenessSql).toContain("'narrative.appended'");
    expect(auditCompletenessSql).toContain('create function public.persist_report_snapshot');
    expect(auditCompletenessSql).toContain("'report.persisted'");
    expect(auditCompletenessSql).toContain('create or replace function public.persist_rsc_scenario_with_narrative');
    expect(auditCompletenessSql).toContain("'scenario_narrative.completed'");
    expect(auditCompletenessSql).toContain('revoke all on function public.append_nt_entries');
    expect(auditCompletenessSql).toContain('revoke all on function public.persist_report_snapshot');
  });

  it('keeps the Scenario Narrative assessment variable unambiguous in PostgreSQL', () => {
    expect(scenarioNarrativeFixSql).toContain('v_assessment_id uuid');
    expect(scenarioNarrativeFixSql).toContain('entry.assessment_id = v_assessment_id');
    expect(scenarioNarrativeFixSql).not.toMatch(/entry\.assessment_id = assessment_id\b/);
  });

  it('allows an active Enterprise agreement to persist Runtime snapshots with highest entitlement priority', () => {
    expect(enterpriseEntitlementSql).toContain("tier in ('free', 'professional', 'team', 'enterprise')");
    expect(enterpriseEntitlementSql).toContain("case tier when 'enterprise' then 1 when 'team' then 2 when 'professional' then 3 else 4 end");
    expect(enterpriseEntitlementSql).toContain('create or replace function public.persist_runtime_snapshot');
  });

  it('keys entitlement grants by a unique source reference for idempotent fulfillment', () => {
    const grantIdempotencySql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[9]), 'utf8');
    expect(grantIdempotencySql).toContain('add column if not exists source_reference text');
    expect(grantIdempotencySql).toContain('create unique index if not exists org_entitlements_source_reference_unique');
    expect(grantIdempotencySql).toContain('where source_reference is not null');
  });

  it('extends the tier enum and Runtime persistence to Consultant and Certification', () => {
    const tierExtensionSql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[10]), 'utf8');
    expect(tierExtensionSql).toContain("add value if not exists 'consultant'");
    expect(tierExtensionSql).toContain("add value if not exists 'certification'");
    expect(tierExtensionSql).toContain("'free', 'professional', 'team', 'enterprise', 'consultant', 'certification'");
    expect(tierExtensionSql).toContain('create or replace function public.persist_runtime_snapshot');
  });

  it('tracks monthly allowance renewal for metered subscription tiers', () => {
    const allowanceSql = readFileSync(resolve(migrationDirectory, expectedMigrationFiles[11]), 'utf8');
    expect(allowanceSql).toContain('add column if not exists allowance_reset_at timestamptz');
    expect(allowanceSql).toContain('org_entitlements');
  });
});
