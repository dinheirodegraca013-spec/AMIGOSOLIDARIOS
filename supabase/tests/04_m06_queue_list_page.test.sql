BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(12);

SELECT has_function('private', 'sigs_queue_list_page', ARRAY['uuid','uuid','timestamp with time zone','uuid'], 'private paginated queue RPC exists');
SELECT has_function('public', 'sigs_queue_list_page', ARRAY['uuid','uuid','timestamp with time zone','uuid'], 'PostgREST wrapper exists');
SELECT ok((SELECT prosecdef AND proconfig @> ARRAY['search_path=""']::text[]
  FROM pg_proc WHERE oid = 'private.sigs_queue_list_page(uuid,uuid,timestamptz,uuid)'::regprocedure),
  'private page RPC is SECURITY DEFINER with an empty search path');
SELECT ok(position('sigs_assert_queue_read_scope' IN pg_get_functiondef(
    'private.sigs_queue_list_page(uuid,uuid,timestamptz,uuid)'::regprocedure)) > 0,
  'page RPC uses the existing unit/department/AAL2 read-scope assertion');
SELECT ok(position('(passage.arrived_at, passage.id) > (p_after_arrived_at, p_after_id)' IN pg_get_functiondef(
    'private.sigs_queue_list_page(uuid,uuid,timestamptz,uuid)'::regprocedure)) > 0,
  'page RPC uses a strict lexicographic keyset cursor');
SELECT ok(position('LIMIT 51' IN pg_get_functiondef(
    'private.sigs_queue_list_page(uuid,uuid,timestamptz,uuid)'::regprocedure)) > 0,
  'page RPC returns at most 51 rows for a 50-row page plus lookahead');
SELECT has_index('public', 'queue_passages', 'queue_passages_department_arrival_cursor_idx', 'partial index supports department-scoped cursor order');
SELECT ok(NOT has_function_privilege('anon','public.sigs_queue_list_page(uuid,uuid,timestamptz,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_queue_list_page(uuid,uuid,timestamptz,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_queue_list_page(uuid,uuid,timestamptz,uuid)','EXECUTE'),
  'paginated RPC execution remains closed to API roles');
SELECT ok(NOT has_table_privilege('anon','public.queue_passages','SELECT')
  AND NOT has_table_privilege('authenticated','public.queue_passages','SELECT')
  AND NOT has_table_privilege('service_role','public.queue_passages','SELECT'),
  'pagination does not grant direct queue table access');

SELECT set_config('request.jwt.claim.sub','',true);
SELECT set_config('request.jwt.claims','{}',true);
SELECT throws_ok(
  'SELECT * FROM public.sigs_queue_list_page(NULL,NULL,NULL,''aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa''::uuid)',
  '22023', 'Queue cursor timestamp and ID must be supplied together.',
  'cursor must provide timestamp and ID together'
);
SELECT throws_ok(
  'SELECT * FROM public.sigs_queue_list_page(NULL,NULL,NULL,NULL)',
  '42501', 'AAL2 actor required.',
  'valid first-page cursor still requires the existing AAL2 scope'
);
SELECT ok(to_regprocedure('public.sigs_queue_list(uuid,uuid)') IS NOT NULL,
  'legacy unpaginated RPC remains available for existing callers');

SELECT * FROM finish();
ROLLBACK;
