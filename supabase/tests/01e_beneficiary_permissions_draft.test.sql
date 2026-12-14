BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(7);

SELECT is(
  (
    SELECT array_agg(code || '|' || description ORDER BY code)
    FROM public.permissions
    WHERE code LIKE 'beneficiary.identity.%'
  ),
  ARRAY[
    'beneficiary.identity.create|Unhomologated M03 candidate: create only the draft identity fields full_name and social_name; field, purpose, and scope allowlists remain pending.',
    'beneficiary.identity.read|Unhomologated M03 candidate: read only the draft identity fields full_name and social_name; field, purpose, and scope allowlists remain pending.',
    'beneficiary.identity.update|Unhomologated M03 candidate: update only the draft identity fields full_name and social_name; field, purpose, and scope allowlists remain pending.'
  ]::text[],
  'M03 identity capabilities are explicitly marked as unhomologated and limited to draft fields'
);

SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions),
  0,
  'the candidate catalog does not assign any permission to a role'
);
SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions WHERE is_approved),
  0,
  'no role permission is approved before institutional homologation'
);
SELECT is(
  (SELECT count(*)::integer FROM public.user_roles),
  0,
  'the M03 catalog does not assign a role to any user'
);
SELECT ok(
  (SELECT bool_and(relrowsecurity)
   FROM pg_class
   WHERE oid IN (
     'public.permissions'::regclass,
     'public.role_permissions'::regclass,
     'public.user_roles'::regclass
   )),
  'RBAC tables remain protected by RLS after adding candidate codes'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'public'
     AND tablename IN ('permissions', 'role_permissions', 'user_roles')),
  0,
  'no policy opens RBAC access before homologation'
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

ROLLBACK;
