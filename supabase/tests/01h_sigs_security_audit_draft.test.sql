BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(21);

SELECT has_table(
  'private', 'sigs_security_audit_events',
  'the private 01F audit draft exists'
);
SELECT is(
  (SELECT array_agg(column_name::text ORDER BY ordinal_position)
   FROM information_schema.columns
   WHERE table_schema = 'private'
     AND table_name = 'sigs_security_audit_events'),
  ARRAY['event_id', 'actor_id', 'event_code', 'target_type', 'target_id', 'occurred_at', 'result', 'audit_before', 'audit_after', 'unit_id', 'changed_fields']::text[],
  'audit events store only typed server fields, restricted unit snapshots, and allowlisted changed field names'
);
SELECT is(
  (SELECT data_type FROM information_schema.columns
   WHERE table_schema = 'private'
     AND table_name = 'sigs_security_audit_events'
     AND column_name = 'occurred_at'),
  'timestamp with time zone',
  'event time is a timezone-aware database instant'
);
SELECT ok(
  (SELECT relrowsecurity AND relforcerowsecurity
   FROM pg_class
   WHERE oid = 'private.sigs_security_audit_events'::regclass),
  'RLS is enabled and forced on the audit table'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'private'
     AND tablename = 'sigs_security_audit_events'),
  0,
  'there is no read or write policy for audit events'
);
SELECT ok(
  NOT has_table_privilege('anon', 'private.sigs_security_audit_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'private.sigs_security_audit_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'private.sigs_security_audit_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles have no access to the private audit table'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid = 'private.sigs_security_audit_events'::regclass
      AND privilege.grantee = 0
  ),
  'PUBLIC has no audit-table privileges'
);
SELECT ok(
  (SELECT count(*)::integer FROM pg_trigger
   WHERE tgrelid = 'private.sigs_security_audit_events'::regclass
     AND NOT tgisinternal) = 3,
  'server fields are captured and UPDATE, DELETE, and TRUNCATE are blocked'
);
SELECT ok(
  NOT has_function_privilege('anon', 'private.sigs_security_audit_capture_server_fields()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'private.sigs_security_audit_capture_server_fields()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'private.sigs_security_audit_capture_server_fields()', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'private.sigs_security_audit_reject_mutation()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'private.sigs_security_audit_reject_mutation()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'private.sigs_security_audit_reject_mutation()', 'EXECUTE'),
  'API roles cannot invoke internal trigger functions directly'
);

SELECT set_config(
  'request.jwt.claim.sub',
  'faca1d00-0000-4000-8000-000000000001',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
INSERT INTO private.sigs_security_audit_events (
  event_id, actor_id, event_code, target_type, target_id, occurred_at, result
)
VALUES (
  'faca1d00-0000-4000-8000-000000000004',
  'faca1d00-0000-4000-8000-000000000002',
  'authorization.denied',
  'unit',
  'faca1d00-0000-4000-8000-000000000003',
  '2000-01-01 00:00:00+00',
  'denied'
); -- gitleaks:allow: synthetic fixture UUIDs for pgTAP only

SELECT ok(
  (SELECT event_id IS NOT NULL
      AND event_id <> 'faca1d00-0000-4000-8000-000000000004'::uuid
      AND actor_id = 'faca1d00-0000-4000-8000-000000000001'::uuid
      AND occurred_at > '2000-01-01 00:00:00+00'::timestamptz
    FROM private.sigs_security_audit_events
    WHERE event_code = 'authorization.denied'),
  'insert regenerates event ID and derives actor/time from Auth context and database clock'
);
SELECT set_config('request.jwt.claim.sub', '', true);
INSERT INTO private.sigs_security_audit_events (
  actor_id, event_code, result
)
VALUES (
  'faca1d00-0000-4000-8000-000000000002',
  'auth.login.failed',
  'failure'
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
SELECT ok(
  (SELECT actor_id IS NULL
    FROM private.sigs_security_audit_events
    WHERE event_code = 'auth.login.failed'),
  'an unauthenticated event cannot retain a caller-supplied actor ID'
);
SELECT throws_ok(
  $$INSERT INTO private.sigs_security_audit_events (event_code, result)
    VALUES ('authorization.denied', 'succeeded')$$,
  '23514', NULL,
  'result values outside the controlled vocabulary are rejected'
);
SELECT throws_ok(
  $$INSERT INTO private.sigs_security_audit_events (event_code, result)
    VALUES ('Authorization denied', 'denied')$$,
  '23514', NULL,
  'event codes reject narrative free-form text'
);
SELECT throws_ok(
  $$INSERT INTO private.sigs_security_audit_events (event_code, result)
    VALUES (repeat('x', 129), 'success')$$,
  '23514', NULL,
  'event codes cannot exceed 128 characters'
);
SELECT throws_ok(
  $$INSERT INTO private.sigs_security_audit_events (event_code, target_type, result)
    VALUES ('authorization.denied', 'unit', 'denied')$$,
  '23514', NULL,
  'a target type cannot be stored without its target ID'
);
SELECT throws_ok(
  $$INSERT INTO private.sigs_security_audit_events (event_code, target_id, result)
    VALUES ('authorization.denied', 'faca1d00-0000-4000-8000-000000000003', 'denied')$$,
  '23514', NULL,
  'a target ID cannot be stored without its target type'
); -- gitleaks:allow: synthetic target UUID for pgTAP only
SELECT throws_ok(
  $$UPDATE private.sigs_security_audit_events
       SET result = 'success'$$,
  '23514', NULL,
  'audit events cannot be updated'
);
SELECT throws_ok(
  $$DELETE FROM private.sigs_security_audit_events$$,
  '23514', NULL,
  'audit events cannot be deleted'
);
SELECT throws_ok(
  $$TRUNCATE TABLE private.sigs_security_audit_events$$,
  '23514', NULL,
  'audit events cannot be truncated'
);
SELECT is(
  (SELECT count(*)::integer FROM private.sigs_security_audit_events),
  2,
  'failed mutations preserve the original audit event'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'private'
     AND tablename = 'sigs_security_audit_events'),
  0,
  'functional probes did not add an access policy'
);

ROLLBACK;
