BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(33);

SELECT has_table('public', 'services', 'the M02 service catalog candidate exists');
SELECT has_table('public', 'service_versions', 'the service version history exists');
SELECT ok(
  EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'services'
      AND column_name = 'status' AND is_nullable = 'NO'
      AND column_default IS NULL
  ),
  'service status is required and has no inferred default'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.services'::regclass
      AND conname = 'services_unit_id_fkey'
      AND confdeltype = 'r'
  ),
  'a service cannot outlive its referenced unit through a cascading delete'
);
SELECT ok(
  (SELECT relrowsecurity AND relforcerowsecurity
   FROM pg_class WHERE oid = 'public.services'::regclass)
  AND (SELECT relrowsecurity AND relforcerowsecurity
       FROM pg_class WHERE oid = 'public.service_versions'::regclass),
  'both service tables enable and force row-level security'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('services', 'service_versions')
  ),
  'the draft adds no RLS policies'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.services', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.services', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.services', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon', 'public.service_versions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.service_versions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.service_versions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid IN (
      'public.services'::regclass,
      'public.service_versions'::regclass
    )
      AND privilege.grantee = 0
  ),
  'PUBLIC and API roles have no table privileges'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.permissions
   WHERE code IN ('config.services.read_active', 'config.services.manage')),
  2,
  'service capabilities are cataloged as candidates'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.role_permissions
   WHERE permission_code IN ('config.services.read_active', 'config.services.manage')),
  0,
  'no role receives a service capability'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_roles),
  0,
  'the draft creates no user-role assignments'
);
SELECT is(
  (SELECT count(*)::integer FROM public.services),
  0,
  'the draft seeds no service or institutional value'
);

