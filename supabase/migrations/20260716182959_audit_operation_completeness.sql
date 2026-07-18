create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  organization_id uuid := gen_random_uuid();
  organization_name text;
begin
  organization_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'organization_name', ''),
    split_part(coalesce(new.email, 'Personal'), '@', 1) || '''s organization'
  );

  insert into public.theossindex_organizations (id, name, created_by)
  values (organization_id, organization_name, new.id);

  insert into public.theossindex_users (
    id, primary_organization_id, email, display_name, created_by
  ) values (
    new.id, organization_id, coalesce(new.email, new.id::text),
    nullif(new.raw_user_meta_data ->> 'full_name', ''), new.id
  );

  insert into public.org_memberships (
    organization_id, user_id, role, member_status, created_by
  ) values (
    organization_id, new.id, 'owner', 'active', new.id
  );

  insert into public.org_entitlements (
    organization_id, tier, entitlement_status, assessments_remaining, created_by
  ) values (
    organization_id, 'free', 'active', 1, new.id
  );

  insert into public.theossindex_audit (
    organization_id, action, target_entity, target_id, result, created_by
  ) values (
    organization_id, 'identity.provisioned', 'user', new.id::text,
    jsonb_build_object(
      'organization_id', organization_id,
      'membership_role', 'owner',
      'entitlement_tier', 'free',
      'assessments_remaining', 1
    ),
    new.id
  );

  return new;
end
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;
grant execute on function private.handle_new_user() to service_role;

create function public.append_nt_entries(
  p_user_id uuid,
  p_organization_id uuid,
  p_entries jsonb
)
returns uuid[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  entry jsonb;
  entry_ids uuid[] := array[]::uuid[];
  assessment_id uuid;
begin
  if jsonb_typeof(p_entries) is distinct from 'array'
    or jsonb_array_length(p_entries) = 0
  then
    raise exception 'DRA_INVALID_NARRATIVE';
  end if;

  if not exists (
    select 1
    from public.org_memberships
    where organization_id = p_organization_id
      and user_id = p_user_id
      and member_status = 'active'
  ) then
    raise exception 'DRA_UNAUTHORIZED_ORGANIZATION';
  end if;

  for entry in select value from jsonb_array_elements(p_entries)
  loop
    assessment_id := (entry ->> 'assessmentId')::uuid;

    if entry ->> 'createdBy' is distinct from p_user_id::text
      or entry ->> 'category' not in ('strategy', 'execution', 'governance')
      or nullif(btrim(entry ->> 'title'), '') is null
      or nullif(btrim(entry ->> 'body'), '') is null
      or nullif(btrim(entry ->> 'ruleId'), '') is null
      or nullif(btrim(entry ->> 'templateVersion'), '') is null
      or not exists (
        select 1
        from public.theossindex_assessments assessment
        where assessment.id = assessment_id
          and assessment.organization_id = p_organization_id
      )
    then
      raise exception 'DRA_INVALID_NARRATIVE_ENTRY';
    end if;

    entry_ids := array_append(entry_ids, (entry ->> 'id')::uuid);

    insert into public.nt_entries (
      id, organization_id, assessment_id, category, title, body,
      rule_id, template_version, created_by, created_at
    ) values (
      (entry ->> 'id')::uuid, p_organization_id, assessment_id,
      (entry ->> 'category')::public.nt_entry_category,
      entry ->> 'title', entry ->> 'body', entry ->> 'ruleId',
      entry ->> 'templateVersion', p_user_id,
      (entry ->> 'createdAt')::timestamptz
    );
  end loop;

  insert into public.theossindex_audit (
    organization_id, action, target_entity, target_id, result, created_by
  ) values (
    p_organization_id, 'narrative.appended', 'nt_entries',
    assessment_id::text,
    jsonb_build_object('entry_ids', to_jsonb(entry_ids), 'entry_count', cardinality(entry_ids)),
    p_user_id
  );

  return entry_ids;
end
$$;

revoke all on function public.append_nt_entries(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.append_nt_entries(uuid, uuid, jsonb) to service_role;

create function public.persist_report_snapshot(
  p_user_id uuid,
  p_organization_id uuid,
  p_report jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  report_id uuid := (p_report ->> 'id')::uuid;
  assessment_id uuid := (p_report ->> 'assessmentId')::uuid;
  report_state public.report_status := (p_report ->> 'status')::public.report_status;
  runtime_snapshot jsonb := p_report -> 'runtime';
begin
  if jsonb_typeof(p_report) is distinct from 'object'
    or jsonb_typeof(runtime_snapshot) is distinct from 'object'
    or runtime_snapshot ->> 'assessmentId' is distinct from assessment_id::text
    or nullif(btrim(p_report ->> 'templateVersion'), '') is null
  then
    raise exception 'DRA_INVALID_REPORT_SNAPSHOT';
  end if;

  if not exists (
    select 1
    from public.org_memberships
    where organization_id = p_organization_id
      and user_id = p_user_id
      and member_status = 'active'
  ) then
    raise exception 'DRA_UNAUTHORIZED_ORGANIZATION';
  end if;

  if not exists (
    select 1
    from public.theossindex_assessments
    where id = assessment_id
      and organization_id = p_organization_id
  ) then
    raise exception 'DRA_ASSESSMENT_NOT_FOUND';
  end if;

  insert into public.theossindex_reports (
    id, assessment_id, organization_id, report_status, runtime_snapshot,
    storage_path, generation_error, template_version, formula_version,
    engine_version, runtime_version, status, created_by, created_at
  ) values (
    report_id, assessment_id, p_organization_id, report_state, runtime_snapshot,
    nullif(p_report ->> 'storagePath', ''), nullif(p_report ->> 'error', ''),
    p_report ->> 'templateVersion',
    runtime_snapshot -> 'versions' ->> 'formulaVersion',
    runtime_snapshot -> 'versions' ->> 'engineVersion',
    runtime_snapshot -> 'versions' ->> 'runtimeVersion',
    case
      when report_state = 'ready' then 'completed'::public.record_status
      when report_state = 'failed' then 'failed'::public.record_status
      else 'submitted'::public.record_status
    end,
    p_user_id,
    coalesce((p_report ->> 'generatedAt')::timestamptz, now())
  );

  insert into public.theossindex_audit (
    organization_id, action, target_entity, target_id, result,
    formula_version, engine_version, runtime_version, created_by
  ) values (
    p_organization_id, 'report.persisted', 'report', report_id::text,
    jsonb_build_object(
      'assessment_id', assessment_id,
      'report_status', report_state,
      'storage_path', nullif(p_report ->> 'storagePath', '')
    ),
    runtime_snapshot -> 'versions' ->> 'formulaVersion',
    runtime_snapshot -> 'versions' ->> 'engineVersion',
    runtime_snapshot -> 'versions' ->> 'runtimeVersion',
    p_user_id
  );

  return report_id;
end
$$;

revoke all on function public.persist_report_snapshot(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.persist_report_snapshot(uuid, uuid, jsonb) to service_role;

create or replace function public.persist_rsc_scenario_with_narrative(
  p_user_id uuid,
  p_organization_id uuid,
  p_scenario jsonb,
  p_narrative jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  scenario_id uuid;
  assessment_id uuid := (p_scenario ->> 'assessmentId')::uuid;
  narrative_entry jsonb;
  narrative_ids uuid[] := array[]::uuid[];
begin
  if jsonb_typeof(p_narrative) is distinct from 'array'
    or jsonb_array_length(p_narrative) <> 4
  then
    raise exception 'DRA_INVALID_SCENARIO_NARRATIVE';
  end if;

  scenario_id := public.persist_rsc_scenario(p_user_id, p_organization_id, p_scenario);

  for narrative_entry in select value from jsonb_array_elements(p_narrative)
  loop
    if narrative_entry ->> 'assessmentId' is distinct from assessment_id::text
      or narrative_entry ->> 'createdBy' is distinct from p_user_id::text
      or narrative_entry ->> 'ruleId' not like 'scenario:' || scenario_id::text || ':horizon:%'
      or narrative_entry ->> 'category' not in ('strategy', 'execution', 'governance')
      or nullif(btrim(narrative_entry ->> 'title'), '') is null
      or nullif(btrim(narrative_entry ->> 'body'), '') is null
      or nullif(btrim(narrative_entry ->> 'templateVersion'), '') is null
    then
      raise exception 'DRA_INVALID_SCENARIO_NARRATIVE_ENTRY';
    end if;

    narrative_ids := array_append(narrative_ids, (narrative_entry ->> 'id')::uuid);

    insert into public.nt_entries (
      id, organization_id, assessment_id, category, title, body,
      rule_id, template_version, created_by, created_at
    ) values (
      (narrative_entry ->> 'id')::uuid, p_organization_id, assessment_id,
      (narrative_entry ->> 'category')::public.nt_entry_category,
      narrative_entry ->> 'title', narrative_entry ->> 'body',
      narrative_entry ->> 'ruleId', narrative_entry ->> 'templateVersion',
      p_user_id, (narrative_entry ->> 'createdAt')::timestamptz
    ) on conflict (id) do nothing;
  end loop;

  if (
    select count(*)
    from public.nt_entries entry
    where entry.organization_id = p_organization_id
      and entry.assessment_id = assessment_id
      and entry.id = any(narrative_ids)
  ) <> 4 then
    raise exception 'DRA_SCENARIO_NARRATIVE_PERSISTENCE_FAILED';
  end if;

  if not exists (
    select 1
    from public.theossindex_audit audit
    where audit.organization_id = p_organization_id
      and audit.action = 'scenario_narrative.completed'
      and audit.target_id = scenario_id::text
  ) then
    insert into public.theossindex_audit (
      organization_id, action, target_entity, target_id, result,
      formula_version, engine_version, runtime_version, created_by
    ) values (
      p_organization_id, 'scenario_narrative.completed', 'rsc_scenario', scenario_id::text,
      jsonb_build_object(
        'assessment_id', assessment_id,
        'narrative_ids', to_jsonb(narrative_ids),
        'narrative_count', cardinality(narrative_ids)
      ),
      p_scenario -> 'milestones' -> 0 -> 'output' ->> 'formulaVersion',
      p_scenario -> 'milestones' -> 0 -> 'output' ->> 'engineVersion',
      p_scenario -> 'milestones' -> 0 -> 'output' ->> 'runtimeVersion',
      p_user_id
    );
  end if;

  return scenario_id;
end
$$;

revoke all on function public.persist_rsc_scenario_with_narrative(uuid, uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.persist_rsc_scenario_with_narrative(uuid, uuid, jsonb, jsonb) to service_role;
