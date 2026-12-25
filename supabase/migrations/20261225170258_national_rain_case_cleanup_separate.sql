-- #506: keep fresh case recording independent of potentially expensive
-- retention cleanup. Ingest and cleanup run in separate RPC transactions.
-- A gap longer than the maximum forecast horizon is not evidence of
-- continuous rain. Keep the prior summary/versions but distinguish it from
-- a verified ending, so a genuinely new case can open for the same area.
alter table public.national_rain_cases
  drop constraint national_rain_cases_status_check,
  add constraint national_rain_cases_status_check check (status in ('forecast','ended','verified','interrupted'));

create or replace function public.ingest_national_rain_case_version(p_base timestamptz, p_batch jsonb)
returns boolean language plpgsql set search_path = '' as $$
declare
  last_ingested timestamptz;
  candidate record;
  incident public.national_rain_cases%rowtype;
  episode_slots jsonb;
  detail_state_v text;
  episode_state_v text;
  version_peak smallint;
  version_peak_time timestamptz;
  prior_dry boolean;
begin
  if p_base is null or jsonb_typeof(p_batch) is distinct from 'array'
     or not exists (select 1 from jsonb_array_elements(p_batch) slot where slot->>'band' = 'detail') then
    raise exception 'invalid case version';
  end if;

  -- Serialize ingestion so opening/closing and the cursor advance are atomic.
  perform pg_advisory_xact_lock(307, 1);
  -- Retention cleanup is a separate bounded RPC; never delete here.
  select base_time into last_ingested from public.national_rain_case_cursor where id;
  if last_ingested >= p_base then return false; end if;

  update public.national_rain_cases
    set status = 'interrupted', ended_at = null, details_expire_at = null
    where status = 'forecast' and last_base < p_base - interval '60 minutes';

  for candidate in
    select distinct on (area->>'code') area, (slot->>'validTime')::timestamptz as valid_time
      from jsonb_array_elements(p_batch) slot
      cross join lateral jsonb_array_elements(slot->'municipalities') area
      where (area->>'minimumMmPerHour')::int in (30,50,80)
        and area->>'basetime' = to_char(p_base at time zone 'UTC', 'YYYYMMDDHH24MISS')
      order by area->>'code', (slot->>'validTime')::timestamptz
  loop
    insert into public.national_rain_cases
      (slug, municipality_code, prefecture, municipality, first_base, first_valid_time,
       last_base, peak_tier, peak_valid_time)
    values (
      (candidate.area->>'code') || '-' || to_char(p_base at time zone 'Asia/Tokyo', 'YYYYMMDD-HH24MI'),
      candidate.area->>'code', candidate.area->>'prefecture', candidate.area->>'municipality',
      p_base, candidate.valid_time, p_base, (candidate.area->>'minimumMmPerHour')::smallint, candidate.valid_time)
    on conflict do nothing;
  end loop;

  for incident in select * from public.national_rain_cases where status = 'forecast'
  loop
    select jsonb_agg(jsonb_build_object(
      'validTime', slot->>'validTime', 'band', slot->>'band',
      'state', case when hit.area is not null then 'rain'
                    when case
                      when slot ? 'completeMunicipalities' then
                        jsonb_typeof(slot->'completeMunicipalities') = 'array'
                        and (slot->'completeMunicipalities') ? incident.municipality_code
                      else slot->>'complete' = 'true'
                    end then 'below' else 'unknown' end,
      'tier', (hit.area->>'minimumMmPerHour')::smallint, 'basetime', hit.area->>'basetime',
      'radarTile', hit.area->'radarTile', 'tileCoverage', slot->'tileCoverage'
    ) order by slot->>'validTime') into episode_slots
    from jsonb_array_elements(p_batch) slot
    left join lateral (
      select area from jsonb_array_elements(slot->'municipalities') area
        where area->>'code' = incident.municipality_code
        order by (area->>'minimumMmPerHour')::smallint desc limit 1
    ) hit on true;

    select case when bool_or(slot->>'state' = 'rain') then 'rain'
                when bool_and(slot->>'state' = 'below') then 'below' else 'unknown' end
      into detail_state_v from jsonb_array_elements(episode_slots) slot where slot->>'band' = 'detail';

    select case when bool_or(slot->>'state' = 'rain') then 'rain'
                when bool_and(slot->>'state' = 'below') then 'below' else 'unknown' end
      into episode_state_v from jsonb_array_elements(episode_slots) slot;

    select (slot->>'tier')::smallint, (slot->>'validTime')::timestamptz into version_peak, version_peak_time
      from jsonb_array_elements(episode_slots) slot where slot->>'tier' is not null
      order by (slot->>'tier')::smallint desc, (slot->>'validTime')::timestamptz limit 1;

    select exists (select 1 from public.national_rain_case_versions
      where slug = incident.slug and base_time = p_base - interval '5 minutes' and episode_state = 'below')
      into prior_dry;
    insert into public.national_rain_case_versions (slug, base_time, detail_state, episode_state, peak_tier, peak_valid_time, slots)
      values (incident.slug, p_base, detail_state_v, episode_state_v, version_peak, version_peak_time, episode_slots);
    update public.national_rain_cases set
      last_base = p_base,
      peak_tier = greatest(incident.peak_tier, version_peak),
      peak_valid_time = case when version_peak > incident.peak_tier then version_peak_time
                        when version_peak = incident.peak_tier then least(incident.peak_valid_time, version_peak_time)
                        else incident.peak_valid_time end,
      status = case when episode_state_v = 'below' and prior_dry then 'ended' else 'forecast' end,
      ended_at = case when episode_state_v = 'below' and prior_dry then p_base end,
      details_expire_at = case when episode_state_v = 'below' and prior_dry
        and greatest(incident.peak_tier, version_peak) = 30 then p_base + interval '7 days' end
      where slug = incident.slug;
  end loop;

  insert into public.national_rain_case_cursor (id, base_time) values (true, p_base)
    on conflict (id) do update set base_time = excluded.base_time;
  return true;
