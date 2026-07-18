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
  v_assessment_id uuid := (p_scenario ->> 'assessmentId')::uuid;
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
    if narrative_entry ->> 'assessmentId' is distinct from v_assessment_id::text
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
      (narrative_entry ->> 'id')::uuid, p_organization_id, v_assessment_id,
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
      and entry.assessment_id = v_assessment_id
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
        'assessment_id', v_assessment_id,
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
