BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(8);

SELECT is(
  (SELECT description FROM public.permissions
   WHERE code = 'institution.units.metadata.create'),
  'Unhomologated M01 candidate: create only unit metadata (required name and optional code; status defaults to active) under the singleton institution; unit assignments, accounts, roles, permissions, and operational records are excluded; authority and field allowlists remain pending.',
  'unit creation is cataloged only as a narrowly scoped unhomologated candidate'
);

SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions),
  0,
  'the candidate capability is not assigned to any role'
);
SELECT is(
  (SELECT count(*)::integer FROM public.user_roles),
  0,
  'the candidate capability does not assign any user a role'
);
SELECT ok(
  (SELECT bool_and(relrowsecurity)
   FROM pg_class
   WHERE oid IN (
     'public.units'::regclass,
     'public.permissions'::regclass,
     'public.role_permissions'::regclass,
     'public.user_roles'::regclass
   )),
  'unit and RBAC tables remain protected by RLS'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'public'
     AND tablename IN ('units', 'permissions', 'role_permissions', 'user_roles')),
  0,
  'no policy opens unit or RBAC access before homologation'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.units', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.units', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.units', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles still cannot access units'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon', 'public.role_permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.role_permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.role_permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon', 'public.user_roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.user_roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.user_roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles still cannot access RBAC tables'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM public.role_permissions
    WHERE permission_code = 'institution.units.metadata.create'
  ),
  'the candidate capability has no role grant'
);

ROLLBACK;
