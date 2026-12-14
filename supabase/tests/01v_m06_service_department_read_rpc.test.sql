BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(8);

SELECT has_function('private', 'sigs_service_department_catalog', ARRAY['uuid','uuid','boolean'],
  'private service-department catalog RPC exists');
SELECT has_function('public', 'sigs_service_department_catalog', ARRAY['uuid','uuid','boolean'],
  'PostgREST wrapper exists');
SELECT ok((SELECT bool_and(prosecdef AND proconfig @> ARRAY['search_path=""']::text[])
  FROM pg_proc WHERE oid IN (
    'private.sigs_service_department_catalog(uuid,uuid,boolean)'::regprocedure,
    'public.sigs_service_department_catalog(uuid,uuid,boolean)'::regprocedure
  )), 'both RPC functions are SECURITY DEFINER with an empty search path');
SELECT ok(NOT has_function_privilege('anon','public.sigs_service_department_catalog(uuid,uuid,boolean)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_service_department_catalog(uuid,uuid,boolean)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_service_department_catalog(uuid,uuid,boolean)','EXECUTE'),
  'RPC execution remains closed to API roles pending institutional approval');
SELECT ok(NOT has_table_privilege('anon','public.service_departments','SELECT')
  AND NOT has_table_privilege('authenticated','public.service_departments','SELECT')
  AND NOT has_table_privilege('service_role','public.service_departments','SELECT'),
  'the RPC does not expose association table SELECT');
SELECT ok(position('user_role.is_approved' IN pg_get_functiondef('private.sigs_service_department_catalog(uuid,uuid,boolean)'::regprocedure)) > 0
  AND position('role_assignment.assignment_id = user_role.unit_assignment_id' IN pg_get_functiondef('private.sigs_service_department_catalog(uuid,uuid,boolean)'::regprocedure)) > 0,
  'catalog requires an approved role bound to the same active unit assignment');
SELECT throws_ok('SELECT public.sigs_service_department_catalog(NULL,NULL,false)',
  '42501', 'AAL2 actor required.', 'RPC rejects missing AAL2 actor');
SELECT ok((SELECT prosecdef FROM pg_proc
  WHERE oid = 'private.sigs_service_department_catalog(uuid,uuid,boolean)'::regprocedure),
  'scope checks and selection run in the protected function');

SELECT * FROM finish();
ROLLBACK;
