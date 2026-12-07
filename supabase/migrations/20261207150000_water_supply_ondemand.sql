-- Water-supply points, on-demand coverage (case #442): unlike shelters
-- there is no nationwide published dataset for 給水拠点, so coverage
-- grows from use. A municipality row appears in water_supply_coverage
-- the first time someone searches from that area (status 'collecting');
-- the collector script fills water_supply_points from the official
-- source registered for the area and flips the row to 'ready'.
-- Source values are stored verbatim with their provenance; a location
-- itself is never stored, only the municipality code.

create table public.water_supply_points (
  id bigint generated always as identity primary key,
  municipality_code text not null,
  name text not null,
  type text not null default '',
  address text not null default '',
  lat double precision not null,
  lon double precision not null,
  source_url text not null,
  source_label text not null,
  retrieved_at date not null,
  created_at timestamptz not null default now(),
  unique (municipality_code, name, address)
);

create index water_supply_points_municipality_idx
  on public.water_supply_points (municipality_code);

create table public.water_supply_coverage (
  municipality_code text primary key,
  status text not null check (status in ('collecting', 'ready', 'needs_source')),
  source_url text,
  source_label text,
  last_fetched_at timestamptz,
  requested_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.water_supply_points enable row level security;
alter table public.water_supply_coverage enable row level security;
