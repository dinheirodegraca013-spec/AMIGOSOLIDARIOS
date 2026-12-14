-- This helper is invoked by its PostgreSQL event trigger, not by the Data API.
-- Keep owner execution and remove public/client API execution if the managed
-- helper exists in this target. Local projects without the helper remain valid.
DO $migration$
DECLARE
  target_function regprocedure := to_regprocedure('public.rls_auto_enable()');
BEGIN
  IF target_function IS NOT NULL THEN
    EXECUTE 'REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated, service_role';

    IF has_function_privilege('anon', target_function, 'EXECUTE')
      OR has_function_privilege('authenticated', target_function, 'EXECUTE')
      OR has_function_privilege('service_role', target_function, 'EXECUTE') THEN
      RAISE EXCEPTION 'API roles must not execute public.rls_auto_enable()';
    END IF;

    IF NOT has_function_privilege('postgres', target_function, 'EXECUTE') THEN
      RAISE EXCEPTION 'postgres must retain execute permission on public.rls_auto_enable()';
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_event_trigger
      WHERE evtfoid = target_function
        AND evtenabled <> 'D'
    ) THEN
      RAISE EXCEPTION 'public.rls_auto_enable() must remain attached to an enabled event trigger';
    END IF;
  END IF;
END
$migration$;
