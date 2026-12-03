-- Case #386: one episode spans both forecast bands.
--
-- Until now a case could only be opened by the detailed band
-- (+5..+30 min) and only the detailed band drove closure, so heavy rain
-- that existed solely in the extended band (+35..+60 min) never produced
-- a case and the forecast screen could not link to one. This migration
-- keeps the detailed band's meaning intact and adds the all-band view
-- alongside it:
--
-- * Opening: a >=30mm/h area in either band opens the case. The slug is
--   still derived from the ingested base, so an episode first seen in
--   the extended band keeps the same slug when its valid times move
--   into the detailed band (the one-open-case index prevents dupes).
-- * Closure: driven by the new versions.episode_state, the state over
--   every slot of the batch (rain if any slot rains, below only if
--   every slot is covered-and-below, otherwise unknown). A case no
--   longer ends while the extended band still forecasts heavy rain,
--   and unknown coverage still never counts as dry.
-- * versions.detail_state keeps its existing detailed-band-only
--   meaning; versions.episode_state is additive. Rows written before
--   this migration have episode_state null, which never satisfies the
--   closure check, so pre-existing episodes cannot end early because
--   of the switch.
-- * The cursor contract is unchanged: the caller still advances one
--   detailed-band base per ingest and every batch still carries both
--   bands for that base. A valid time stays inside some band's window
--   across consecutive bases (+60 down to +5 in 5-minute steps), so an
--   extended frame that arrives late for one base is re-covered under
--   the next base instead of being dropped.

alter table public.national_rain_case_versions
  add column episode_state text check (episode_state in ('rain','below','unknown'));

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
  delete from public.national_rain_case_versions v using public.national_rain_cases c
    where v.slug = c.slug and c.details_expire_at <= now() and not c.permanent;
  select base_time into last_ingested from public.national_rain_case_cursor where id;
  if last_ingested >= p_base then return false; end if;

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
