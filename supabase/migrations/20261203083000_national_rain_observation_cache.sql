-- Isolated candidate; do not apply to production without approval.
create table public.national_rain_observation_cache (
 municipality_code text not null check (municipality_code ~ '^[0-9]{5}$'),
 valid_time timestamptz not null,
 analysis_version text not null check (length(analysis_version) between 1 and 100),
 tier smallint check (tier in (0,30,50,80)),
 attempted_at timestamptz not null default now(),
 primary key (municipality_code,valid_time,analysis_version)
);
alter table public.national_rain_observation_cache enable row level security;
revoke all on public.national_rain_observation_cache from public,anon,authenticated,service_role;
grant select,insert,update on public.national_rain_observation_cache to service_role;
create function public.save_national_rain_observation(p_code text,p_time timestamptz,p_version text,p_tier smallint)
returns void language sql set search_path = '' as $$
 insert into public.national_rain_observation_cache as c(municipality_code,valid_time,analysis_version,tier)
 values(p_code,p_time,p_version,p_tier)
 on conflict (municipality_code,valid_time,analysis_version) do update
 set tier=excluded.tier, attempted_at=now()
 where c.tier is null;
$$;
revoke all on function public.save_national_rain_observation(text,timestamptz,text,smallint) from public,anon,authenticated,service_role;
grant execute on function public.save_national_rain_observation(text,timestamptz,text,smallint) to service_role;
