-- 気象防災速報（短時間大雪）(case #474): the current-state table
-- gains the snow_flash category. Snow-flash telegrams (VPFJ50)
-- carry a single prefecture area; their rows lapse six hours
-- after the latest telegram (handled in the fold/purge, not in
-- this schema).

alter table public.jma_emergency_current
  drop constraint if exists jma_emergency_current_category_check;
alter table public.jma_emergency_current
  add constraint jma_emergency_current_category_check
  check (category in ('weather', 'tsunami', 'sediment', 'river_flood', 'senjo_forecast', 'snow_flash'));
