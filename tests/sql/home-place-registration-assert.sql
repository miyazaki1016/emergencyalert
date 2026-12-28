SET ROLE authenticated;
SET request.jwt.claim.sub='11111111-1111-4111-8111-111111111111';
DO $$
DECLARE r record; added uuid; blocked boolean;
BEGIN
 SELECT * INTO r FROM public.register_shared_watch_target('変更しない',35,139,NULL,NULL,'MAP','DISPLAY_ONLY');
 IF r.id<>'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' OR r.created OR NOT r.enabled OR NOT r.notifications_enabled OR r.label<>'既存ON' THEN RAISE EXCEPTION 'existing active changed'; END IF;
 SELECT * INTO r FROM public.register_shared_watch_target('変更しない',36,139,NULL,NULL,'MAP','DISPLAY_ONLY');
 IF r.created OR r.enabled OR NOT r.notifications_enabled THEN RAISE EXCEPTION 'existing paused changed'; END IF;
 SELECT * INTO r FROM public.register_shared_watch_target('変更しない',37,139,NULL,NULL,'MAP','DISPLAY_ONLY');
 IF r.created OR NOT r.enabled OR r.notifications_enabled THEN RAISE EXCEPTION 'existing muted changed'; END IF;
 SELECT * INTO r FROM public.register_shared_watch_target('表示専用',38,139,NULL,NULL,'CURRENT_LOCATION','DISPLAY_ONLY');
 IF NOT r.created OR r.enabled OR r.notifications_enabled OR r.id='dddddddd-dddd-4ddd-8ddd-dddddddddddd' THEN RAISE EXCEPTION 'display or isolation failed'; END IF;
 added:=r.id;
 SELECT * INTO r FROM public.register_shared_watch_target('再登録',38.0002,139,NULL,NULL,'MAP','DISPLAY_ONLY');
 IF r.created OR r.id<>added OR r.label<>'表示専用' THEN RAISE EXCEPTION 'duplicate failed'; END IF;
 SELECT * INTO r FROM public.register_shared_watch_target('開始しない',38,139,NULL,NULL,'MAP','START_WATCH');
 IF r.created OR r.id<>added OR r.enabled OR r.notifications_enabled THEN RAISE EXCEPTION 'duplicate auto-activated'; END IF;
 SELECT * INTO r FROM public.register_shared_watch_target('明示見張り',39,139,NULL,NULL,'SEARCH','START_WATCH');
 IF NOT r.created OR NOT r.enabled OR NOT r.notifications_enabled THEN RAISE EXCEPTION 'legacy purpose differs'; END IF;
 IF (SELECT count(*) FROM public.watch_targets WHERE id='dddddddd-dddd-4ddd-8ddd-dddddddddddd')<>0 THEN RAISE EXCEPTION 'owner leak'; END IF;
 blocked:=false;BEGIN PERFORM public.register_shared_watch_target('bad','NaN'::float8,139,NULL,NULL,'MAP','DISPLAY_ONLY'); EXCEPTION WHEN invalid_parameter_value THEN blocked:=true; END;
 IF NOT blocked THEN RAISE EXCEPTION 'NaN accepted'; END IF;
 blocked:=false;BEGIN PERFORM public.register_shared_watch_target('bad',35,139,NULL,NULL,'MAP','anything'); EXCEPTION WHEN invalid_parameter_value THEN blocked:=true; END;
 IF NOT blocked THEN RAISE EXCEPTION 'invalid purpose accepted'; END IF;
 blocked:=false;BEGIN PERFORM public.register_shared_watch_target('  ',35,139,NULL,NULL,'MAP','DISPLAY_ONLY'); EXCEPTION WHEN invalid_parameter_value THEN blocked:=true; END;
 IF NOT blocked THEN RAISE EXCEPTION 'invalid label accepted'; END IF;
END $$;
SET request.jwt.claim.sub='';
DO $$BEGIN
 BEGIN PERFORM public.register_shared_watch_target('bad',35,139,NULL,NULL,'MAP','DISPLAY_ONLY'); RAISE EXCEPTION 'no auth accepted';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
DO $$ BEGIN
 IF has_function_privilege('anon','public.register_shared_watch_target(text,double precision,double precision,text,text,text,text)','EXECUTE') THEN RAISE EXCEPTION 'anon can execute'; END IF;
 IF (SELECT count(*) FROM public.watch_targets WHERE (id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' AND enabled AND notifications_enabled) OR
 (id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' AND NOT enabled AND notifications_enabled) OR
 (id='cccccccc-cccc-4ccc-8ccc-cccccccccccc' AND enabled AND NOT notifications_enabled) OR
 (id='dddddddd-dddd-4ddd-8ddd-dddddddddddd' AND enabled AND notifications_enabled))<>4 THEN RAISE EXCEPTION 'existing flags changed'; END IF;
 IF (SELECT count(*) FROM public.watch_targets WHERE label='表示専用' AND NOT enabled AND NOT notifications_enabled)<>1 THEN RAISE EXCEPTION 'display persistence failed'; END IF;
END $$;
