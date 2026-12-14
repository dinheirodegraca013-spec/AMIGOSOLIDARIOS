BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(31);

SELECT has_table('public', 'contact_channels', 'the M02 contact-channel catalog candidate exists');
SELECT has_table('public', 'contact_channel_versions', 'the contact-channel append-only version history exists');
SELECT ok(
  EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'contact_channels'
      AND column_name = 'status' AND is_nullable = 'NO' AND column_default IS NULL
  ),
  'contact-channel status is required and has no inferred default'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.contact_channels'::regclass
      AND conname = 'contact_channels_unit_id_fkey'
      AND confrelid = 'public.units'::regclass AND confdeltype = 'r'
  )
  AND EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.contact_channel_versions'::regclass
      AND conname = 'contact_channel_versions_unit_id_fkey'
      AND confrelid = 'public.units'::regclass AND confdeltype = 'r'
  ),
  'catalog and history retain restricted unit foreign keys'
);
SELECT ok(
  (SELECT relrowsecurity AND relforcerowsecurity
   FROM pg_class WHERE oid = 'public.contact_channels'::regclass)
  AND (SELECT relrowsecurity AND relforcerowsecurity
       FROM pg_class WHERE oid = 'public.contact_channel_versions'::regclass),
  'both catalog and history enable and force RLS'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'public'
     AND tablename IN ('contact_channels', 'contact_channel_versions')),
  0,
  'the candidate creates no RLS policies'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.contact_channels', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.contact_channels', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.contact_channels', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon', 'public.contact_channel_versions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.contact_channel_versions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.contact_channel_versions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT EXISTS (
    SELECT 1 FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(COALESCE(relation.relacl, acldefault('r', relation.relowner))) AS acl
    WHERE relation.oid IN ('public.contact_channels'::regclass, 'public.contact_channel_versions'::regclass)
      AND acl.grantee = 0
  ),
  'PUBLIC and API roles have no privileges on the catalog or history'
);
SELECT is(
  (SELECT count(*)::integer FROM public.permissions
   WHERE code IN ('config.contact_channels.read_active', 'config.contact_channels.manage')),
  2,
  'only the two resource-specific contact-channel permission candidates are added'
);
SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions
   WHERE permission_code IN ('config.contact_channels.read_active', 'config.contact_channels.manage')),
  0,
  'no role-permission mappings are created'
);
SELECT is((SELECT count(*)::integer FROM public.user_roles), 0, 'no user-role assignments are created');
SELECT is((SELECT count(*)::integer FROM public.contact_channels), 0, 'no institutional channel values are seeded');

SELECT set_config('request.jwt.claim.sub', 'faca1d00-0000-4000-8000-000000000041', true);
INSERT INTO auth.users (id) VALUES ('faca1d00-0000-4000-8000-000000000041');
INSERT INTO public.units (id, organization_id, name, code)
SELECT 'faca1d00-0000-4000-8000-000000000042'::uuid, id,
       'Unidade sintética do catálogo de canais', 'pgtap-contact-channel-unit-01'
FROM public.organizations WHERE singleton_key = true;
SELECT throws_ok(
  $$INSERT INTO public.contact_channels (unit_id, name, status)
    VALUES ('faca1d00-0000-4000-8000-000000000045', 'Unidade inexistente', 'active')$$,
  '23514', NULL, 'a contact channel cannot reference a missing unit'
);

INSERT INTO public.contact_channels (id, unit_id, name, status)
VALUES ('faca1d00-0000-4000-8000-000000000043',
        'faca1d00-0000-4000-8000-000000000042', 'Canal sintético', 'active');
SELECT is(
  (SELECT version FROM public.contact_channels
   WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid),
  1,
  'the database assigns initial version one'
);
SELECT ok(
  (SELECT created_by = 'faca1d00-0000-4000-8000-000000000041'::uuid
      AND updated_by = created_by AND created_at = updated_at
   FROM public.contact_channels
   WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid),
  'actor and timestamps are assigned by the database'
);
SELECT is(
  (SELECT count(*)::integer FROM public.contact_channel_versions
   WHERE contact_channel_id = 'faca1d00-0000-4000-8000-000000000043'::uuid
     AND version = 1 AND name = 'Canal sintético' AND status = 'active'
     AND actor_id = 'faca1d00-0000-4000-8000-000000000041'::uuid),
  1,
  'creation atomically records its first version and actor'
);
SELECT ok(
  (SELECT unit_id = 'faca1d00-0000-4000-8000-000000000042'::uuid
      AND previous_version IS NULL AND version = 1 AND changed_at IS NOT NULL
   FROM public.contact_channel_versions
   WHERE contact_channel_id = 'faca1d00-0000-4000-8000-000000000043'::uuid AND version = 1),
  'history records unit scope, predecessor, and database timestamp'
);

