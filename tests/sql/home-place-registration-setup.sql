-- Disposable Postgres fixture only; mirrors 2026-12-28 read-only schema.
-- Roles are cluster-wide; earlier isolated CI fixtures may already create them.
DO $$ BEGIN
 IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
 IF NOT EXISTS(SELECT FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon NOLOGIN; END IF;
 IF EXISTS(SELECT FROM pg_roles WHERE rolname IN ('authenticated','anon') AND (rolsuper OR rolbypassrls)) THEN
   RAISE EXCEPTION 'unsafe test role';
 END IF;
END $$;
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT NULLIF(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
GRANT USAGE ON SCHEMA auth TO authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated;
CREATE TABLE public.watch_targets(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 label text NOT NULL CHECK(char_length(btrim(label)) BETWEEN 1 AND 30),
 latitude double precision NOT NULL CHECK(latitude BETWEEN -90 AND 90),
 longitude double precision NOT NULL CHECK(longitude BETWEEN -180 AND 180),
 display_name text,display_address text,
 location_source text NOT NULL CHECK(location_source IN ('CURRENT_LOCATION','SEARCH','MAP')),
 enabled boolean NOT NULL DEFAULT true,notifications_enabled boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX watch_targets_owner_id_idx ON public.watch_targets(owner_id);
CREATE INDEX watch_targets_enabled_idx ON public.watch_targets(enabled) WHERE enabled=true;
ALTER TABLE public.watch_targets ENABLE ROW LEVEL SECURITY;
CREATE POLICY watch_targets_select_own ON public.watch_targets FOR SELECT TO authenticated USING((select auth.uid())=owner_id);
CREATE POLICY watch_targets_insert_own ON public.watch_targets FOR INSERT TO authenticated WITH CHECK((select auth.uid())=owner_id);
CREATE POLICY watch_targets_update_own ON public.watch_targets FOR UPDATE TO authenticated USING((select auth.uid())=owner_id) WITH CHECK((select auth.uid())=owner_id);
CREATE POLICY watch_targets_delete_own ON public.watch_targets FOR DELETE TO authenticated USING((select auth.uid())=owner_id);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.watch_targets TO authenticated;
INSERT INTO auth.users VALUES ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
INSERT INTO public.watch_targets(id,owner_id,label,latitude,longitude,location_source,enabled,notifications_enabled) VALUES
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','既存ON',35,139,'MAP',true,true),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','11111111-1111-4111-8111-111111111111','既存休止',36,139,'MAP',false,true),
 ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','11111111-1111-4111-8111-111111111111','既存通知OFF',37,139,'MAP',true,false),
 ('dddddddd-dddd-4ddd-8ddd-dddddddddddd','22222222-2222-4222-8222-222222222222','別本人',38,139,'MAP',true,true);
