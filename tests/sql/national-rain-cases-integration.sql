begin;
\ir ../../supabase/migrations/20261127070000_national_rain_cases.sql
\ir ../../supabase/migrations/20261128040000_national_rain_case_local_coverage.sql
\ir ../../supabase/migrations/20261201090000_national_rain_case_extended_band.sql
do $$
declare
  base timestamptz := '2026-11-25 12:05Z';
  values_tier int[] := array[30,30,30,50,50,30,30,80,50,80,80,30];
  i integer;
  p jsonb;
  s text := '17384-20261125-2105';
  first_target text := '2026-11-25T12:10:00.000Z';
begin
  for i in 0..11 loop
    p := jsonb_build_array(jsonb_build_object(
      'band','detail','validTime',to_char((base + (i+1)*interval '5 minutes') at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS".000Z"'),
      'complete',true,'tileCoverage','[]'::jsonb,
      'municipalities',jsonb_build_array(jsonb_build_object('code','17384','prefecture','石川県',
        'municipality','志賀町','minimumMmPerHour',values_tier[i+1],
        'basetime',to_char((base+i*interval '5 minutes') at time zone 'UTC','YYYYMMDDHH24MISS')))
    ));
    if not public.ingest_national_rain_case_version(base+i*interval '5 minutes', p) then raise exception 'new batch rejected'; end if;
    if public.ingest_national_rain_case_version(base+i*interval '5 minutes', p) then raise exception 'duplicate accepted'; end if;
  end loop;
  if (select count(*) from public.national_rain_cases) <> 1 or
     (select count(*) from public.national_rain_case_versions where slug=s) <> 12 or
     not exists (select 1 from public.national_rain_cases where slug=s and permanent and peak_tier=80) then
    raise exception 'Shika progression/uniqueness failed';
  end if;

  for i in 12..16 loop
    p := jsonb_build_array(jsonb_build_object('band','detail',
      'validTime',to_char((base+(i+1)*interval '5 minutes') at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS".000Z"'),
      'complete',i<>13,'municipalities','[]'::jsonb));
    if i=15 then
      p := jsonb_set(p, '{0,municipalities}', jsonb_build_array(jsonb_build_object('code','17384','prefecture','石川県',
        'municipality','志賀町','minimumMmPerHour',30,
        'basetime',to_char((base+i*interval '5 minutes') at time zone 'UTC','YYYYMMDDHH24MISS'))));
    end if;
    perform public.ingest_national_rain_case_version(base+i*interval '5 minutes',p);
    if not exists (select 1 from public.national_rain_cases where slug=s and status='forecast') then
      raise exception 'unknown or intervening rain ended the case';
    end if;
  end loop;

  perform public.ingest_national_rain_case_version(base+17*interval '5 minutes',
    jsonb_build_array(jsonb_build_object('band','detail','validTime','2026-11-25T13:35:00.000Z','complete',true,'municipalities','[]'::jsonb)));
  if not exists (select 1 from public.national_rain_cases where slug=s and status='ended' and details_expire_at is null) then
    raise exception 'two dry versions did not end the permanent case';
  end if;
  perform public.verify_national_rain_case(s,'Municipal radar maximum (isolated fixture)',
    jsonb_build_object(first_target,30));
  if not exists (select 1 from public.national_rain_cases where slug=s and status='verified'
    and (verification_summary->>'match')::int=1 and (verification_summary->>'unknown')::int>0) then
    raise exception 'verification did not preserve unknown and matched observations';
  end if;
end $$;

do $$
declare
  b timestamptz := '2026-11-26 01:00Z';
  s text := '12207-20261126-1000';
  p jsonb;
  i integer;
begin
  p := jsonb_build_array(jsonb_build_object('band','detail','validTime','2026-11-26T01:05:00.000Z',
    'complete',true,'municipalities',jsonb_build_array(jsonb_build_object(
      'code','12207','prefecture','千葉県','municipality','松戸市','minimumMmPerHour',30,'basetime','20261126010000'))));
  perform public.ingest_national_rain_case_version(b,p);
  for i in 1..2 loop
    perform public.ingest_national_rain_case_version(b+i*interval '5 minutes',
      jsonb_build_array(jsonb_build_object('band','detail','validTime','2026-11-26T01:20:00.000Z','complete',true,'municipalities','[]'::jsonb)));
  end loop;
  if not exists (select 1 from public.national_rain_cases where slug=s and status='ended'
      and not permanent and details_expire_at=ended_at+interval '7 days') then raise exception 'retention not assigned'; end if;
  update public.national_rain_cases set details_expire_at=now()-interval '1 minute' where slug=s;
  perform public.ingest_national_rain_case_version(b+interval '10 minutes',
    jsonb_build_array(jsonb_build_object('band','detail','validTime','2026-11-26T01:20:00.000Z','complete',true,'municipalities','[]'::jsonb)));
  if exists (select 1 from public.national_rain_case_versions where slug=s)
     or not exists (select 1 from public.national_rain_cases where slug=s)
     or not exists (select 1 from public.national_rain_case_versions where slug='17384-20261125-2105') then raise exception 'retention layers failed'; end if;
  if has_table_privilege('anon', 'public.national_rain_cases', 'select')
     or has_function_privilege('authenticated', 'public.ingest_national_rain_case_version(timestamptz,jsonb)', 'execute')
     or not has_function_privilege('service_role', 'public.verify_national_rain_case(text,text,jsonb)', 'execute') then
    raise exception 'case privileges are incorrect';
  end if;
end $$;

do $$
declare
  b timestamptz := '2026-11-28 02:00Z';
  covered_case text := '16205-20261128-1100';
  uncovered_case text := '01202-20261128-1100';
  local_dry jsonb := '[{"band":"detail","validTime":"2026-11-28T02:25:00Z","complete":false,"completeMunicipalities":["16205"],"municipalities":[]}]';
  unavailable jsonb := '[{"band":"detail","validTime":"2026-11-28T02:25:00Z","complete":true,"completeMunicipalities":[],"municipalities":[]}]';
begin
  perform public.ingest_national_rain_case_version(b, '[{"band":"detail","validTime":"2026-11-28T02:05:00Z","complete":false,"completeMunicipalities":[],"municipalities":[
    {"code":"16205","prefecture":"富山県","municipality":"氷見市","minimumMmPerHour":80,"basetime":"20261128020000"},
    {"code":"01202","prefecture":"北海道","municipality":"函館市","minimumMmPerHour":50,"basetime":"20261128020000"}]}]');
  perform public.ingest_national_rain_case_version(b+interval '5 minutes', local_dry);
  if not exists (select 1 from public.national_rain_case_versions where slug=covered_case and base_time=b+interval '5 minutes' and detail_state='below')
    or not exists (select 1 from public.national_rain_case_versions where slug=uncovered_case and base_time=b+interval '5 minutes' and detail_state='unknown') then
    raise exception 'municipal dry and unknown states were not separated';
  end if;
  perform public.ingest_national_rain_case_version(b+interval '10 minutes', unavailable);
  perform public.ingest_national_rain_case_version(b+interval '15 minutes', local_dry);
  if not exists (select 1 from public.national_rain_cases where slug=covered_case and status='forecast') then
    raise exception 'unavailable version incorrectly counted toward ending';
  end if;
  perform public.ingest_national_rain_case_version(b+interval '20 minutes', local_dry);
  if not exists (select 1 from public.national_rain_cases where slug=covered_case and status='ended')
    or not exists (select 1 from public.national_rain_cases where slug=uncovered_case and status='forecast') then
    raise exception 'ending was not limited to the municipality with two covered dry versions';
  end if;
