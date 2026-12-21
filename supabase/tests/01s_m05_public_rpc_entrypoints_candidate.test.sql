BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(6);

SELECT ok(
  to_regprocedure('public.sigs_reception_visit_create(uuid,uuid)') IS NOT NULL,
  'M05 check-in has a public PostgREST entry point'
);
SELECT ok(
  to_regprocedure('public.sigs_reception_visit_checkout(uuid,uuid)') IS NOT NULL,
  'M05 check-out has a public PostgREST entry point'
);
SELECT ok(
  (SELECT prosecdef AND EXISTS (
    SELECT 1 FROM unnest(proconfig) AS setting
    WHERE setting LIKE 'search_path=%'
  ) FROM pg_proc
   WHERE oid = 'public.sigs_reception_visit_create(uuid,uuid)'::regprocedure),
  'check-in wrapper is SECURITY DEFINER with a fixed search path'
);
SELECT ok(
  (SELECT prosecdef AND EXISTS (
    SELECT 1 FROM unnest(proconfig) AS setting
    WHERE setting LIKE 'search_path=%'
  ) FROM pg_proc
   WHERE oid = 'public.sigs_reception_visit_checkout(uuid,uuid)'::regprocedure),
  'check-out wrapper is SECURITY DEFINER with a fixed search path'
);
SELECT ok(
  NOT has_function_privilege('anon','public.sigs_reception_visit_create(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_reception_visit_create(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_reception_visit_create(uuid,uuid)','EXECUTE'),
  'check-in wrapper remains closed to Data API roles'
);
SELECT ok(
  NOT has_function_privilege('anon','public.sigs_reception_visit_checkout(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_reception_visit_checkout(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_reception_visit_checkout(uuid,uuid)','EXECUTE'),
  'check-out wrapper remains closed to Data API roles'
);

SELECT * FROM finish();
ROLLBACK;

