begin;
\ir ../../supabase/migrations/20261127070000_national_rain_cases.sql
\ir ../../supabase/migrations/20261128040000_national_rain_case_local_coverage.sql
\ir ../../supabase/migrations/20261201090000_national_rain_case_extended_band.sql
\ir ../../supabase/migrations/20261225170258_national_rain_case_cleanup_separate.sql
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
  removed integer;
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
  if (select count(*) from public.national_rain_case_versions where slug=s) <> 3 then
    raise exception 'ingest must not delete expired detail versions';
  end if;
  removed := public.purge_expired_national_rain_case_versions(2);
  if removed <> 2
     or (select count(*) from public.national_rain_case_versions where slug=s) <> 1 then
    raise exception 'bounded cleanup failed';
  end if;
  if public.purge_expired_national_rain_case_versions(2) <> 1 then
    raise exception 'second bounded batch failed';
  end if;
  if exists (select 1 from public.national_rain_case_versions where slug=s)
     or not exists (select 1 from public.national_rain_cases where slug=s)
     or not exists (select 1 from public.national_rain_case_versions where slug='17384-20261125-2105') then raise exception 'retention layers failed'; end if;
  if public.purge_expired_national_rain_case_versions(2) <> 0
     or has_function_privilege('anon', 'public.purge_expired_national_rain_case_versions(integer)', 'execute')
     or has_function_privilege('authenticated', 'public.purge_expired_national_rain_case_versions(integer)', 'execute')
     or not has_function_privilege('service_role', 'public.purge_expired_national_rain_case_versions(integer)', 'execute') then
    raise exception 'cleanup idempotency or RPC privileges incorrect';
  end if;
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

-- #506: force maintenance to fail inside the deletion operation. A later
-- ingest still creates a new case and advances the cursor; no DELETE occurs.
insert into public.national_rain_cases
  (slug, municipality_code, prefecture, municipality, first_base, first_valid_time, last_base, peak_tier,
   peak_valid_time, status, ended_at, details_expire_at)
values
  ('99991-20261201-0000','99991','試験県','期限切れ',now()-interval '10 days',now()-interval '10 days',now()-interval '10 days',30,now()-interval '10 days','ended',now()-interval '9 days',now()-interval '2 days'),
  ('99992-20261201-0000','99992','試験県','未期限',now()-interval '1 day',now()-interval '1 day',now()-interval '1 day',30,now()-interval '1 day','ended',now()-interval '1 day',now()+interval '6 days'),
  ('99993-20261201-0000','99993','試験県','永久',now()-interval '10 days',now()-interval '10 days',now()-interval '10 days',50,now()-interval '10 days','ended',now()-interval '9 days',now()-interval '2 days');
insert into public.national_rain_case_versions (slug, base_time, detail_state, episode_state, slots)
select slug, first_base, 'below', 'below', '[]'::jsonb
from public.national_rain_cases where slug in ('99991-20261201-0000','99992-20261201-0000','99993-20261201-0000');

create function public.test_case_cleanup_failure_506() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'injected cleanup failure' using errcode='57014';
end;
$$;
create trigger test_case_cleanup_failure_506 before delete on public.national_rain_case_versions
  for each row execute function public.test_case_cleanup_failure_506();