end $$;

-- Case #386: an episode that exists only in the extended band still
-- opens a case, keeps its slug when its valid times reach the detailed
-- band, and does not end while the extended band still forecasts rain.
do $$
declare
  e timestamptz := '2026-11-29 03:00Z';
  s text := '47201-20261129-1200';
  batch jsonb;
begin
  -- Extended-only rain at 30/50/80 opens one case per municipality.
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-29T03:05:00.000Z','complete',true,'municipalities','[]'::jsonb),
    jsonb_build_object('band','extended','validTime','2026-11-29T03:35:00.000Z','complete',true,
      'municipalities',jsonb_build_array(
        jsonb_build_object('code','47201','prefecture','沖縄県','municipality','那覇市','minimumMmPerHour',30,'basetime','20261129030000'),
        jsonb_build_object('code','46201','prefecture','鹿児島県','municipality','鹿児島市','minimumMmPerHour',50,'basetime','20261129030000'),
        jsonb_build_object('code','45201','prefecture','宮崎県','municipality','宮崎市','minimumMmPerHour',80,'basetime','20261129030000'))));
  if not public.ingest_national_rain_case_version(e, batch) then raise exception 'extended batch rejected'; end if;
  if not exists (select 1 from public.national_rain_cases where slug=s and peak_tier=30 and not permanent
      and status='forecast' and first_valid_time='2026-11-29 03:35Z')
    or not exists (select 1 from public.national_rain_cases where municipality_code='46201' and peak_tier=50 and permanent)
    or not exists (select 1 from public.national_rain_cases where municipality_code='45201' and peak_tier=80 and permanent)
    or not exists (select 1 from public.national_rain_case_versions where slug=s and base_time=e and episode_state='rain') then
    raise exception 'extended only did not open cases at every tier';
  end if;

  -- Still extended-only at the next base: same single case, same slug.
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-29T03:10:00.000Z','complete',true,'municipalities','[]'::jsonb),
    jsonb_build_object('band','extended','validTime','2026-11-29T03:40:00.000Z','complete',true,
      'municipalities',jsonb_build_array(jsonb_build_object('code','47201','prefecture','沖縄県','municipality','那覇市','minimumMmPerHour',30,'basetime','20261129030500'))));
  perform public.ingest_national_rain_case_version(e + interval '5 minutes', batch);
  if (select count(*) from public.national_rain_cases where municipality_code='47201') <> 1 then
    raise exception 'extended continuation duplicated the case';
  end if;

  -- The same valid time reaches the detailed band: slug does not change.
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-29T03:35:00.000Z','complete',true,
      'municipalities',jsonb_build_array(jsonb_build_object('code','47201','prefecture','沖縄県','municipality','那覇市','minimumMmPerHour',30,'basetime','20261129031000'))),
    jsonb_build_object('band','extended','validTime','2026-11-29T03:45:00.000Z','complete',true,'municipalities','[]'::jsonb));
  perform public.ingest_national_rain_case_version(e + interval '10 minutes', batch);
  if (select count(*) from public.national_rain_cases where municipality_code='47201') <> 1
    or not exists (select 1 from public.national_rain_case_versions where slug=s
      and base_time=e + interval '10 minutes' and detail_state='rain' and episode_state='rain') then
    raise exception 'band transition changed the episode';
  end if;

  -- Detailed band dry but extended band still raining: no closure, and
  -- detail_state keeps its detailed-band-only meaning while
  -- episode_state carries the all-band state that drives closure.
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-29T03:20:00.000Z','complete',true,'municipalities','[]'::jsonb),
    jsonb_build_object('band','extended','validTime','2026-11-29T03:50:00.000Z','complete',true,
      'municipalities',jsonb_build_array(jsonb_build_object('code','47201','prefecture','沖縄県','municipality','那覇市','minimumMmPerHour',50,'basetime','20261129031500'))));
  perform public.ingest_national_rain_case_version(e + interval '15 minutes', batch);
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-29T03:25:00.000Z','complete',true,'municipalities','[]'::jsonb),
    jsonb_build_object('band','extended','validTime','2026-11-29T03:55:00.000Z','complete',true,
      'municipalities',jsonb_build_array(jsonb_build_object('code','47201','prefecture','沖縄県','municipality','那覇市','minimumMmPerHour',50,'basetime','20261129032000'))));
  perform public.ingest_national_rain_case_version(e + interval '20 minutes', batch);
  if not exists (select 1 from public.national_rain_cases where slug=s and status='forecast' and peak_tier=50)
    or not exists (select 1 from public.national_rain_case_versions where slug=s
      and base_time=e + interval '20 minutes' and detail_state='below' and episode_state='rain') then
    raise exception 'extended rain did not keep the case open';
  end if;

  -- Extended coverage unknown: the version must not count toward ending.
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-29T03:30:00.000Z','complete',true,'municipalities','[]'::jsonb),
    jsonb_build_object('band','extended','validTime','2026-11-29T04:00:00.000Z','complete',false,'completeMunicipalities','[]'::jsonb,'municipalities','[]'::jsonb));
  perform public.ingest_national_rain_case_version(e + interval '25 minutes', batch);
  if not exists (select 1 from public.national_rain_case_versions where slug=s
      and base_time=e + interval '25 minutes' and episode_state='unknown')
    or not exists (select 1 from public.national_rain_cases where slug=s and status='forecast') then
    raise exception 'unknown extended coverage counted as dry';
  end if;

  -- Two consecutive all-band below versions end the case.
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-29T03:35:00.000Z','complete',true,'municipalities','[]'::jsonb),
    jsonb_build_object('band','extended','validTime','2026-11-29T04:05:00.000Z','complete',true,'municipalities','[]'::jsonb));
  perform public.ingest_national_rain_case_version(e + interval '30 minutes', batch);
  if not exists (select 1 from public.national_rain_cases where slug=s and status='forecast') then
    raise exception 'a single all-band dry version ended the case';
  end if;
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-29T03:40:00.000Z','complete',true,'municipalities','[]'::jsonb),
    jsonb_build_object('band','extended','validTime','2026-11-29T04:10:00.000Z','complete',true,'municipalities','[]'::jsonb));
  perform public.ingest_national_rain_case_version(e + interval '35 minutes', batch);
  if not exists (select 1 from public.national_rain_cases where slug=s and status='ended' and permanent and details_expire_at is null) then
    raise exception 'two all-band dry versions did not end the case';
  end if;
