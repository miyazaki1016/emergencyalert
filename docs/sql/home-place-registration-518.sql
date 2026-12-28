-- #518: candidate for isolated verification ONLY. Not a migration, do not apply to production.
-- Both writers must use this contract before claiming cross-route duplicate safety.
CREATE OR REPLACE FUNCTION public.register_shared_watch_target(
 p_label text, p_latitude double precision, p_longitude double precision,
 p_display_name text, p_display_address text, p_location_source text, p_purpose text
)
RETURNS TABLE(id uuid,label text,latitude double precision,longitude double precision,
 enabled boolean,notifications_enabled boolean,created boolean)
LANGUAGE plpgsql VOLATILE SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
 caller uuid := auth.uid();
 existing public.watch_targets%ROWTYPE;
 start_watch boolean;
BEGIN
 IF caller IS NULL THEN RAISE EXCEPTION 'authentication required' USING ERRCODE='42501'; END IF;
 IF current_setting('transaction_isolation') <> 'read committed' THEN
   RAISE EXCEPTION 'read committed required' USING ERRCODE='25001';
 END IF;
 IF p_label IS NULL OR char_length(btrim(p_label)) NOT BETWEEN 1 AND 30
    OR p_latitude IS NULL OR p_latitude NOT BETWEEN -90 AND 90
    OR p_longitude IS NULL OR p_longitude NOT BETWEEN -180 AND 180
    OR p_location_source IS NULL OR p_location_source NOT IN ('CURRENT_LOCATION','SEARCH','MAP')
    OR p_purpose IS NULL OR p_purpose NOT IN ('DISPLAY_ONLY','START_WATCH') THEN
   RAISE EXCEPTION 'invalid place' USING ERRCODE='22023';
 END IF;
 start_watch := p_purpose = 'START_WATCH';
 -- Serialize both explicit registration modes for this owner; no update-on-conflict.
 PERFORM pg_advisory_xact_lock(hashtextextended('register_shared_watch_target:' || caller::text,0));
 SELECT w.* INTO existing FROM public.watch_targets w
 WHERE w.owner_id=caller
   AND sqrt(power((w.latitude-p_latitude)*111320,2)+power((w.longitude-p_longitude)*111320*cos(radians(p_latitude)),2))<=50
 ORDER BY sqrt(power((w.latitude-p_latitude)*111320,2)+power((w.longitude-p_longitude)*111320*cos(radians(p_latitude)),2)),w.created_at,w.id
 LIMIT 1;
 IF FOUND THEN
   -- Existing settings are immutable along this path, even for START_WATCH.
   RETURN QUERY SELECT existing.id,existing.label,existing.latitude,existing.longitude,existing.enabled,existing.notifications_enabled,false;
   RETURN;
 END IF;
 INSERT INTO public.watch_targets AS w(owner_id,label,latitude,longitude,display_name,display_address,location_source,enabled,notifications_enabled)
 VALUES(caller,btrim(p_label),p_latitude,p_longitude,p_display_name,p_display_address,p_location_source,start_watch,start_watch)
 RETURNING w.* INTO existing;
 IF existing.owner_id<>caller OR existing.enabled IS DISTINCT FROM start_watch
    OR existing.notifications_enabled IS DISTINCT FROM start_watch THEN
   RAISE EXCEPTION 'registration state mismatch' USING ERRCODE='23514';
 END IF;
 RETURN QUERY SELECT existing.id,existing.label,existing.latitude,existing.longitude,existing.enabled,existing.notifications_enabled,true;
END
$$;
REVOKE ALL ON FUNCTION public.register_shared_watch_target(text,double precision,double precision,text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_shared_watch_target(text,double precision,double precision,text,text,text,text) TO authenticated;
