-- Emergency Mode Phase 1 (case #407): JMA disaster-prevention XML ingest.
-- jma_emergency_telegrams is the ingest log (one row per telegram URL,
-- the raw XML kept verbatim); jma_emergency_current is the "currently in
-- effect" state for the Phase 1 targets (heavy-rain special warnings and
-- tsunami warnings), folded from the telegrams by
-- scripts/jma-xml-ingest.ts. Cancelled rows stay for the 10-minute hold
-- (cancelled_at set) and are purged by the ingest once the hold passes.
create table public.jma_emergency_telegrams (
  source_url text primary key,
  feed text not null,
  control_title text not null,
  info_kind text not null,
  event_id text,
  info_type text not null,
  report_datetime timestamptz not null,
  headline_text text not null,
  raw_xml text not null,
  fetched_at timestamptz not null default now()
);
create index jma_emergency_telegrams_report_datetime on public.jma_emergency_telegrams (report_datetime desc);

create table public.jma_emergency_current (
  category text not null check (category in ('heavy_rain_special','tsunami')),
  area_code text not null,
  area_name text not null,
  kind_name text not null,
  publishing_office text not null,
  event_id text,
  headline_text text not null,
  report_datetime timestamptz not null,
  first_report_datetime timestamptz not null,
  cancelled_at timestamptz,
  primary key (category, area_code)
);

alter table public.jma_emergency_telegrams enable row level security;
alter table public.jma_emergency_current enable row level security;
revoke all on public.jma_emergency_telegrams, public.jma_emergency_current
  from public, anon, authenticated, service_role;
grant select, insert on public.jma_emergency_telegrams to service_role;
grant select, insert, update, delete on public.jma_emergency_current to service_role;
