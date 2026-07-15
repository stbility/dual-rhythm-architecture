create policy org_stripe_events_no_user_access
on public.org_stripe_events
for all
to authenticated
using (false)
with check (false);

drop policy if exists memberships_write on public.org_memberships;

create policy memberships_insert
on public.org_memberships
for insert
to authenticated
with check ((select private.is_org_admin(organization_id)));

create policy memberships_update
on public.org_memberships
for update
to authenticated
using ((select private.is_org_admin(organization_id)))
with check ((select private.is_org_admin(organization_id)));

create policy memberships_delete
on public.org_memberships
for delete
to authenticated
using ((select private.is_org_admin(organization_id)));

create index if not exists canvas_assessment_sessions_created_by_idx on public.canvas_assessment_sessions(created_by);
create index if not exists canvas_assessment_sessions_organization_id_idx on public.canvas_assessment_sessions(organization_id);
create index if not exists canvas_indicator_modules_created_by_idx on public.canvas_indicator_modules(created_by);
create index if not exists canvas_indicator_modules_module_id_idx on public.canvas_indicator_modules(module_id);
create index if not exists canvas_indicators_created_by_idx on public.canvas_indicators(created_by);
create index if not exists canvas_modules_created_by_idx on public.canvas_modules(created_by);
create index if not exists canvas_responses_created_by_idx on public.canvas_responses(created_by);
create index if not exists canvas_responses_indicator_id_idx on public.canvas_responses(indicator_id);
create index if not exists nt_entries_assessment_id_idx on public.nt_entries(assessment_id);
create index if not exists nt_entries_created_by_idx on public.nt_entries(created_by);
create index if not exists org_entitlements_created_by_idx on public.org_entitlements(created_by);
create index if not exists org_memberships_created_by_idx on public.org_memberships(created_by);
create index if not exists org_stripe_customers_created_by_idx on public.org_stripe_customers(created_by);
create index if not exists org_stripe_events_created_by_idx on public.org_stripe_events(created_by);
create index if not exists org_stripe_subscriptions_created_by_idx on public.org_stripe_subscriptions(created_by);
create index if not exists rsc_milestones_created_by_idx on public.rsc_milestones(created_by);
create index if not exists rsc_milestones_organization_id_idx on public.rsc_milestones(organization_id);
create index if not exists rsc_scenarios_assessment_id_idx on public.rsc_scenarios(assessment_id);
create index if not exists rsc_scenarios_created_by_idx on public.rsc_scenarios(created_by);
create index if not exists rsc_targets_created_by_idx on public.rsc_targets(created_by);
create index if not exists rsc_targets_indicator_id_idx on public.rsc_targets(indicator_id);
create index if not exists rsc_targets_organization_id_idx on public.rsc_targets(organization_id);
create index if not exists theossindex_assessments_canvas_session_id_idx on public.theossindex_assessments(canvas_session_id);
create index if not exists theossindex_assessments_created_by_idx on public.theossindex_assessments(created_by);
create index if not exists theossindex_audit_created_by_idx on public.theossindex_audit(created_by);
create index if not exists theossindex_benchmarks_created_by_idx on public.theossindex_benchmarks(created_by);
create index if not exists theossindex_certifications_assessment_id_idx on public.theossindex_certifications(assessment_id);
create index if not exists theossindex_certifications_created_by_idx on public.theossindex_certifications(created_by);
create index if not exists theossindex_certifications_organization_id_idx on public.theossindex_certifications(organization_id);
create index if not exists theossindex_history_assessment_id_idx on public.theossindex_history(assessment_id);
create index if not exists theossindex_history_created_by_idx on public.theossindex_history(created_by);
create index if not exists theossindex_history_score_id_idx on public.theossindex_history(score_id);
create index if not exists theossindex_organizations_created_by_idx on public.theossindex_organizations(created_by);
create index if not exists theossindex_reports_assessment_id_idx on public.theossindex_reports(assessment_id);
create index if not exists theossindex_reports_created_by_idx on public.theossindex_reports(created_by);
create index if not exists theossindex_scores_created_by_idx on public.theossindex_scores(created_by);
create index if not exists theossindex_users_created_by_idx on public.theossindex_users(created_by);
