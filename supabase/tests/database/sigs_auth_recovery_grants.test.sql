BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;
SELECT plan(29);

SELECT ok((SELECT relrowsecurity FROM pg_class WHERE oid = 'private.sigs_auth_recovery_grants'::regclass), 'RLS enabled');
SELECT ok(has_schema_privilege('authenticated', 'private', 'USAGE'), 'authenticated can reach private schema for scoped RPCs');
SELECT ok(NOT has_schema_privilege('authenticated', 'private', 'CREATE'), 'authenticated cannot create objects in private schema');
SELECT ok(NOT has_schema_privilege('anon', 'private', 'USAGE'), 'anon cannot reach private schema');
SELECT ok(NOT has_table_privilege('anon', 'private.sigs_auth_recovery_grants', 'SELECT'), 'anon cannot read');
SELECT ok(NOT has_table_privilege('service_role', 'private.sigs_auth_recovery_grants', 'SELECT'), 'service role lacks table grant');
SELECT ok(
  NOT has_function_privilege('anon', 'public.sigs_recovery_issue()', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'public.sigs_recovery_claim(uuid)', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'public.sigs_recovery_consume(uuid)', 'EXECUTE'),
  'anon cannot execute recovery RPCs'
);
SELECT ok(
  NOT has_function_privilege('service_role', 'public.sigs_recovery_issue()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'public.sigs_recovery_claim(uuid)', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'public.sigs_recovery_consume(uuid)', 'EXECUTE'),
  'service role cannot execute recovery RPCs'
);
SELECT ok(has_function_privilege('authenticated', 'public.sigs_recovery_issue()', 'EXECUTE'), 'authenticated can issue own grant');
SELECT ok(has_function_privilege('authenticated', 'public.sigs_recovery_claim(uuid)', 'EXECUTE'), 'authenticated can claim own grant');
SELECT ok(has_function_privilege('authenticated', 'public.sigs_recovery_consume(uuid)', 'EXECUTE'), 'authenticated can consume own grant');
SELECT ok(NOT (SELECT prosecdef FROM pg_proc WHERE oid = 'public.sigs_recovery_issue()'::regprocedure), 'issue RPC is security invoker');
SELECT ok(NOT (SELECT prosecdef FROM pg_proc WHERE oid = 'public.sigs_recovery_claim(uuid)'::regprocedure), 'claim RPC is security invoker');
SELECT ok(NOT (SELECT prosecdef FROM pg_proc WHERE oid = 'public.sigs_recovery_consume(uuid)'::regprocedure), 'consume RPC is security invoker');
SELECT ok((SELECT prosecdef FROM pg_proc WHERE oid = 'private.sigs_recovery_prune_expired()'::regprocedure), 'private cleanup helper is security definer');
SELECT ok(
  has_function_privilege('authenticated', 'private.sigs_recovery_prune_expired()', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'private.sigs_recovery_prune_expired()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'private.sigs_recovery_prune_expired()', 'EXECUTE'),
  'only authenticated can call the expired-only cleanup helper'
);
SELECT ok(NOT has_column_privilege('authenticated', 'private.sigs_auth_recovery_grants', 'id', 'INSERT'), 'client cannot pick grant ID');
CREATE TEMP TABLE recovery_test_ids (id uuid) ON COMMIT DROP;
GRANT SELECT, INSERT ON recovery_test_ids TO authenticated;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated","session_id":"session-a"}', true);
INSERT INTO recovery_test_ids SELECT public.sigs_recovery_issue();
SELECT is((SELECT count(*)::integer FROM recovery_test_ids), 1, 'grant issued');
SELECT set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated","session_id":"session-b"}', true);
SELECT is(public.sigs_recovery_claim((SELECT id FROM recovery_test_ids)), false, 'other session cannot claim');
SELECT set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated","session_id":"session-a"}', true);
SELECT is(public.sigs_recovery_claim((SELECT id FROM recovery_test_ids)), false, 'other user cannot claim');
SELECT set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated","session_id":"session-a"}', true);
SELECT is(public.sigs_recovery_claim((SELECT id FROM recovery_test_ids)), true, 'own active grant claims once');
SELECT is(public.sigs_recovery_claim((SELECT id FROM recovery_test_ids)), false, 'claim replay fails');
UPDATE private.sigs_auth_recovery_grants SET status = 'active' WHERE id = (SELECT id FROM recovery_test_ids);
RESET ROLE;
SELECT is((SELECT status FROM private.sigs_auth_recovery_grants WHERE id = (SELECT id FROM recovery_test_ids)), 'claimed', 'claimed grant cannot reopen');
SET LOCAL ROLE authenticated;
SELECT is(public.sigs_recovery_consume((SELECT id FROM recovery_test_ids)), true, 'claimed grant removed');
RESET ROLE;
TRUNCATE recovery_test_ids;
SET LOCAL ROLE authenticated;
INSERT INTO recovery_test_ids SELECT public.sigs_recovery_issue();
RESET ROLE;
UPDATE private.sigs_auth_recovery_grants SET expires_at = now() - interval '1 second'
 WHERE id = (SELECT id FROM recovery_test_ids);
SET LOCAL ROLE authenticated;
SELECT is(public.sigs_recovery_claim((SELECT id FROM recovery_test_ids)), false, 'expired grant cannot claim');
SELECT is(public.sigs_recovery_consume((SELECT id FROM recovery_test_ids)), false, 'active grant cannot be deleted by consume');
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"role":"authenticated","session_id":"session-without-user"}', true);
SET LOCAL ROLE authenticated;
SELECT throws_ok(
  $$SELECT private.sigs_recovery_prune_expired()$$,
  '42501',
  'authenticated user required',
  'cleanup requires an authenticated user identity'
);
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated","session_id":"session-b"}', true);
SET LOCAL ROLE authenticated;
SELECT public.sigs_recovery_issue();
RESET ROLE;
SELECT is((SELECT count(*)::integer FROM private.sigs_auth_recovery_grants WHERE id = (SELECT id FROM recovery_test_ids)), 1, 'issue preserves expired grant from another user session');
SELECT ok(EXISTS (SELECT 1 FROM private.sigs_auth_recovery_grants WHERE id = (SELECT id FROM recovery_test_ids) AND expires_at <= now()), 'issue does not prune expired grants belonging to another user');
SELECT * FROM finish(true);
ROLLBACK;
