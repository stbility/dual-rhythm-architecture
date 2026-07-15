do $$
begin
  if exists (select 1 from public.theossindex_history) then
    raise exception 'DRA_CANONICAL_ALIGNMENT_REQUIRES_EMPTY_HISTORY';
  end if;

  update public.canvas_indicators
  set
    label = 'Recovery cycle duration',
    direction = 'risk_negative',
    updated_at = now()
  where id = 'ri_recovery_cycle';

  if not found then
    raise exception 'DRA_CANONICAL_INDICATOR_NOT_FOUND';
  end if;
end
$$;
