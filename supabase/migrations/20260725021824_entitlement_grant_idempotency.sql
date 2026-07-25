-- Idempotent entitlement grants: source_reference records the origin (e.g. Stripe checkout session id)
-- so webhook retries and checkout-return reconciliation can never double-grant.
alter table public.org_entitlements
  add column if not exists source_reference text;

create unique index if not exists org_entitlements_source_reference_unique
  on public.org_entitlements (organization_id, tier, source_reference)
  where source_reference is not null;

comment on column public.org_entitlements.source_reference is 'Idempotency reference for entitlement grants (e.g. Stripe checkout session id).';
