BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(10);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgrelid = 'public.units'::regclass
      AND tgname = 'units_security_audit_after_insert'
      AND NOT tgisinternal
  ),
  'unit creation has a transaction-scoped audit trigger'
);
SELECT ok(
  (
    SELECT n.nspname = 'private'
      AND p.prosecdef
      AND p.proconfig @> ARRAY['search_path=""']::text[]
    FROM pg_proc AS p
    JOIN pg_namespace AS n ON n.oid = p.pronamespace
    WHERE p.oid = 'private.sigs_security_audit_log_unit_created()'::regprocedure
  ),
  'audit writer is private, SECURITY DEFINER, and uses an empty search path'
);
SELECT ok(
  NOT has_function_privilege('anon', 'private.sigs_security_audit_log_unit_created()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'private.sigs_security_audit_log_unit_created()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'private.sigs_security_audit_log_unit_created()', 'EXECUTE')
  AND NOT EXISTS (
    SELECT 1
    FROM pg_proc AS p
    CROSS JOIN LATERAL aclexplode(
      COALESCE(p.proacl, acldefault('f', p.proowner))
    ) AS privilege
    WHERE p.oid = 'private.sigs_security_audit_log_unit_created()'::regprocedure
      AND privilege.grantee = 0
  ),
  'PUBLIC and API roles cannot invoke the unit audit writer directly'
);
SELECT ok(
  (SELECT relrowsecurity AND relforcerowsecurity
   FROM pg_class
   WHERE oid = 'private.sigs_security_audit_events'::regclass)
  AND NOT has_table_privilege('anon', 'private.sigs_security_audit_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'private.sigs_security_audit_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'private.sigs_security_audit_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'private'
      AND tablename = 'sigs_security_audit_events'
  ),
  'the audit table remains private, forced-RLS, and unavailable to API roles'
);

SELECT set_config(
  'request.jwt.claim.sub',
  'faca1d00-0000-4000-8000-000000000011',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only

INSERT INTO public.units (organization_id, name, code)
SELECT id, 'Unidade sintética de auditoria', 'pgtap-audit-unit-01'
FROM public.organizations
WHERE singleton_key = true;

SELECT is(
  (SELECT count(*)::integer
   FROM private.sigs_security_audit_events AS event
   JOIN public.units AS unit ON unit.id = event.target_id
   WHERE event.event_code = 'institution.unit.created'
     AND event.target_type = 'unit'
     AND unit.code = 'pgtap-audit-unit-01'),
  1,
  'one fixed event is written for the synthetic unit insert'
);
SELECT ok(
  (
    SELECT event.actor_id = 'faca1d00-0000-4000-8000-000000000011'::uuid
      AND event.target_id = unit.id
      AND event.target_type = 'unit'
      AND event.event_code = 'institution.unit.created'
      AND event.result = 'success'
      AND event.event_id IS NOT NULL
      AND event.occurred_at >= clock_timestamp() - interval '1 minute'
    FROM private.sigs_security_audit_events AS event
    JOIN public.units AS unit ON unit.id = event.target_id
    WHERE unit.code = 'pgtap-audit-unit-01'
  ),
  'the event derives actor/time/ID in the database and stores only the fixed unit target/result'
);
SELECT is(
  (SELECT count(*)::integer
   FROM information_schema.columns
   WHERE table_schema = 'private'
     AND table_name = 'sigs_security_audit_events'),
  11,
  'the audit event shape contains only typed fields, restricted before/after snapshots, unit scope, and allowlisted changed field names'
);

SELECT set_config('request.jwt.claim.sub', '', true);
CREATE TEMP TABLE unit_audit_event_count_before AS
SELECT count(*)::integer AS event_count
FROM private.sigs_security_audit_events
WHERE event_code = 'institution.unit.created';
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name, code)
    SELECT id, 'Unidade sem ator', 'pgtap-audit-unit-no-actor'
    FROM public.organizations
    WHERE singleton_key = true$$,
  '23502', NULL,
  'unit creation without an authenticated actor is rejected'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.units
   WHERE code = 'pgtap-audit-unit-no-actor'),
  0,
  'a rejected unit insert leaves no unit'
);
SELECT is(
  (SELECT count(*)::integer
   FROM private.sigs_security_audit_events
   WHERE event_code = 'institution.unit.created'),
  (SELECT event_count FROM unit_audit_event_count_before),
  'a rejected unit insert does not add a success audit event'
);

ROLLBACK;
