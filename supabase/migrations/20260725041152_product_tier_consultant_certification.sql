-- Extend the commercial tier enum with Consultant License and Certification Program.
alter type public.product_tier add value if not exists 'consultant';
alter type public.product_tier add value if not exists 'certification';

-- Runtime snapshot persistence must consider the new tiers when selecting the
-- authoritative entitlement and consuming assessment allowances.
create or replace function public.persist_runtime_snapshot(
  p_user_id uuid,
  p_organization_id uuid,
  p_session_id uuid,
  p_indicators jsonb,
  p_meta jsonb,
  p_narrative_entry jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_entry_id uuid;
  v_session_id uuid;
  v_remaining integer;
  v_tier text;
  v_status text;
begin
  if p_session_id is not null and exists (
    select 1 from public.theossindex_history where session_id = p_session_id
  ) then
    return jsonb_build_object('duplicate', true);
  end if;

  select e.tier, e.entitlement_status, e.assessments_remaining
    into v_tier, v_status, v_remaining
    from public.org_entitlements e
   where e.organization_id = p_organization_id
     and e.entitlement_status = 'active'
     and e.tier in ('free', 'professional', 'team', 'enterprise', 'consultant', 'certification')
     and e.starts_at <= timezone('utc', now())
     and (e.ends_at is null or e.ends_at > timezone('utc', now()))
   order by case e.tier when 'enterprise' then 1 when 'certification' then 2 when 'consultant' then 3 when 'team' then 4 when 'professional' then 5 else 6 end
   limit 1
   for update of e;

  if v_tier is null then
    raise exception 'DRA_ENTITLEMENT_EXHAUSTED';
  end if;

  if v_remaining is not null then
    if v_remaining <= 0 then
      raise exception 'DRA_ENTITLEMENT_EXHAUSTED';
    end if;

    update public.org_entitlements
       set assessments_remaining = assessments_remaining - 1,
           updated_at = timezone('utc', now())
     where organization_id = p_organization_id
       and tier = v_tier
       and entitlement_status = 'active';
  end if;

  insert into public.theossindex_sessions (
    id, user_id, organization_id, status, indicators, meta, indicators_completed, completed_at
  ) values (
    coalesce(p_session_id, gen_random_uuid()),
    p_user_id,
    p_organization_id,
    'completed',
    coalesce(p_indicators, '[]'::jsonb),
    coalesce(p_meta, '{}'::jsonb),
    coalesce(jsonb_array_length(p_indicators), 0),
    timezone('utc', now())
  )
  on conflict (id) do nothing
  returning id into v_session_id;

  if v_session_id is null then
    select id into v_session_id from public.theossindex_sessions where id = p_session_id;
  end if;

  insert into public.theossindex_history (user_id, organization_id, session_id, indicators, meta)
  values (p_user_id, p_organization_id, v_session_id, coalesce(p_indicators, '[]'::jsonb), coalesce(p_meta, '{}'::jsonb))
  on conflict (session_id) do nothing;

  if p_narrative_entry is not null then
    insert into public.theossindex_narrative_entries (
      organization_id, author_user_id, layer, span, entry_type, title, body, evidence
    ) values (
      p_organization_id,
      p_user_id,
      coalesce(p_narrative_entry->>'layer', 'operational'),
      coalesce(p_narrative_entry->>'span', 'individual'),
      coalesce(p_narrative_entry->>'entry_type', 'validation'),
      coalesce(p_narrative_entry->>'title', 'Assessment validation note'),
      p_narrative_entry->>'body',
      coalesce(p_narrative_entry->'evidence', '{}'::jsonb)
    )
    returning id into v_entry_id;
  end if;

  return jsonb_build_object(
    'duplicate', false,
    'session_id', v_session_id,
    'narrative_entry_id', v_entry_id,
    'tier', v_tier,
    'entitlement_status', v_status
  );
end;
$$;

revoke all on function public.persist_runtime_snapshot(uuid, uuid, uuid, jsonb, jsonb, jsonb) from public;
revoke all on function public.persist_runtime_snapshot(uuid, uuid, uuid, jsonb, jsonb, jsonb) from anon;
revoke all on function public.persist_runtime_snapshot(uuid, uuid, uuid, jsonb, jsonb, jsonb) from authenticated;
grant execute on function public.persist_runtime_snapshot(uuid, uuid, uuid, jsonb, jsonb, jsonb) to service_role;
