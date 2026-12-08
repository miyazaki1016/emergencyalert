-- 線状降水帯直前予測 (case #447): the current-state table gains the
-- senjo_forecast category. 直前予測 telegrams (VPBS50) carry
-- sub-prefecture areas; their rows lapse three hours after the
-- latest telegram (handled in the fold/purge, not in this schema).

alter table public.jma_emergency_current
  drop constraint if exists jma_emergency_current_category_check;
alter table public.jma_emergency_current
  add constraint jma_emergency_current_category_check
  check (category in ('weather', 'tsunami', 'sediment', 'river_flood', 'senjo_forecast'));
