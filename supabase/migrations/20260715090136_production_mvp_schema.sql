create extension if not exists pgcrypto;
create schema if not exists private;

create type public.org_member_role as enum ('owner', 'admin', 'member');
create type public.org_member_status as enum ('active', 'invited', 'disabled');
create type public.product_tier as enum ('free', 'professional', 'team', 'enterprise');
create type public.entitlement_status as enum ('active', 'past_due', 'canceled', 'expired');
create type public.record_status as enum ('draft', 'submitted', 'completed', 'failed', 'archived');
create type public.report_status as enum ('pending', 'generating', 'ready', 'failed');
create type public.nt_entry_category as enum ('strategy', 'execution', 'governance');

create table public.theossindex_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  version text not null default '1.0.0',
  data_version text not null default '1.0.0',
  status public.record_status not null default 'completed',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.theossindex_users (
  id uuid primary key references auth.users(id) on delete cascade,
  primary_organization_id uuid not null references public.theossindex_organizations(id),
  email text not null,
  display_name text,
  version text not null default '1.0.0',
  data_version text not null default '1.0.0',
  status public.record_status not null default 'completed',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.org_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.theossindex_organizations(id),
  user_id uuid not null references public.theossindex_users(id),
  role public.org_member_role not null default 'member',
  member_status public.org_member_status not null default 'active',
  version text not null default '1.0.0',
  data_version text not null default '1.0.0',
  status public.record_status not null default 'completed',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table public.org_entitlements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.theossindex_organizations(id),
  tier public.product_tier not null,
  entitlement_status public.entitlement_status not null,
  assessments_remaining integer check (assessments_remaining is null or assessments_remaining >= 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  version text not null default '1.0.0',
  data_version text not null default '1.0.0',
  status public.record_status not null default 'completed',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.org_stripe_customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.theossindex_organizations(id),
  stripe_customer_id text not null unique,
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'completed', created_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.org_stripe_subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.theossindex_organizations(id),
  stripe_subscription_id text unique,
  stripe_price_id text not null,
  billing_status text not null,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'completed', created_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.org_stripe_events (
  id uuid primary key default gen_random_uuid(),
  stripe_event_id text not null unique,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz,
  processing_error text,
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'submitted', created_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.canvas_modules (
  id text primary key,
  label text not null,
  sort_order smallint not null unique check (sort_order between 1 and 9),
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'completed', created_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.canvas_indicators (
  id text primary key,
  label text not null,
  dimension text not null check (dimension in ('er', 'pr', 'ri', 'a')),
  direction text not null check (direction in ('stability_positive', 'risk_negative', 'acceleration_intensity')),
  weight numeric(5,4) not null check (weight > 0 and weight <= 1),
  sort_order smallint not null unique check (sort_order between 1 and 20),
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'completed', created_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.canvas_indicator_modules (
  id uuid primary key default gen_random_uuid(),
  indicator_id text not null references public.canvas_indicators(id),
  module_id text not null references public.canvas_modules(id),
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'completed', created_by uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (indicator_id, module_id)
);

create table public.canvas_assessment_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.theossindex_organizations(id),
  measurement_version text not null,
  canvas_version text not null,
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'draft', created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.canvas_responses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.canvas_assessment_sessions(id),
  organization_id uuid not null references public.theossindex_organizations(id),
  indicator_id text not null references public.canvas_indicators(id),
  raw_value smallint not null check (raw_value between 1 and 5),
  normalized_value numeric(8,4) not null check (normalized_value between 0 and 100),
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'submitted', created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (session_id, indicator_id)
);

create table public.theossindex_assessments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.theossindex_organizations(id),
  canvas_session_id uuid references public.canvas_assessment_sessions(id),
  er numeric(16,12) not null check (er between 0 and 100),
  pr numeric(16,12) not null check (pr between 0 and 100),
  ri numeric(16,12) not null check (ri between 0 and 100),
  a numeric(16,12) not null check (a between 0 and 100),
  canonical_version text not null, measurement_version text not null,
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'submitted', created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.theossindex_scores (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.theossindex_assessments(id),
  organization_id uuid not null references public.theossindex_organizations(id),
  er numeric(16,12) not null, pr numeric(16,12) not null, ri numeric(16,12) not null, a numeric(16,12) not null,
  ssc numeric(18,14) not null,
  theossindex_audit numeric(18,14) not null,
  theossindex integer not null check (theossindex between 0 and 100),
  risk_zone text not null,
  alerts jsonb not null default '[]'::jsonb,
  formula_version text not null, engine_version text not null, runtime_version text not null,
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'completed', created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.theossindex_history (
  id uuid primary key default gen_random_uuid(), score_id uuid not null references public.theossindex_scores(id),
  assessment_id uuid not null references public.theossindex_assessments(id), organization_id uuid not null references public.theossindex_organizations(id),
  snapshot jsonb not null, version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'completed', created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.theossindex_reports (
  id uuid primary key default gen_random_uuid(), assessment_id uuid not null references public.theossindex_assessments(id),
  organization_id uuid not null references public.theossindex_organizations(id), report_status public.report_status not null,
  runtime_snapshot jsonb not null, storage_path text, generation_error text, template_version text not null,
  formula_version text not null, engine_version text not null, runtime_version text not null,
  version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'submitted', created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.theossindex_benchmarks (
  id uuid primary key default gen_random_uuid(), category text not null, label text not null, snapshot jsonb not null,
  version text not null default '1.0.0', data_version text not null default '1.0.0', status public.record_status not null default 'completed',
  created_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.theossindex_certifications (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.theossindex_organizations(id),
  assessment_id uuid not null references public.theossindex_assessments(id), issue_date date, expiration_date date, certification_status text not null,
  version text not null default '1.0.0', data_version text not null default '1.0.0', status public.record_status not null default 'draft',
  created_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.theossindex_audit (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.theossindex_organizations(id),
  action text not null, target_entity text not null, target_id text, result jsonb not null,
  formula_version text, engine_version text, runtime_version text,
  version text not null default '1.0.0', data_version text not null default '1.0.0', status public.record_status not null default 'completed',
  created_by uuid not null references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.rsc_scenarios (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.theossindex_organizations(id),
  name text not null, explicitly_scenario boolean not null default true check (explicitly_scenario),
  strategy_version text not null, version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'draft', created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.rsc_milestones (
  id uuid primary key default gen_random_uuid(), scenario_id uuid not null references public.rsc_scenarios(id),
  organization_id uuid not null references public.theossindex_organizations(id), horizon_months smallint not null check (horizon_months in (3,6,12,24)),
  runtime_snapshot jsonb, version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'draft', created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (scenario_id, horizon_months)
);

create table public.rsc_targets (
  id uuid primary key default gen_random_uuid(), milestone_id uuid not null references public.rsc_milestones(id),
  organization_id uuid not null references public.theossindex_organizations(id), indicator_id text not null references public.canvas_indicators(id),
  raw_target smallint not null check (raw_target between 1 and 5), version text not null default '1.0.0', data_version text not null default '1.0.0',
  status public.record_status not null default 'submitted', created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (milestone_id, indicator_id)
);

create table public.nt_entries (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.theossindex_organizations(id),
  assessment_id uuid not null references public.theossindex_assessments(id), category public.nt_entry_category not null,
  title text not null, body text not null, rule_id text not null, template_version text not null,
  version text not null default '1.0.0', data_version text not null default '1.0.0', status public.record_status not null default 'completed',
  created_by uuid not null references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

insert into public.canvas_modules (id, label, sort_order) values
('emotional_volatility','Emotional Volatility',1),('decision_recovery_time','Decision Recovery Time',2),
('deep_work_ratio','Deep Work Ratio',3),('meeting_density','Meeting Density',4),
('cognitive_load_peaks','Cognitive Load Peaks',5),('output_cycle_length','Output Cycle Length',6),
('recovery_window_protection','Recovery Window Protection',7),('strategic_pause_frequency','Strategic Pause Frequency',8),
('ai_intervention_intensity','AI Intervention Intensity',9);

insert into public.canvas_indicators (id,label,dimension,direction,weight,sort_order) values
('er_initiative_load_density','Initiative load density','er','risk_negative',0.20,1),
('er_cross_functional_synchronization','Cross-functional synchronization rate','er','stability_positive',0.25,2),
('er_decision_cycle_compression','Decision cycle compression level','er','risk_negative',0.15,3),
('er_strategy_execution_alignment','Strategy-to-execution alignment ratio','er','stability_positive',0.25,4),
('er_initiative_abandonment','Initiative abandonment rate','er','risk_negative',0.15,5),
('pr_resource_elasticity','Resource elasticity ratio','pr','stability_positive',0.25,6),
('pr_leadership_escalation','Leadership escalation frequency','pr','risk_negative',0.20,7),
('pr_decision_bottleneck','Decision bottleneck concentration','pr','risk_negative',0.20,8),
('pr_workload_volatility','Workload volatility index','pr','risk_negative',0.20,9),
('pr_priority_fluctuation','Strategic priority fluctuation rate','pr','risk_negative',0.15,10),
('ri_burnout_risk','Burnout risk index','ri','risk_negative',0.25,11),
('ri_recovery_cycle','Recovery cycle integrity','ri','stability_positive',0.20,12),
('ri_executive_turnover_probability','Executive turnover probability','ri','risk_negative',0.15,13),
('ri_cognitive_overload','Cognitive overload signals','ri','risk_negative',0.20,14),
('ri_fatigue_accumulation','Organizational fatigue accumulation rate','ri','risk_negative',0.20,15),
('a_revenue_growth_velocity','Revenue growth velocity','a','acceleration_intensity',0.15,16),
('a_ai_integration_velocity','AI integration velocity','a','acceleration_intensity',0.25,17),
('a_initiative_expansion','Initiative expansion rate','a','acceleration_intensity',0.20,18),
('a_market_volatility_exposure','Market volatility exposure','a','acceleration_intensity',0.15,19),
('a_decision_density_growth','Decision density growth rate','a','acceleration_intensity',0.25,20);

insert into public.canvas_indicator_modules (indicator_id,module_id) values
('er_initiative_load_density','meeting_density'),('er_initiative_load_density','output_cycle_length'),
('er_cross_functional_synchronization','meeting_density'),('er_cross_functional_synchronization','decision_recovery_time'),
('er_decision_cycle_compression','decision_recovery_time'),('er_decision_cycle_compression','cognitive_load_peaks'),
('er_strategy_execution_alignment','deep_work_ratio'),('er_strategy_execution_alignment','strategic_pause_frequency'),
('er_initiative_abandonment','output_cycle_length'),('er_initiative_abandonment','emotional_volatility'),
('pr_resource_elasticity','recovery_window_protection'),('pr_resource_elasticity','output_cycle_length'),
('pr_leadership_escalation','emotional_volatility'),('pr_leadership_escalation','decision_recovery_time'),
('pr_decision_bottleneck','meeting_density'),('pr_decision_bottleneck','decision_recovery_time'),
('pr_workload_volatility','cognitive_load_peaks'),('pr_workload_volatility','recovery_window_protection'),
('pr_priority_fluctuation','strategic_pause_frequency'),('pr_priority_fluctuation','deep_work_ratio'),
('ri_burnout_risk','recovery_window_protection'),('ri_burnout_risk','emotional_volatility'),
('ri_recovery_cycle','recovery_window_protection'),('ri_recovery_cycle','output_cycle_length'),
('ri_executive_turnover_probability','emotional_volatility'),('ri_executive_turnover_probability','strategic_pause_frequency'),
('ri_cognitive_overload','cognitive_load_peaks'),('ri_cognitive_overload','deep_work_ratio'),
('ri_fatigue_accumulation','recovery_window_protection'),('ri_fatigue_accumulation','meeting_density'),
('a_revenue_growth_velocity','output_cycle_length'),('a_ai_integration_velocity','ai_intervention_intensity'),
('a_ai_integration_velocity','deep_work_ratio'),('a_initiative_expansion','meeting_density'),
('a_initiative_expansion','cognitive_load_peaks'),('a_market_volatility_exposure','emotional_volatility'),
('a_market_volatility_exposure','strategic_pause_frequency'),('a_decision_density_growth','decision_recovery_time'),
('a_decision_density_growth','ai_intervention_intensity');

create index on public.theossindex_users(primary_organization_id);
create index on public.org_memberships(user_id, organization_id) where member_status = 'active';
create index on public.org_entitlements(organization_id, created_at desc);
create index on public.org_stripe_subscriptions(organization_id);
create index on public.canvas_responses(session_id);
create index on public.canvas_responses(organization_id);
create index on public.theossindex_assessments(organization_id, created_at desc);
create index on public.theossindex_scores(assessment_id);
create index on public.theossindex_scores(organization_id, created_at desc);
create index on public.theossindex_history(organization_id, created_at desc);
create index on public.theossindex_reports(organization_id, created_at desc);
create index on public.theossindex_audit(organization_id, created_at desc);
create index on public.rsc_scenarios(organization_id, created_at desc);
create index on public.nt_entries(organization_id, created_at desc);

create function private.is_org_member(target_organization_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.org_memberships m
  where m.organization_id = target_organization_id and m.user_id = (select auth.uid()) and m.member_status = 'active'
) $$;
create function private.is_org_admin(target_organization_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.org_memberships m
  where m.organization_id = target_organization_id and m.user_id = (select auth.uid()) and m.member_status = 'active' and m.role in ('owner','admin')
) $$;
revoke all on function private.is_org_member(uuid) from public;
revoke all on function private.is_org_admin(uuid) from public;
grant execute on function private.is_org_member(uuid), private.is_org_admin(uuid) to authenticated;

create function private.prevent_mutation() returns trigger language plpgsql set search_path = '' as $$
begin raise exception 'immutable record: %', tg_table_name; end $$;
revoke all on function private.prevent_mutation() from public;

create trigger scores_immutable before update or delete on public.theossindex_scores for each row execute function private.prevent_mutation();
create trigger history_immutable before update or delete on public.theossindex_history for each row execute function private.prevent_mutation();
create trigger reports_immutable before update or delete on public.theossindex_reports for each row execute function private.prevent_mutation();
create trigger audit_immutable before update or delete on public.theossindex_audit for each row execute function private.prevent_mutation();
create trigger narrative_immutable before update or delete on public.nt_entries for each row execute function private.prevent_mutation();

do $$ declare table_name text; begin
  foreach table_name in array array[
    'theossindex_organizations','theossindex_users','org_memberships','org_entitlements','org_stripe_customers','org_stripe_subscriptions','org_stripe_events',
    'canvas_modules','canvas_indicators','canvas_indicator_modules','canvas_assessment_sessions','canvas_responses',
    'theossindex_assessments','theossindex_scores','theossindex_history','theossindex_reports','theossindex_benchmarks','theossindex_certifications','theossindex_audit',
    'rsc_scenarios','rsc_milestones','rsc_targets','nt_entries'
  ] loop execute format('alter table public.%I enable row level security', table_name); end loop;
end $$;

create policy organizations_select on public.theossindex_organizations for select to authenticated using ((select private.is_org_member(id)));
create policy users_select on public.theossindex_users for select to authenticated using (id = (select auth.uid()) or (select private.is_org_member(primary_organization_id)));
create policy memberships_select on public.org_memberships for select to authenticated using ((select private.is_org_member(organization_id)));
create policy memberships_write on public.org_memberships for all to authenticated using ((select private.is_org_admin(organization_id))) with check ((select private.is_org_admin(organization_id)));

do $$ declare table_name text; begin
  foreach table_name in array array[
    'org_entitlements','org_stripe_customers','org_stripe_subscriptions','canvas_assessment_sessions','canvas_responses',
    'theossindex_assessments','theossindex_scores','theossindex_history','theossindex_reports','theossindex_certifications','theossindex_audit',
    'rsc_scenarios','rsc_milestones','rsc_targets','nt_entries'
  ] loop
    execute format('create policy %I on public.%I for select to authenticated using ((select private.is_org_member(organization_id)))', table_name || '_select', table_name);
  end loop;
end $$;

create policy canvas_sessions_insert on public.canvas_assessment_sessions for insert to authenticated with check (created_by = (select auth.uid()) and (select private.is_org_member(organization_id)));
create policy canvas_sessions_update on public.canvas_assessment_sessions for update to authenticated using (created_by = (select auth.uid()) and (select private.is_org_member(organization_id))) with check (created_by = (select auth.uid()) and (select private.is_org_member(organization_id)));
create policy canvas_responses_insert on public.canvas_responses for insert to authenticated with check (created_by = (select auth.uid()) and (select private.is_org_member(organization_id)));
create policy canvas_responses_update on public.canvas_responses for update to authenticated using (created_by = (select auth.uid()) and (select private.is_org_member(organization_id))) with check (created_by = (select auth.uid()) and (select private.is_org_member(organization_id)));

create policy modules_read on public.canvas_modules for select to authenticated using (true);
create policy indicators_read on public.canvas_indicators for select to authenticated using (true);
create policy mappings_read on public.canvas_indicator_modules for select to authenticated using (true);
create policy benchmarks_read on public.theossindex_benchmarks for select to authenticated using (true);

revoke all on all tables in schema public from anon, authenticated;
grant select on public.canvas_modules, public.canvas_indicators, public.canvas_indicator_modules, public.theossindex_benchmarks to authenticated;
grant select on all tables in schema public to authenticated;
grant insert, update on public.canvas_assessment_sessions, public.canvas_responses to authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('theossindex-reports', 'theossindex-reports', false, 10485760, array['application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy report_objects_select on storage.objects for select to authenticated
using (bucket_id = 'theossindex-reports' and (select private.is_org_member(((storage.foldername(name))[1])::uuid)));
