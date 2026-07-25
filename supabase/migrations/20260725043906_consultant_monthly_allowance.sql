-- Consultant License: 10 client assessments per billing cycle.
-- allowance_reset_at tracks when the monthly allowance was last renewed;
-- it is untouched by assessment decrements, so renewal is cycle-accurate.
alter table public.org_entitlements
  add column if not exists allowance_reset_at timestamptz;

comment on column public.org_entitlements.allowance_reset_at is 'Last time the periodic assessment allowance was renewed (subscription-tiers with metered allowances, e.g. consultant 10/month).';
