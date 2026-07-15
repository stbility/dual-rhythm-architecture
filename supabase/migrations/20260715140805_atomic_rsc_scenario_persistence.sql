create function public.persist_rsc_scenario(
  p_user_id uuid,
  p_organization_id uuid,
  p_scenario jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  scenario_id uuid;
  assessment_id uuid;
  milestone jsonb;
  milestone_id uuid;
  horizon_months smallint;
  target_count integer;
  inserted_targets integer;
  distinct_horizons integer;
  invalid_horizons integer;
begin
  if jsonb_typeof(p_scenario) is distinct from 'object' then
    raise exception 'DRA_INVALID_SCENARIO';
  end if;

  scenario_id := (p_scenario ->> 'id')::uuid;
  assessment_id := (p_scenario ->> 'assessmentId')::uuid;

  if nullif(btrim(p_scenario ->> 'name'), '') is null
    or p_scenario ->> 'createdBy' is distinct from p_user_id::text
    or p_scenario ->> 'explicitlyScenario' is distinct from 'true'
    or p_scenario ->> 'version' is distinct from '1.0.0'
  then
    raise exception 'DRA_INVALID_SCENARIO';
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
    from public.org_entitlements
    where organization_id = p_organization_id
      and tier = 'team'
      and entitlement_status = 'active'
      and starts_at <= now()
      and (ends_at is null or ends_at > now())
  ) then
    raise exception 'DRA_STRATEGY_ENTITLEMENT_REQUIRED';
  end if;

  if not exists (
    select 1
    from public.theossindex_assessments
    where id = assessment_id
      and organization_id = p_organization_id
  ) then
    raise exception 'DRA_ASSESSMENT_NOT_FOUND';
  end if;

  if exists (select 1 from public.rsc_scenarios where id = scenario_id) then
    if exists (
      select 1
      from public.rsc_scenarios scenario
      where scenario.id = scenario_id
        and scenario.organization_id = p_organization_id
        and scenario.status = 'completed'
        and (select count(*) from public.rsc_milestones where scenario_id = scenario.id) = 4
        and (
          select count(*)
          from public.rsc_targets target
          join public.rsc_milestones milestone on milestone.id = target.milestone_id
          where milestone.scenario_id = scenario.id
        ) = 80
    ) then
      return scenario_id;
    end if;
    raise exception 'DRA_SCENARIO_ID_CONFLICT';
  end if;

  if jsonb_typeof(p_scenario -> 'milestones') is distinct from 'array'
    or jsonb_array_length(p_scenario -> 'milestones') <> 4
  then
    raise exception 'DRA_INVALID_SCENARIO_MILESTONES';
  end if;

  select
    count(distinct (item ->> 'horizonMonths')::integer),
    count(*) filter (where (item ->> 'horizonMonths')::integer not in (3, 6, 12, 24))
  into distinct_horizons, invalid_horizons
  from jsonb_array_elements(p_scenario -> 'milestones') item;

  if distinct_horizons <> 4 or invalid_horizons <> 0 then
    raise exception 'DRA_INVALID_SCENARIO_HORIZONS';
  end if;

  insert into public.rsc_scenarios (
    id, assessment_id, organization_id, name, explicitly_scenario,
    strategy_version, status, created_by, created_at
  ) values (
    scenario_id, assessment_id, p_organization_id, btrim(p_scenario ->> 'name'), true,
    p_scenario ->> 'version', 'submitted', p_user_id,
    (p_scenario ->> 'createdAt')::timestamptz
  );

  for milestone in
    select value
    from jsonb_array_elements(p_scenario -> 'milestones')
    order by (value ->> 'horizonMonths')::integer
  loop
    horizon_months := (milestone ->> 'horizonMonths')::smallint;

    if jsonb_typeof(milestone -> 'targets') is distinct from 'object'
      or jsonb_typeof(milestone -> 'output') is distinct from 'object'
    then
      raise exception 'DRA_INVALID_SCENARIO_MILESTONE';
    end if;

    select count(*) into target_count
    from jsonb_object_keys(milestone -> 'targets');

    if target_count <> 20 or exists (
      select 1
      from jsonb_each_text(milestone -> 'targets') target
      where target.value !~ '^[1-5]$'
    ) then
      raise exception 'DRA_INVALID_SCENARIO_TARGETS';
    end if;

    milestone_id := gen_random_uuid();
    insert into public.rsc_milestones (
      id, scenario_id, organization_id, horizon_months,
      runtime_snapshot, status, created_by
    ) values (
      milestone_id, scenario_id, p_organization_id, horizon_months,
      milestone -> 'output', 'completed', p_user_id
    );

    insert into public.rsc_targets (
      milestone_id, organization_id, indicator_id, raw_target, created_by
    )
    select milestone_id, p_organization_id, indicator.id, target.value::smallint, p_user_id
    from jsonb_each_text(milestone -> 'targets') target
    join public.canvas_indicators indicator on indicator.id = target.key;

    get diagnostics inserted_targets = row_count;
    if inserted_targets <> 20 then
      raise exception 'DRA_INVALID_SCENARIO_INDICATORS';
    end if;
  end loop;

  update public.rsc_scenarios
  set status = 'completed', updated_at = now()
  where id = scenario_id;

  insert into public.theossindex_audit (
    organization_id, action, target_entity, target_id, result,
    formula_version, engine_version, created_by
  ) values (
    p_organization_id, 'scenario.completed', 'rsc_scenario', scenario_id::text,
    jsonb_build_object(
      'assessment_id', assessment_id,
      'milestone_count', 4,
      'target_count', 80,
      'horizons', jsonb_build_array(3, 6, 12, 24)
    ),
    p_scenario -> 'milestones' -> 0 -> 'output' ->> 'formulaVersion',
    p_scenario -> 'milestones' -> 0 -> 'output' ->> 'engineVersion',
    p_user_id
  );

  return scenario_id;
end
$$;

revoke all on function public.persist_rsc_scenario(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.persist_rsc_scenario(uuid, uuid, jsonb) to service_role;
