BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(13);

SELECT has_function('private', 'sigs_queue_list', ARRAY['uuid','uuid'], 'private queue list RPC exists');
SELECT has_function('private', 'sigs_queue_case_detail', ARRAY['uuid','uuid','uuid'], 'private case detail RPC exists');
SELECT has_function('private', 'sigs_services_for_department', ARRAY['uuid','uuid'], 'private department service selector exists');
SELECT has_function('private', 'sigs_queue_transition_case', ARRAY['uuid','uuid','uuid','integer','text','uuid'], 'private case transition RPC exists');
SELECT ok((SELECT bool_and(prosecdef AND proconfig @> ARRAY['search_path=""']::text[])
  FROM pg_proc WHERE oid IN (
    'private.sigs_queue_list(uuid,uuid)'::regprocedure,
    'private.sigs_queue_case_detail(uuid,uuid,uuid)'::regprocedure,
    'private.sigs_services_for_department(uuid,uuid)'::regprocedure,
    'private.sigs_queue_transition_case(uuid,uuid,uuid,integer,text,uuid)'::regprocedure
  )), 'private RPCs are SECURITY DEFINER with an empty search path');
SELECT ok(to_regprocedure('public.sigs_queue_list(uuid,uuid)') IS NOT NULL
  AND to_regprocedure('public.sigs_queue_case_detail(uuid,uuid,uuid)') IS NOT NULL
  AND to_regprocedure('public.sigs_services_for_department(uuid,uuid)') IS NOT NULL
  AND to_regprocedure('public.sigs_queue_transition_case(uuid,uuid,uuid,integer,text,uuid)') IS NOT NULL,
  'PostgREST wrappers exist for the scoped RPCs');
SELECT ok(NOT has_function_privilege('anon','public.sigs_queue_list(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_queue_list(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_queue_list(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('anon','public.sigs_queue_case_detail(uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_queue_case_detail(uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_queue_case_detail(uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('anon','public.sigs_services_for_department(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_services_for_department(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_services_for_department(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('anon','public.sigs_queue_transition_case(uuid,uuid,uuid,integer,text,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_queue_transition_case(uuid,uuid,uuid,integer,text,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_queue_transition_case(uuid,uuid,uuid,integer,text,uuid)','EXECUTE'),
  'all new RPCs remain closed to API roles pending institutional approval');
SELECT ok(NOT has_table_privilege('anon','public.queue_passages','SELECT')
  AND NOT has_table_privilege('authenticated','public.queue_passages','SELECT')
  AND NOT has_table_privilege('service_role','public.queue_passages','SELECT')
  AND NOT has_table_privilege('anon','public.service_departments','SELECT')
  AND NOT has_table_privilege('authenticated','public.service_departments','SELECT')
  AND NOT has_table_privilege('service_role','public.service_departments','SELECT'),
  'RPC implementation does not require exposing underlying tables');
SELECT ok(
  position('user_role.is_approved' IN pg_get_functiondef('private.sigs_assert_queue_read_scope(uuid,uuid,uuid)'::regprocedure)) > 0
  AND position('role_assignment.assignment_id = user_role.unit_assignment_id' IN pg_get_functiondef('private.sigs_assert_queue_read_scope(uuid,uuid,uuid)'::regprocedure)) > 0
  AND position('user_role.is_approved' IN pg_get_functiondef('private.sigs_services_for_department(uuid,uuid)'::regprocedure)) > 0
  AND position('role_assignment.assignment_id = user_role.unit_assignment_id' IN pg_get_functiondef('private.sigs_services_for_department(uuid,uuid)'::regprocedure)) > 0,
  'queue RPCs require an approved role bound to the same active unit assignment');
SELECT throws_ok('SELECT * FROM public.sigs_queue_list(NULL,NULL)', '42501', 'AAL2 actor required.', 'queue list denies missing AAL2 actor');
SELECT throws_ok('SELECT public.sigs_queue_case_detail(NULL,NULL,NULL)', '42501', 'AAL2 actor required.', 'case detail denies missing AAL2 actor');
SELECT throws_ok('SELECT * FROM public.sigs_services_for_department(NULL,NULL)', '42501', 'AAL2 actor required.', 'department selector denies missing AAL2 actor');
SELECT throws_ok('SELECT public.sigs_queue_transition_case(NULL,NULL,NULL,NULL,NULL,NULL)', '42501', 'AAL2 actor required.', 'transition denies missing AAL2 actor');

SELECT * FROM finish();
ROLLBACK;
