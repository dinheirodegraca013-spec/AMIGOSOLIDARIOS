BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;
SELECT plan(14);

SELECT ok((SELECT relrowsecurity FROM pg_class WHERE oid = 'private.sigs_auth_recovery_grants'::regclass), 'grant table keeps RLS enabled');
SELECT ok(NOT (SELECT prosecdef FROM pg_proc WHERE oid = 'public.sigs_recovery_issue()'::regprocedure), 'issue RPC remains security invoker');
SELECT ok((SELECT prosecdef FROM pg_proc WHERE oid = 'private.sigs_recovery_prune_expired()'::regprocedure), 'private cleanup remains security definer');
SELECT ok(NOT has_function_privilege('anon', 'public.sigs_recovery_issue()', 'EXECUTE'), 'anon cannot execute issue RPC');

CREATE TEMP TABLE recovery_limit_ids (id uuid) ON COMMIT DROP;
GRANT SELECT, INSERT ON recovery_limit_ids TO authenticated;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated","session_id":"session-limit-a"}', true);
INSERT INTO recovery_limit_ids SELECT public.sigs_recovery_issue();
SELECT is(public.sigs_recovery_issue(), (SELECT id FROM recovery_limit_ids), 'repeated issue returns the same active grant ID');
SELECT is((SELECT count(*)::integer FROM private.sigs_auth_recovery_grants WHERE user_id = auth.uid() AND session_id = 'session-limit-a'), 1, 'repeated issue keeps one row per user and session');
RESET ROLE;
-- Give the existing grant a distinctive future expiry. now() is transaction-stable,
-- so comparing against the insertion default alone would not detect an extension.
UPDATE private.sigs_auth_recovery_grants
SET expires_at = now() + interval '30 minutes'
WHERE id = (SELECT id FROM recovery_limit_ids);
CREATE TEMP TABLE recovery_limit_expiry AS
  SELECT expires_at FROM private.sigs_auth_recovery_grants WHERE id = (SELECT id FROM recovery_limit_ids);
SET LOCAL ROLE authenticated;
SELECT is(public.sigs_recovery_issue(), (SELECT id FROM recovery_limit_ids), 'later issue remains idempotent');
RESET ROLE;
SELECT is((SELECT g.expires_at FROM private.sigs_auth_recovery_grants g WHERE g.id = (SELECT id FROM recovery_limit_ids)), (SELECT expires_at FROM recovery_limit_expiry), 'repeated issue does not extend the deliberately assigned expiry');
SET LOCAL ROLE authenticated;
SELECT is(public.sigs_recovery_claim((SELECT id FROM recovery_limit_ids)), true, 'active grant can be claimed');
SELECT throws_ok($$SELECT public.sigs_recovery_issue()$$, '55000', NULL, 'claimed grant cannot be replaced by issuing another');
SELECT is((SELECT count(*)::integer FROM private.sigs_auth_recovery_grants WHERE user_id = auth.uid() AND session_id = 'session-limit-a'), 1, 'claimed grant remains the sole row');
RESET ROLE;

INSERT INTO private.sigs_auth_recovery_grants (user_id, session_id, expires_at)
VALUES
 ('11111111-1111-1111-1111-111111111111', 'session-expired-own', now() - interval '1 minute'),
 ('22222222-2222-2222-2222-222222222222', 'session-expired-other', now() - interval '1 minute');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated","session_id":"session-limit-a"}', true);
SELECT lives_ok($$SELECT private.sigs_recovery_prune_expired()$$, 'authenticated user can prune own expired grants');
RESET ROLE;
SELECT ok(NOT EXISTS (SELECT 1 FROM private.sigs_auth_recovery_grants WHERE user_id = '11111111-1111-1111-1111-111111111111' AND session_id = 'session-expired-own'), 'cleanup removes caller expired grants');
SELECT ok(EXISTS (SELECT 1 FROM private.sigs_auth_recovery_grants WHERE user_id = '22222222-2222-2222-2222-222222222222' AND session_id = 'session-expired-other'), 'cleanup preserves another user expired grant');
SELECT * FROM finish(true);
ROLLBACK;