SELECT set_config(
  'request.jwt.claim.sub',
  'faca1d00-0000-4000-8000-000000000031',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
INSERT INTO auth.users (id)
VALUES ('faca1d00-0000-4000-8000-000000000031'); -- gitleaks:allow: synthetic actor UUID for pgTAP only

INSERT INTO public.units (id, organization_id, name, code)
SELECT 'faca1d00-0000-4000-8000-000000000032'::uuid, id,
       'Unidade sintética do catálogo de serviços', 'pgtap-service-unit-01'
FROM public.organizations
WHERE singleton_key = true; -- gitleaks:allow: synthetic target UUID for pgTAP only

INSERT INTO public.services (id, unit_id, name, status, created_by, updated_by)
VALUES (
  'faca1d00-0000-4000-8000-000000000033',
  'faca1d00-0000-4000-8000-000000000032',
  'Serviço sintético de teste',
  'active',
  'faca1d00-0000-4000-8000-000000000031',
  'faca1d00-0000-4000-8000-000000000031'
); -- gitleaks:allow: synthetic fixture UUIDs for pgTAP only

SELECT is(
  (SELECT version FROM public.services
   WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid),
  1,
  'the database assigns initial service version one'
);
SELECT ok(
  (SELECT created_by = 'faca1d00-0000-4000-8000-000000000031'::uuid
      AND updated_by = created_by
      AND created_at = updated_at
    FROM public.services
    WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid),
  'service authorship and timestamps are derived by the database'
);
SELECT is(
  (SELECT count(*)::integer FROM public.service_versions
   WHERE service_id = 'faca1d00-0000-4000-8000-000000000033'::uuid
     AND version = 1 AND name = 'Serviço sintético de teste'
     AND status = 'active'
     AND actor_id = 'faca1d00-0000-4000-8000-000000000031'::uuid),
  1,
  'service creation atomically records its first version'
);
SELECT ok(
  (SELECT unit_id = 'faca1d00-0000-4000-8000-000000000032'::uuid
      AND previous_version IS NULL
      AND version = 1
      AND changed_at IS NOT NULL
    FROM public.service_versions
    WHERE service_id = 'faca1d00-0000-4000-8000-000000000033'::uuid
      AND version = 1),
  'the initial version records unit scope, predecessor, and database time'
);

UPDATE public.services
SET name = 'Serviço sintético atualizado', version = 99,
    updated_by = '00000000-0000-4000-8000-000000000001',
    updated_at = '2000-01-01T00:00:00Z'
WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid;

SELECT ok(
  (SELECT version = 2
      AND updated_by = 'faca1d00-0000-4000-8000-000000000031'::uuid
      AND updated_at > '2000-01-01T00:00:00Z'::timestamptz
    FROM public.services
    WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid),
  'updates increment version and override forged actor and timestamp'
);
SELECT ok(
  (SELECT unit_id = 'faca1d00-0000-4000-8000-000000000032'::uuid
      AND previous_version = 1
      AND version = 2
      AND actor_id = 'faca1d00-0000-4000-8000-000000000031'::uuid
      AND changed_at > '2000-01-01T00:00:00Z'::timestamptz
    FROM public.service_versions
    WHERE service_id = 'faca1d00-0000-4000-8000-000000000033'::uuid
      AND version = 2),
  'the next version preserves predecessor, unit scope, actor, and database time'
);
WITH stale_update AS (
  UPDATE public.services
  SET name = 'Atualização obsoleta', version = 2
  WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid
    AND version = 1
  RETURNING id
)
SELECT is(
  (SELECT count(*)::integer FROM stale_update),
  0,
  'a compare-and-swap update with a stale version changes no row'
);
SELECT is(
  (SELECT name FROM public.services
   WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid),
  'Serviço sintético atualizado',
  'a stale compare-and-swap preserves the current service version'
);
SELECT is(
  (SELECT count(*)::integer FROM public.service_versions
   WHERE service_id = 'faca1d00-0000-4000-8000-000000000033'::uuid),
  2,
  'each service update appends a history version'
);

CREATE FUNCTION private.pgtap_reject_service_version_for_test()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  RAISE EXCEPTION 'Synthetic history writer failure.'
    USING ERRCODE = '23514';
END;
$function$;
CREATE TRIGGER pgtap_reject_service_version_for_test
  BEFORE INSERT ON public.service_versions
  FOR EACH ROW EXECUTE FUNCTION private.pgtap_reject_service_version_for_test();
SELECT throws_ok(
  $$UPDATE public.services
    SET name = 'Atualização cuja trilha falha', version = 3
    WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid$$,
  '23514', 'Synthetic history writer failure.',
  'a history failure aborts the service update transaction'
);
SELECT is(
  (SELECT name FROM public.services
   WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid),
  'Serviço sintético atualizado',
  'a history failure leaves the current service row unchanged'
);
SELECT is(
  (SELECT count(*)::integer FROM public.service_versions
   WHERE service_id = 'faca1d00-0000-4000-8000-000000000033'::uuid),
  2,
  'a history failure leaves no partial version'
);
DROP TRIGGER pgtap_reject_service_version_for_test ON public.service_versions;
DROP FUNCTION private.pgtap_reject_service_version_for_test();

SELECT throws_ok(
  $$DELETE FROM public.services
    WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid$$,
  '42501', NULL,
  'physical service deletion is prohibited'
);
SELECT throws_ok(
  $$TRUNCATE TABLE public.services$$,
  '0A000', NULL,
  'a service with version history cannot be truncated alone'
);
SELECT throws_ok(
  $$TRUNCATE TABLE public.service_versions, public.services$$,
  '0A000', NULL,
  'foreign-key dependencies prevent truncating the service catalog with its history'
);
SELECT throws_ok(
  $$UPDATE public.service_versions SET name = 'Histórico alterado'
    WHERE service_id = 'faca1d00-0000-4000-8000-000000000033'::uuid
      AND version = 1$$,
  '42501', NULL,
  'service version history cannot be updated'
);
SELECT throws_ok(
  $$TRUNCATE TABLE public.service_versions$$,
  '42501', NULL,
  'service version history cannot be truncated'
);

SELECT set_config('request.jwt.claim.sub', '', true);
CREATE TEMP TABLE service_history_count_before AS
SELECT count(*)::integer AS version_count FROM public.service_versions;
SELECT throws_ok(
  $$UPDATE public.services SET name = 'Sem ator'
    WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid$$,
  '23502', NULL,
  'service update without an authenticated actor is rejected'
);
SELECT is(
  (SELECT name FROM public.services
   WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid),
  'Serviço sintético atualizado',
  'rejected unauthenticated service update leaves the current row unchanged'
);
SELECT is(
  (SELECT count(*)::integer FROM public.service_versions),
  (SELECT version_count FROM service_history_count_before),
  'rejected service update does not append a history version'
);

SELECT set_config(
  'request.jwt.claim.sub',
  'faca1d00-0000-4000-8000-000000000031',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only

INSERT INTO public.units (id, organization_id, name, code)
SELECT 'faca1d00-0000-4000-8000-000000000034'::uuid, id,
       'Unidade sintética inativa', 'pgtap-service-unit-inactive'
FROM public.organizations
WHERE singleton_key = true; -- gitleaks:allow: synthetic target UUID for pgTAP only
UPDATE public.units
SET status = 'inactive'
WHERE id = 'faca1d00-0000-4000-8000-000000000034'::uuid;
SELECT throws_ok(
  $$INSERT INTO public.services (unit_id, name, status, created_by, updated_by)
    VALUES ('faca1d00-0000-4000-8000-000000000034', 'Serviço em unidade inativa', 'active',
            'faca1d00-0000-4000-8000-000000000031', 'faca1d00-0000-4000-8000-000000000031')$$,
  '23514', NULL,
  'service creation for an inactive unit is rejected'
);

UPDATE public.services
SET status = 'inactive'
WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid;
SELECT throws_ok(
  $$UPDATE public.services SET status = 'active'
    WHERE id = 'faca1d00-0000-4000-8000-000000000033'::uuid$$,
  '23514', 'An inactive service cannot be reactivated.',
  'service reactivation is rejected while remaining undefined by D00-09'
);

ROLLBACK;
