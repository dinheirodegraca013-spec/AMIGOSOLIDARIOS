BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(31);

SELECT has_table('public', 'config_categories', 'candidate category catalog exists');
SELECT has_table('public', 'config_category_versions', 'candidate category history exists');
SELECT ok(
  (SELECT relrowsecurity AND relforcerowsecurity
   FROM pg_class WHERE oid = 'public.config_categories'::regclass)
  AND (SELECT relrowsecurity AND relforcerowsecurity
       FROM pg_class WHERE oid = 'public.config_category_versions'::regclass),
  'both category tables enable and force RLS'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'public'
     AND tablename IN ('config_categories', 'config_category_versions')),
  0,
  'the candidate adds no RLS policies'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.config_categories', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.config_categories', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.config_categories', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon', 'public.config_category_versions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.config_category_versions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.config_category_versions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid IN (
      'public.config_categories'::regclass,
      'public.config_category_versions'::regclass
    )
      AND privilege.grantee = 0
  ),
  'PUBLIC and API roles have no table privileges'
);
SELECT is(
  (SELECT count(*)::integer FROM public.permissions
   WHERE code IN ('config.categories.read_active', 'config.categories.manage')),
  2,
  'candidate category capabilities are cataloged'
);
SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions
   WHERE permission_code IN ('config.categories.read_active', 'config.categories.manage')),
  0,
  'no role receives a category capability'
);
SELECT is((SELECT count(*)::integer FROM public.user_roles), 0, 'no user-role assignments are added');
SELECT is((SELECT count(*)::integer FROM public.config_categories), 0, 'no category values are seeded');

