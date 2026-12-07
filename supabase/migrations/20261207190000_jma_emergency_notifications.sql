-- Emergency Mode notifications (case #448): the notified ledger for
-- face (level 5) / band (level 4) items. The emergency-notify Edge
-- Function records each current-state item the first time it is seen
-- at a notifying tier; an item already in the ledger never sends
-- again while it stays in effect. Rows are deleted when the item
-- leaves the current face/band state, so a genuinely new occurrence
-- notifies again. notified_at stays null when no watch target matched
-- (the item was seen, nobody was sent to).
create table public.jma_emergency_notifications (
  item_key text primary key,
  category text not null,
  area_code text not null,
  area_name text not null,
  kind_name text not null,
  tier text not null check (tier in ('face', 'band')),
  first_seen_at timestamptz not null,
  notified_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.jma_emergency_notifications enable row level security;
revoke all on public.jma_emergency_notifications from public, anon, authenticated;
