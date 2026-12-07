-- Emergency Mode capture expansion (case #431): the current-state table
-- grows from the Phase 1 pair (heavy-rain special warnings, tsunami) to
-- every disaster-level warning — all 警報 kinds, sediment-disaster
-- alerts and river-flood warnings at 氾濫警戒情報 and above. A
-- municipality can now carry several kinds at once, so the primary key
-- gains kind_name.

update public.jma_emergency_current
set category = 'weather'
where category = 'heavy_rain_special';

alter table public.jma_emergency_current
  drop constraint if exists jma_emergency_current_category_check;
alter table public.jma_emergency_current
  add constraint jma_emergency_current_category_check
  check (category in ('weather', 'tsunami', 'sediment', 'river_flood'));

alter table public.jma_emergency_current
  drop constraint if exists jma_emergency_current_pkey;
alter table public.jma_emergency_current
  add primary key (category, area_code, kind_name);