do $$
declare
  b timestamptz := (select base_time+interval '5 minutes' from public.national_rain_case_cursor where id);
  s text := '99994-'||to_char(b at time zone 'Asia/Tokyo','YYYYMMDD-HH24MI');
  p jsonb := jsonb_build_array(jsonb_build_object('band','detail',
    'validTime',to_char((b+interval '5 minutes') at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'complete',true,'municipalities',jsonb_build_array(jsonb_build_object(
      'code','99994','prefecture','試験県','municipality','新規',
      'minimumMmPerHour',80,'basetime',to_char(b at time zone 'UTC','YYYYMMDDHH24MISS')))));
  failed boolean := false;
  ingested boolean;
begin
  begin
    perform public.purge_expired_national_rain_case_versions(1);
  exception when sqlstate '57014' then
    failed := true;
  end;
  if not failed then raise exception 'cleanup failure was not injected'; end if;
  ingested := public.ingest_national_rain_case_version(b,p);
  if not ingested
     or not exists (select 1 from public.national_rain_cases where slug=s and status='forecast' and peak_tier=80)
     or not exists (select 1 from public.national_rain_case_versions where slug=s and base_time=b)
     or (select base_time from public.national_rain_case_cursor where id) <> b then
    raise exception 'failed cleanup blocked new case/cursor';
  end if;
  if not exists (select 1 from public.national_rain_case_versions where slug='99991-20261201-0000') then
    raise exception 'failed cleanup lost data';
  end if;
end $$;
drop trigger test_case_cleanup_failure_506 on public.national_rain_case_versions;
drop function public.test_case_cleanup_failure_506();
do $$
begin
  -- The cleanup batch may also remove other expired records from preceding
  -- historical fixtures. Repeated small batches must preserve these.
  while public.purge_expired_national_rain_case_versions(2) > 0 loop end loop;
  if exists (select 1 from public.national_rain_case_versions where slug='99991-20261201-0000')
    or not exists (select 1 from public.national_rain_cases where slug='99991-20261201-0000')
    or not exists (select 1 from public.national_rain_case_versions where slug='99992-20261201-0000')
    or not exists (select 1 from public.national_rain_case_versions where slug='99993-20261201-0000') then
    raise exception 'cleanup removed protected data or failed to remove expired version';
  end if;
end $$;


-- Replay the six municipalities from the owner's 00:29 report (the source
-- IDs and 80 mm/h tier were verified in the stored 00:25 forecast). This is
-- an isolated regression fixture, not a production backfill.
do $$
declare
  b timestamptz := '2026-12-25 15:25:00Z';
  p jsonb;
  candidates jsonb := '[
    {"code":"15216","prefecture":"新潟県","municipality":"糸魚川市"},
    {"code":"15222","prefecture":"新潟県","municipality":"上越市"},
    {"code":"02208","prefecture":"青森県","municipality":"むつ市"},
    {"code":"02426","prefecture":"青森県","municipality":"佐井村"},
    {"code":"16204","prefecture":"富山県","municipality":"魚津市"},
    {"code":"16207","prefecture":"富山県","municipality":"黒部市"}]'::jsonb;
begin
  select jsonb_build_array(jsonb_build_object('band','detail',
    'validTime','2026-12-25T15:30:00Z','complete',true,
    'municipalities',jsonb_agg(c||jsonb_build_object('minimumMmPerHour',80,
      'basetime','20261225152500')))) into p
    from jsonb_array_elements(candidates) c;
  if not public.ingest_national_rain_case_version(b,p) then raise exception 'six-area ingest rejected'; end if;
  if (select count(*) from public.national_rain_cases
      where municipality_code in ('15216','15222','02208','02426','16204','16207')
        and first_base=b and last_base=b and peak_tier=80 and status='forecast') <> 6
     or (select count(*) from public.national_rain_case_versions v join public.national_rain_cases c using(slug)
        where c.first_base=b and v.base_time=b and c.municipality_code in ('15216','15222','02208','02426','16204','16207')) <> 6
     or (select base_time from public.national_rain_case_cursor where id) <> b then
    raise exception 'six-area case/version/cursor replay failed';
  end if;
end $$;


-- Missing data longer than the maximum forecast horizon cannot be
-- interpreted as continuing or ending rain. Preserve the old open record as
-- interrupted and create a new case using the fresh forecast's own slug.
do $$
declare
  b timestamptz := '2026-12-26 03:30Z';
  new_slug text := '15216-20261226-1230';
  old_slug text := '15216-20261226-0025';
  p jsonb := '[{"band":"detail","validTime":"2026-12-26T03:35:00Z","complete":true,"municipalities":[
    {"code":"15216","prefecture":"新潟県","municipality":"糸魚川市","minimumMmPerHour":80,"basetime":"20261226033000"}]}]';
begin
  if not public.ingest_national_rain_case_version(b,p) then raise exception 'fresh ingest after gap rejected'; end if;
  if not exists (select 1 from public.national_rain_cases
      where slug=old_slug and status='interrupted' and ended_at is null and details_expire_at is null
        and last_base='2026-12-25 15:25Z')
     or not exists (select 1 from public.national_rain_cases
      where slug=new_slug and status='forecast' and first_base=b and last_base=b)
     or not exists (select 1 from public.national_rain_case_versions where slug=old_slug and base_time='2026-12-25 15:25Z') then
    raise exception 'gap joined unrelated rain or fabricated closure';
  end if;
  begin
    perform public.verify_national_rain_case(old_slug,'fixture','{}'::jsonb);
    raise exception 'interrupted case verified';
  exception when others then
    if SQLERRM <> 'invalid case verification' then raise; end if;
  end;
end $$;

rollback;
