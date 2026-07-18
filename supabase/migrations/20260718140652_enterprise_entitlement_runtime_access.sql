create or replace function public.persist_runtime_snapshot(
  p_user_id uuid,
  p_organization_id uuid,
  p_snapshot jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  entitlement public.org_entitlements%rowtype;
  assessment_id uuid := (p_snapshot ->> 'assessmentId')::uuid;
  session_id uuid := gen_random_uuid();
  score_id uuid := gen_random_uuid();
  response record;
  narrative_entry jsonb;
begin
  if not exists (
    select 1 from public.org_memberships
    where organization_id = p_organization_id
      and user_id = p_user_id
      and member_status = 'active'
  ) then
    raise exception 'DRA_UNAUTHORIZED_ORGANIZATION';
  end if;

  select * into entitlement
  from public.org_entitlements
  where organization_id = p_organization_id
    and entitlement_status = 'active'
    and starts_at <= now()
    and (ends_at is null or ends_at > now())
    and tier in ('free', 'professional', 'team', 'enterprise')
  order by case tier when 'enterprise' then 1 when 'team' then 2 when 'professional' then 3 else 4 end, created_at desc
  limit 1
  for update;

  if not found or entitlement.assessments_remaining = 0 then
    raise exception 'DRA_ENTITLEMENT_EXHAUSTED';
  end if;

  insert into public.canvas_assessment_sessions (
    id, organization_id, measurement_version, canvas_version, status, created_by, created_at
  ) values (
    session_id, p_organization_id,
    p_snapshot -> 'versions' ->> 'measurementVersion',
    coalesce(p_snapshot -> 'canvas' ->> 'canvasVersion', '1.0.0'),
    'completed', p_user_id, (p_snapshot ->> 'createdAt')::timestamptz
  );

  for response in select key, value from jsonb_each_text(p_snapshot -> 'measurement' -> 'raw') loop
    insert into public.canvas_responses (
      session_id, organization_id, indicator_id, raw_value, normalized_value, status, created_by
    ) values (
      session_id, p_organization_id, response.key, response.value::smallint,
      (p_snapshot -> 'measurement' -> 'normalized' ->> response.key)::numeric,
      'submitted', p_user_id
    );
  end loop;

  insert into public.theossindex_assessments (
    id, organization_id, canvas_session_id, er, pr, ri, a, canonical_version, measurement_version, status, created_by, created_at
  ) values (
    assessment_id, p_organization_id, session_id,
    (p_snapshot -> 'measurement' -> 'variables' ->> 'er')::numeric,
    (p_snapshot -> 'measurement' -> 'variables' ->> 'pr')::numeric,
    (p_snapshot -> 'measurement' -> 'variables' ->> 'ri')::numeric,
    (p_snapshot -> 'measurement' -> 'variables' ->> 'a')::numeric,
    p_snapshot -> 'versions' ->> 'canonicalVersion',
    p_snapshot -> 'versions' ->> 'measurementVersion',
    'completed', p_user_id, (p_snapshot ->> 'createdAt')::timestamptz
  );

  insert into public.theossindex_scores (
    id, assessment_id, organization_id, er, pr, ri, a, ssc, theossindex_audit, theossindex,
    risk_zone, alerts, formula_version, engine_version, runtime_version, created_by, created_at
  ) values (
    score_id, assessment_id, p_organization_id,
    (p_snapshot -> 'index' ->> 'er')::numeric,
    (p_snapshot -> 'index' ->> 'pr')::numeric,
    (p_snapshot -> 'index' ->> 'ri')::numeric,
    (p_snapshot -> 'index' ->> 'a')::numeric,
    (p_snapshot -> 'index' ->> 'ssc')::numeric,
    (p_snapshot -> 'index' ->> 'theossindexAudit')::numeric,
    (p_snapshot -> 'index' ->> 'theossindex')::integer,
    p_snapshot -> 'index' ->> 'riskZone',
    p_snapshot -> 'index' -> 'alerts',
    p_snapshot -> 'versions' ->> 'formulaVersion',
    p_snapshot -> 'versions' ->> 'engineVersion',
    p_snapshot -> 'versions' ->> 'runtimeVersion',
    p_user_id, (p_snapshot ->> 'createdAt')::timestamptz
  );

  insert into public.theossindex_history (score_id, assessment_id, organization_id, snapshot, created_by, created_at)
  values (score_id, assessment_id, p_organization_id, p_snapshot, p_user_id, (p_snapshot ->> 'createdAt')::timestamptz);

  for narrative_entry in select value from jsonb_array_elements(p_snapshot -> 'narrative') loop
    insert into public.nt_entries (
      id, organization_id, assessment_id, category, title, body, rule_id, template_version, created_by, created_at
    ) values (
      (narrative_entry ->> 'id')::uuid, p_organization_id, assessment_id,
      (narrative_entry ->> 'category')::public.nt_entry_category,
      narrative_entry ->> 'title', narrative_entry ->> 'body', narrative_entry ->> 'ruleId',
      narrative_entry ->> 'templateVersion', p_user_id, (narrative_entry ->> 'createdAt')::timestamptz
    );
  end loop;

  insert into public.theossindex_audit (
    organization_id, action, target_entity, target_id, result, formula_version, engine_version, runtime_version, created_by
  ) values (
    p_organization_id, 'runtime.completed', 'assessment', assessment_id::text,
    jsonb_build_object('score_id', score_id, 'theossindex', p_snapshot -> 'index' -> 'theossindex'),
    p_snapshot -> 'versions' ->> 'formulaVersion', p_snapshot -> 'versions' ->> 'engineVersion',
    p_snapshot -> 'versions' ->> 'runtimeVersion', p_user_id
  );

  if entitlement.assessments_remaining is not null then
    update public.org_entitlements
    set assessments_remaining = assessments_remaining - 1, updated_at = now()
    where id = entitlement.id;
  end if;

  return assessment_id;
end
$$;
