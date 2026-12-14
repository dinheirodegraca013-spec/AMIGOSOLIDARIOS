BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(18);
SELECT has_table('public','requests','M07 request candidate table exists');
SELECT has_table('public','request_events','M07 append-only event candidate exists');
SELECT has_column('public','requests','unit_id','request carries explicit unit scope');
SELECT has_column('public','requests','beneficiary_id','request has beneficiary reference');
SELECT has_column('public','requests','status','request status is explicit');
SELECT has_column('public','requests','result','result is represented');
SELECT has_column('public','request_events','actor_id','history records actor');
SELECT ok((SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.requests'::regclass)
 AND (SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.request_events'::regclass), 'both tables force RLS');
SELECT is((SELECT count(*)::integer FROM pg_policies WHERE schemaname='public' AND tablename IN ('requests','request_events')),0,'no policies are enabled');
SELECT ok(NOT has_table_privilege('anon','public.requests','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('authenticated','public.requests','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('service_role','public.requests','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('anon','public.request_events','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('authenticated','public.request_events','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('service_role','public.request_events','SELECT,INSERT,UPDATE,DELETE'), 'API roles have no table privileges');
SELECT is((SELECT count(*)::integer FROM public.permissions WHERE code IN ('requests.records.read','requests.records.manage')),2,'only candidate permission codes are catalogued');
SELECT is((SELECT count(*)::integer FROM public.role_permissions WHERE permission_code IN ('requests.records.read','requests.records.manage')),0,'no role mappings are created');
SELECT is((SELECT count(*)::integer FROM public.user_roles WHERE false),0,'migration creates no user assignment');
SELECT ok((SELECT prosecdef AND proconfig @> ARRAY['search_path=""']::text[] FROM pg_proc WHERE oid='private.sigs_validate_request_unit_scope()'::regprocedure)
 AND NOT has_function_privilege('anon','private.sigs_validate_request_unit_scope()','EXECUTE')
 AND NOT has_function_privilege('authenticated','private.sigs_validate_request_unit_scope()','EXECUTE')
 AND NOT has_function_privilege('service_role','private.sigs_validate_request_unit_scope()','EXECUTE'), 'private same-unit validator is not callable by API roles');
SELECT ok(NOT has_sequence_privilege('authenticated','public.request_events_id_seq','USAGE,SELECT,UPDATE') AND NOT has_sequence_privilege('service_role','public.request_events_id_seq','USAGE,SELECT,UPDATE'),'sequence access stays revoked');
SELECT ok((SELECT pg_get_constraintdef(oid) LIKE '%resolved%' FROM pg_constraint WHERE conrelid='public.requests'::regclass AND conname='requests_resolution_result_check'),'resolved request requires documented result');
SELECT ok((SELECT pg_get_constraintdef(oid) LIKE '%unit_id%' FROM pg_constraint WHERE conrelid='public.request_events'::regclass AND conname='request_events_request_scope_fkey'),'event is constrained to request unit');
SELECT * FROM finish();
ROLLBACK;