SELECT set_config(
  'request.jwt.claim.sub',
  'faca1d00-0000-4000-8000-000000000051',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
INSERT INTO auth.users (id)
VALUES ('faca1d00-0000-4000-8000-000000000051'); -- gitleaks:allow: synthetic actor UUID for pgTAP only
INSERT INTO public.units (id, organization_id, name, code)
SELECT 'faca1d00-0000-4000-8000-000000000052'::uuid, id,
       'Unidade sintética de categorias', 'pgtap-category-unit-01'
FROM public.organizations
WHERE singleton_key = true; -- gitleaks:allow: synthetic target UUID for pgTAP only

INSERT INTO public.config_categories (id, unit_id, name, status, created_by, updated_by)
VALUES (
  'faca1d00-0000-4000-8000-000000000053',
  'faca1d00-0000-4000-8000-000000000052',
  'Categoria sintética',
  'active',
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000001'
); -- gitleaks:allow: synthetic fixture UUIDs for pgTAP only

SELECT ok(
  (SELECT id <> 'faca1d00-0000-4000-8000-000000000053'::uuid
      AND version = 1
   FROM public.config_categories WHERE name = 'Categoria sintética'),
  'the database generates identity and initial version'
);
SELECT ok(
  (SELECT created_by = 'faca1d00-0000-4000-8000-000000000051'::uuid
      AND updated_by = created_by AND created_at = updated_at
   FROM public.config_categories WHERE name = 'Categoria sintética'),
  'actor and timestamps are assigned by the database'
);
SELECT is(
  (SELECT count(*)::integer FROM public.config_category_versions
   WHERE name = 'Categoria sintética' AND version = 1
     AND previous_version IS NULL
     AND actor_id = 'faca1d00-0000-4000-8000-000000000051'::uuid),
  1,
  'creation atomically records the first category version'
);

UPDATE public.config_categories
SET name = 'Categoria sintética atualizada', version = 99,
    updated_by = '00000000-0000-4000-8000-000000000001',
    updated_at = '2000-01-01T00:00:00Z'
WHERE name = 'Categoria sintética';
SELECT ok(
  (SELECT version = 2
      AND updated_by = 'faca1d00-0000-4000-8000-000000000051'::uuid
      AND updated_at > '2000-01-01T00:00:00Z'::timestamptz
   FROM public.config_categories WHERE name = 'Categoria sintética atualizada'),
  'updates increment version and replace forged actor and timestamp'
);
SELECT is(
  (SELECT count(*)::integer FROM public.config_category_versions
   WHERE name = 'Categoria sintética atualizada'
     AND version = 2 AND previous_version = 1
     AND actor_id = 'faca1d00-0000-4000-8000-000000000051'::uuid),
  1,
  'the next snapshot records its predecessor and actor'
);
WITH stale_update AS (
  UPDATE public.config_categories
  SET name = 'Alteração obsoleta'
  WHERE name = 'Categoria sintética atualizada' AND version = 1
  RETURNING id
)
SELECT is((SELECT count(*)::integer FROM stale_update), 0, 'stale OCC update changes no category');
SELECT is(
  (SELECT name FROM public.config_categories
   WHERE name = 'Categoria sintética atualizada'),
  'Categoria sintética atualizada',
  'stale OCC update preserves the current value'
);
SELECT is(
  (SELECT count(*)::integer FROM public.config_category_versions),
  2,
  'stale OCC update appends no history'
);

CREATE FUNCTION private.pgtap_reject_category_version_for_test()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  RAISE EXCEPTION 'Synthetic category history failure.' USING ERRCODE = '23514';
END;
$function$;
CREATE TRIGGER pgtap_reject_category_version_for_test
  BEFORE INSERT ON public.config_category_versions
  FOR EACH ROW EXECUTE FUNCTION private.pgtap_reject_category_version_for_test();
SELECT throws_ok(
  $$UPDATE public.config_categories SET name = 'Categoria sem histórico'
    WHERE name = 'Categoria sintética atualizada'$$,
  '23514', 'Synthetic category history failure.',
  'a history failure aborts the category update'
);
SELECT is(
  (SELECT name FROM public.config_categories
   WHERE name = 'Categoria sintética atualizada'),
  'Categoria sintética atualizada',
  'failed history write leaves the category unchanged'
);
SELECT is((SELECT count(*)::integer FROM public.config_category_versions), 2,
  'failed history write appends no partial version');
DROP TRIGGER pgtap_reject_category_version_for_test ON public.config_category_versions;
DROP FUNCTION private.pgtap_reject_category_version_for_test();

SELECT throws_ok(
  $$DELETE FROM public.config_categories
    WHERE name = 'Categoria sintética atualizada'$$,
  '42501', NULL, 'physical category deletion is prohibited'
);
SELECT throws_ok(
  $$UPDATE public.config_category_versions SET name = 'Histórico alterado'
    WHERE version = 1$$,
  '42501', NULL, 'category version history cannot be updated'
);
SELECT throws_ok(
  $$DELETE FROM public.config_category_versions WHERE version = 1$$,
  '42501', NULL, 'category version history cannot be deleted'
);
SELECT throws_ok($$TRUNCATE public.config_categories$$, '0A000', NULL,
  'catalog cannot be truncated independently');
SELECT throws_ok($$TRUNCATE public.config_category_versions$$, '42501', NULL,
  'history cannot be truncated');

UPDATE public.config_categories SET status = 'inactive'
WHERE name = 'Categoria sintética atualizada';
SELECT throws_ok(
  $$UPDATE public.config_categories SET status = 'active'
    WHERE name = 'Categoria sintética atualizada'$$,
  '23514', NULL, 'inactive categories cannot be reactivated before D00-09'
);
SELECT is(
  (SELECT status FROM public.config_categories
   WHERE name = 'Categoria sintética atualizada'),
  'inactive',
  'rejected reactivation leaves the category inactive'
);

UPDATE public.units SET status = 'inactive'
WHERE id = 'faca1d00-0000-4000-8000-000000000052'::uuid;
SELECT throws_ok(
  $$UPDATE public.config_categories SET name = 'Unidade inativa'
    WHERE name = 'Categoria sintética atualizada'$$,
  '23514', NULL, 'category updates for an inactive unit are rejected'
);
SELECT is(
  (SELECT name FROM public.config_categories
   WHERE name = 'Categoria sintética atualizada'),
  'Categoria sintética atualizada',
  'rejected write for inactive unit preserves the category'
);
SELECT is((SELECT count(*)::integer FROM public.config_category_versions), 3,
  'rejected write for inactive unit appends no history');

SELECT set_config('request.jwt.claim.sub', '', true);
SELECT throws_ok(
  $$UPDATE public.config_categories SET name = 'Sem ator'
    WHERE name = 'Categoria sintética atualizada'$$,
  '23502', NULL, 'updates without authenticated actor are rejected'
);
SELECT * FROM finish();
ROLLBACK;