UPDATE public.contact_channels
SET name = 'Canal sintético atualizado', version = 99,
    updated_by = '00000000-0000-4000-8000-000000000001', updated_at = '2000-01-01T00:00:00Z'
WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid;
SELECT ok(
  (SELECT version = 2 AND updated_by = 'faca1d00-0000-4000-8000-000000000041'::uuid
      AND updated_at > '2000-01-01T00:00:00Z'::timestamptz
   FROM public.contact_channels WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid),
  'updates increment version and replace forged actor and timestamp'
);
SELECT ok(
  (SELECT unit_id = 'faca1d00-0000-4000-8000-000000000042'::uuid
      AND previous_version = 1 AND version = 2
      AND actor_id = 'faca1d00-0000-4000-8000-000000000041'::uuid
      AND changed_at > '2000-01-01T00:00:00Z'::timestamptz
   FROM public.contact_channel_versions
   WHERE contact_channel_id = 'faca1d00-0000-4000-8000-000000000043'::uuid AND version = 2),
  'next history snapshot records its predecessor, scope, actor, and database time'
);
WITH stale_update AS (
  UPDATE public.contact_channels SET name = 'stale', version = 2
  WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid AND version = 1 RETURNING id
)
SELECT is((SELECT count(*)::integer FROM stale_update), 0, 'stale compare-and-swap updates affect no row');
SELECT is(
  (SELECT name FROM public.contact_channels WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid),
  'Canal sintético atualizado', 'stale update preserves the latest catalog row'
);
SELECT is(
  (SELECT count(*)::integer FROM public.contact_channel_versions
   WHERE contact_channel_id = 'faca1d00-0000-4000-8000-000000000043'::uuid),
  2, 'each accepted update appends one history snapshot'
);
SELECT throws_ok(
  $$UPDATE public.contact_channels SET unit_id = 'faca1d00-0000-4000-8000-000000000044'
    WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid$$,
  '42501', NULL, 'unit scope is immutable'
);
SELECT throws_ok(
  $$DELETE FROM public.contact_channels WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid$$,
  '42501', NULL, 'physical catalog deletion is prohibited'
);
SELECT throws_ok(
  $$UPDATE public.contact_channel_versions SET name = 'alterado'
    WHERE contact_channel_id = 'faca1d00-0000-4000-8000-000000000043'::uuid AND version = 1$$,
  '42501', NULL, 'version history cannot be updated'
);
SELECT throws_ok(
  $$DELETE FROM public.contact_channel_versions
    WHERE contact_channel_id = 'faca1d00-0000-4000-8000-000000000043'::uuid AND version = 1$$,
  '42501', NULL, 'version history cannot be deleted'
);
SELECT throws_ok($$TRUNCATE public.contact_channels$$, '0A000', NULL, 'catalog cannot be truncated independently');
SELECT throws_ok($$TRUNCATE public.contact_channel_versions, public.contact_channels$$,
  '42501', NULL, 'catalog and history cannot be truncated together');
SELECT throws_ok($$TRUNCATE public.contact_channel_versions$$, '42501', NULL, 'history cannot be truncated');

UPDATE public.contact_channels SET status = 'inactive'
WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid;
SELECT throws_ok(
  $$UPDATE public.contact_channels SET status = 'active'
    WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid$$,
  '23514', NULL, 'inactive channels cannot be reactivated before D00-09'
);
UPDATE public.units SET status = 'inactive'
WHERE id = 'faca1d00-0000-4000-8000-000000000042'::uuid;
SELECT throws_ok(
  $$INSERT INTO public.contact_channels (unit_id, name, status)
    VALUES ('faca1d00-0000-4000-8000-000000000042', 'Bloqueado', 'active')$$,
  '23514', NULL, 'writes for an inactive unit are rejected'
);
SELECT throws_ok(
  $$UPDATE public.contact_channels SET name = 'Bloqueado'
    WHERE id = 'faca1d00-0000-4000-8000-000000000043'::uuid$$,
  '23514', NULL, 'updates targeting an inactive unit are rejected'
);

SELECT * FROM finish();
ROLLBACK;
