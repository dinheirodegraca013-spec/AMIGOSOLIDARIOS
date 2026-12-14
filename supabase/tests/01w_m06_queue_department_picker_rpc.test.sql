BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(7);
SELECT has_function('private', 'sigs_queue_departments_for_actor', ARRAY['uuid'], 'private department picker exists');
SELECT has_function('public', 'sigs_queue_departments_for_actor', ARRAY['uuid'], 'PostgREST wrapper exists');
SELECT ok((SELECT bool_and(prosecdef AND proconfig @> ARRAY['search_path=""']::text[])
  FROM pg_proc WHERE oid IN (
    'private.sigs_queue_departments_for_actor(uuid)'::regprocedure,
    'public.sigs_queue_departments_for_actor(uuid)'::regprocedure
  )), 'both functions are SECURITY DEFINER with empty search path');
SELECT ok(NOT has_function_privilege('anon','public.sigs_queue_departments_for_actor(uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_queue_departments_for_actor(uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_queue_departments_for_actor(uuid)','EXECUTE'),
  'RPC execution remains closed pending institutional approval');
SELECT ok(NOT has_table_privilege('anon','public.user_department_assignments','SELECT')
  AND NOT has_table_privilege('authenticated','public.user_department_assignments','SELECT')
  AND NOT has_table_privilege('service_role','public.user_department_assignments','SELECT')
  AND NOT has_table_privilege('anon','public.departments','SELECT')
  AND NOT has_table_privilege('authenticated','public.departments','SELECT')
  AND NOT has_table_privilege('service_role','public.departments','SELECT'),
  'picker does not expose assignment or department table SELECT');
SELECT throws_ok('SELECT * FROM public.sigs_queue_departments_for_actor(NULL)', '42501', 'AAL2 actor required.', 'picker denies missing AAL2 actor');
SELECT ok(NOT has_table_privilege('authenticated','public.user_unit_assignments','SELECT'),
  'unit-assignment table remains unexposed');
SELECT * FROM finish();
ROLLBACK;