end;
$$;

-- This separate service-role-only operation deletes only a bounded batch of
-- expired detail versions. The case summaries and permanent cases survive.
create function public.purge_expired_national_rain_case_versions(p_limit integer default 100)
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  removed integer;
begin
  if p_limit is null or p_limit < 1 or p_limit > 500 then
    raise exception 'invalid case cleanup batch limit';
  end if;

  with doomed as materialized (
    select v.slug, v.base_time
      from public.national_rain_case_versions v
      join public.national_rain_cases c on c.slug = v.slug
      where c.status in ('ended','verified')
        and c.details_expire_at <= now() and not c.permanent
      order by v.slug, v.base_time
      limit p_limit
      for update of v skip locked
  )
  delete from public.national_rain_case_versions v
    using doomed d, public.national_rain_cases c
    where v.slug = d.slug and v.base_time = d.base_time and c.slug = v.slug
      and c.status in ('ended','verified')
      and c.details_expire_at <= now() and not c.permanent;
  get diagnostics removed = row_count;
  return removed;
end;
$$;

revoke all on function public.purge_expired_national_rain_case_versions(integer)
  from public, anon, authenticated, service_role;
grant execute on function public.purge_expired_national_rain_case_versions(integer) to service_role;

-- Interrupted records do not claim a verified end; retain existing guards.
create or replace function public.verify_national_rain_case(p_slug text, p_method text, p_observations jsonb)
returns void language plpgsql set search_path = '' as $$
declare
  incident public.national_rain_cases%rowtype;
  matched integer;
  different integer;
  unknown integer;
begin
  select * into strict incident from public.national_rain_cases where slug = p_slug for update;
  if incident.status not in ('ended','verified') or coalesce(trim(p_method), '') = ''
     or jsonb_typeof(p_observations) is distinct from 'object'
     or exists (select 1 from jsonb_each(p_observations) o where o.value::text not in ('null','0','30','50','80')) then
    raise exception 'invalid case verification';
  end if;
  update public.national_rain_case_versions v set verification = (
    select jsonb_agg(jsonb_build_object(
      'validTime', slot->>'validTime', 'band', slot->>'band',
      'observedTier', p_observations->(slot->>'validTime'),
      'result', case
        when slot->>'state' = 'unknown' or p_observations->>(slot->>'validTime') is null then 'unknown'
        when coalesce((slot->>'tier')::int, 0) = (p_observations->>(slot->>'validTime'))::int then 'match'
        else 'different' end
    ) order by slot->>'validTime') from jsonb_array_elements(v.slots) slot
  ) where v.slug = p_slug;
  if not found then raise exception 'no retained case detail'; end if;

  -- Count each valid time once, using its most recent issued forecast.
  with latest as (
    select distinct on (entry->>'validTime') entry
      from public.national_rain_case_versions v cross join lateral jsonb_array_elements(v.verification) entry
      where v.slug = p_slug order by entry->>'validTime', v.base_time desc
  )
  select count(*) filter (where entry->>'result' = 'match'),
         count(*) filter (where entry->>'result' = 'different'),
         count(*) filter (where entry->>'result' = 'unknown')
    into matched, different, unknown from latest;
  update public.national_rain_cases set
    status = case when matched + different > 0 then 'verified' else 'ended' end,
    verification_summary = jsonb_build_object(
      'method', p_method, 'match', matched, 'different', different, 'unknown', unknown
    )
    where slug = p_slug;
end;
$$;
