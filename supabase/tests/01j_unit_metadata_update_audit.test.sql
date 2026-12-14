BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(22);

SELECT is(
  (SELECT description FROM public.permissions
   WHERE code = 'institution.units.metadata.update'),
  'Unhomologated M01 candidate: update unit name and code only at institutional scope; no user or unit assignment changes; approval and field allowlists remain pending.',
  'unit name/code update capability has a narrow, unhomologated description'
);
SELECT is(
  (SELECT description FROM public.permissions
   WHERE code = 'institution.units.status.update'),
  'Unhomologated M01 candidate: change unit status between active and inactive only at institutional scope; no user or unit assignment changes; approval remains pending.',
  'unit status update capability has a separate unhomologated description'
);

SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions),
  0,
  'no role permission is assigned by the candidate'
);
SELECT is(
  (SELECT count(*)::integer FROM public.user_roles),
  0,
  'no user role is assigned by the candidate'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('units', 'permissions', 'role_permissions', 'user_roles', 'user_unit_assignments')
  ),
  'the candidate adds no access policy'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.units', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.units', 'UPDATE')
  AND NOT has_table_privilege('service_role', 'public.units', 'UPDATE')
  AND NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid = 'public.units'::regclass
      AND privilege.grantee = 0
      AND privilege.privilege_type = 'UPDATE'
  ),
  'the candidate adds no PUBLIC or API UPDATE grant on units'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.units'::regclass
      AND tgname = 'units_security_audit_after_update'
      AND NOT tgisinternal
      AND (tgtype & 16) = 16
      AND (tgtype & 2) = 0
      AND (tgtype & 1) = 1
  ),
  'unit metadata updates have an AFTER UPDATE FOR EACH ROW trigger'
);
SELECT ok(
  (
    SELECT n.nspname = 'private'
      AND p.prosecdef
      AND p.proconfig @> ARRAY['search_path=""']::text[]
    FROM pg_proc AS p
    JOIN pg_namespace AS n ON n.oid = p.pronamespace
    WHERE p.oid = 'private.sigs_security_audit_log_unit_updated()'::regprocedure
  ),
  'audit writer is private, SECURITY DEFINER, and uses an empty search path'
);
SELECT ok(
  NOT has_function_privilege('anon', 'private.sigs_security_audit_log_unit_updated()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'private.sigs_security_audit_log_unit_updated()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'private.sigs_security_audit_log_unit_updated()', 'EXECUTE')
  AND NOT EXISTS (
    SELECT 1
    FROM pg_proc AS p
    CROSS JOIN LATERAL aclexplode(
      COALESCE(p.proacl, acldefault('f', p.proowner))
    ) AS privilege
    WHERE p.oid = 'private.sigs_security_audit_log_unit_updated()'::regprocedure
      AND privilege.grantee = 0
  ),
  'PUBLIC and API roles cannot invoke the unit update audit writer directly'
);
SELECT ok(
  (SELECT n.nspname = 'private' AND c.relrowsecurity AND c.relforcerowsecurity
   FROM pg_class AS c
   JOIN pg_namespace AS n ON n.oid = c.relnamespace
   WHERE c.oid = 'private.sigs_security_audit_events'::regclass)
  AND NOT has_table_privilege('anon', 'private.sigs_security_audit_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'private.sigs_security_audit_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'private.sigs_security_audit_events', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'private'
      AND tablename = 'sigs_security_audit_events'
  ),
  'the audit table remains private and unavailable to API roles'
);