end $$;

-- Case #386: an extended frame that arrives after its base was already
-- ingested is re-covered under the next base (the valid time is still
-- inside the extended window), and re-ingesting a base stays a no-op.
do $$
declare
  c timestamptz := '2026-11-30 00:00Z';
  batch jsonb;
begin
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-30T00:05:00.000Z','complete',true,'municipalities','[]'::jsonb),
    jsonb_build_object('band','extended','validTime','2026-11-30T00:35:00.000Z','complete',false,'completeMunicipalities','[]'::jsonb,'municipalities','[]'::jsonb));
  perform public.ingest_national_rain_case_version(c, batch);
  if exists (select 1 from public.national_rain_cases where municipality_code='13101') then
    raise exception 'an unavailable extended frame opened a case';
  end if;
  batch := jsonb_build_array(
    jsonb_build_object('band','detail','validTime','2026-11-30T00:10:00.000Z','complete',true,'municipalities','[]'::jsonb),
    jsonb_build_object('band','extended','validTime','2026-11-30T00:35:00.000Z','complete',true,
      'municipalities',jsonb_build_array(jsonb_build_object('code','13101','prefecture','東京都','municipality','千代田区','minimumMmPerHour',80,'basetime','20261130000500'))));
  if not public.ingest_national_rain_case_version(c + interval '5 minutes', batch) then
    raise exception 'late extended batch rejected';
  end if;
  if public.ingest_national_rain_case_version(c + interval '5 minutes', batch) then
    raise exception 'duplicate late batch accepted';
  end if;
  if (select count(*) from public.national_rain_cases where municipality_code='13101') <> 1
    or not exists (select 1 from public.national_rain_cases where slug='13101-20261130-0905' and peak_tier=80 and permanent and status='forecast') then
    raise exception 'late extended arrival did not open exactly one case';
  end if;
end $$;
\ir ../../supabase/migrations/20261203083000_national_rain_observation_cache.sql
do $$
begin
 perform public.save_national_rain_observation('17384','2026-11-25 12:10Z','test',null);
 perform public.save_national_rain_observation('17384','2026-11-25 12:10Z','test',0::smallint);
 perform public.save_national_rain_observation('17384','2026-11-25 12:10Z','test',null);
 perform public.save_national_rain_observation('17384','2026-11-25 12:10Z','test',80::smallint);
 perform public.save_national_rain_observation('17384','2026-11-25 12:10Z','other',30::smallint);
 if (select count(*) from public.national_rain_observation_cache) <> 2 or
 not exists(select 1 from public.national_rain_observation_cache where analysis_version='test' and tier=0)
 then raise exception 'observation cache success protection failed'; end if;
 if has_table_privilege('anon','public.national_rain_observation_cache','SELECT') or
 has_function_privilege('authenticated','public.save_national_rain_observation(text,timestamptz,text,smallint)','EXECUTE')
 then raise exception 'observation cache authorization failed'; end if;
end $$;

rollback;
