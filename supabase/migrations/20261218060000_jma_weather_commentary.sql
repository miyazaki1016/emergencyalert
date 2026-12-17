-- 気象解説情報 (case #478, Phase 1): prefecture-level situation
-- commentary from 府県気象情報 (VPFJ50) telegrams, kept apart from
-- the warning state — commentary has no alert level and must never
-- trigger emergency display or notifications. One row per
-- prefecture + phenomenon tag; a newer number replaces the older,
-- and rows lapse 12 hours after their latest telegram (fold/purge
-- in lib/weather/jmaXml/jmaEmergency.ts, not in this schema).
-- Headline and body are the JMA's verbatim text.

create table public.jma_weather_commentary_current (
  area_code text not null,
  area_name text not null,
  kind_name text not null,
  publishing_office text not null,
  event_id text,
  headline_text text not null,
  body_text text not null,
  report_datetime timestamptz not null,
  primary key (area_code, kind_name)
);

alter table public.jma_weather_commentary_current enable row level security;
revoke all on public.jma_weather_commentary_current from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.jma_weather_commentary_current to service_role;