SELECT set_config(
  'request.jwt.claim.sub',
  'faca1d00-0000-4000-8000-000000000021',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
INSERT INTO public.units (id, organization_id, name, code)
SELECT 'faca1d00-0000-4000-8000-000000000022'::uuid, id,
       'Unidade sintética antes da atualização', 'pgtap-update-audit-unit-01'
FROM public.organizations
WHERE singleton_key = true; -- gitleaks:allow: synthetic target UUID for pgTAP only

UPDATE public.units
SET name = 'Unidade sintética atualizada', code = 'pgtap-update-audit-unit-02', status = 'inactive'
WHERE id = 'faca1d00-0000-4000-8000-000000000022'; -- gitleaks:allow: synthetic target UUID for pgTAP only

SELECT is(
  (SELECT count(*)::integer
   FROM private.sigs_security_audit_events
   WHERE event_code = 'institution.unit.updated'
     AND target_type = 'unit'
     AND target_id = 'faca1d00-0000-4000-8000-000000000022'::uuid
     AND result = 'success'),
  1,
  'a successful synthetic update writes one fixed success event for its target'
);
SELECT ok(
  (SELECT actor_id = 'faca1d00-0000-4000-8000-000000000021'::uuid
      AND target_id = 'faca1d00-0000-4000-8000-000000000022'::uuid
      AND target_type = 'unit'
      AND event_code = 'institution.unit.updated'
      AND result = 'success'
      AND event_id IS NOT NULL
      AND occurred_at >= clock_timestamp() - interval '1 minute'
    FROM private.sigs_security_audit_events
    WHERE event_code = 'institution.unit.updated'
      AND target_id = 'faca1d00-0000-4000-8000-000000000022'::uuid),
  'the event contains actor, target, fixed code/result, and database time'
);
SELECT is(
  (SELECT audit_before
   FROM private.sigs_security_audit_events
   WHERE event_code = 'institution.unit.updated'
     AND target_id = 'faca1d00-0000-4000-8000-000000000022'::uuid),
  jsonb_build_object(
    'name', 'Unidade sintética antes da atualização',
    'code', 'pgtap-update-audit-unit-01',
    'status', 'active'
  ),
  'the audit snapshot records only the three allowed previous values'
);
SELECT is(
  (SELECT audit_after
   FROM private.sigs_security_audit_events
   WHERE event_code = 'institution.unit.updated'
     AND target_id = 'faca1d00-0000-4000-8000-000000000022'::uuid),
  jsonb_build_object(
    'name', 'Unidade sintética atualizada',
    'code', 'pgtap-update-audit-unit-02',
    'status', 'inactive'
  ),
  'the audit snapshot records only the three allowed new values'
);
UPDATE public.units
SET code = NULL
WHERE id = 'faca1d00-0000-4000-8000-000000000022'; -- gitleaks:allow: synthetic target UUID for pgTAP only
SELECT ok(
  (SELECT audit_before ? 'code'
      AND audit_after ? 'code'
      AND jsonb_typeof(audit_after->'code') = 'null'
    FROM private.sigs_security_audit_events
    WHERE event_code = 'institution.unit.updated'
      AND target_id = 'faca1d00-0000-4000-8000-000000000022'::uuid
      AND audit_after->>'name' = 'Unidade sintética atualizada'),
  'the optional unit code may be null while remaining explicitly present in both snapshots'
);
SELECT throws_ok(
  $$INSERT INTO private.sigs_security_audit_events (
       event_code, target_type, target_id, result
     ) VALUES (
       'institution.unit.updated', 'unit',
       'faca1d00-0000-4000-8000-000000000022', 'success'
     )$$,
  '23514', NULL,
  'unit update audit events require both before and after snapshots'
);
SELECT is(
  (SELECT count(*)::integer FROM public.user_unit_assignments
   WHERE unit_id = 'faca1d00-0000-4000-8000-000000000022'::uuid),
  0,
  'the metadata update candidate creates no user-to-unit assignment'
);

SELECT set_config('request.jwt.claim.sub', '', true);
CREATE TEMP TABLE unit_update_audit_event_count_before AS
SELECT count(*)::integer AS event_count
FROM private.sigs_security_audit_events
WHERE event_code = 'institution.unit.updated';
SELECT throws_ok(
  $$UPDATE public.units SET name = 'Nome não autorizado'
    WHERE id = 'faca1d00-0000-4000-8000-000000000022'$$,
  '23502', NULL,
  'unit update without an authenticated actor is rejected'
);
SELECT is(
  (SELECT name FROM public.units
   WHERE id = 'faca1d00-0000-4000-8000-000000000022'::uuid),
  'Unidade sintética atualizada',
  'a rejected unauthenticated update leaves unit metadata unchanged'
);
SELECT is(
  (SELECT count(*)::integer
   FROM private.sigs_security_audit_events
   WHERE event_code = 'institution.unit.updated'),
  (SELECT event_count FROM unit_update_audit_event_count_before),
  'a rejected update does not add a success audit event'
);

SELECT set_config(
  'request.jwt.claim.sub',
  'faca1d00-0000-4000-8000-000000000021',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
ALTER TABLE private.sigs_security_audit_events
  ADD CONSTRAINT pgtap_force_unit_update_audit_insert_failure
  CHECK (event_code <> 'institution.unit.updated') NOT VALID;
SELECT throws_ok(
  $$UPDATE public.units SET name = 'Atualização revertida'
    WHERE id = 'faca1d00-0000-4000-8000-000000000022'$$,
  '23514', NULL,
  'an audit insert failure aborts the unit update'
);
ALTER TABLE private.sigs_security_audit_events
  DROP CONSTRAINT pgtap_force_unit_update_audit_insert_failure;
SELECT is(
  (SELECT name FROM public.units
   WHERE id = 'faca1d00-0000-4000-8000-000000000022'::uuid),
  'Unidade sintética atualizada',
  'an audit insert failure rolls back the unit metadata change'
);

ROLLBACK;
