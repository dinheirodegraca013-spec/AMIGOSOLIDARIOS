BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(16);

SELECT is(
  (SELECT count(*)::integer FROM public.roles),
  20,
  'the candidate role catalog contains the 19 base roles and one unapproved council candidate'
);

SELECT is(
  (SELECT array_agg(code ORDER BY code) FROM public.roles),
  ARRAY[
    'ASSET_OPERATOR', 'AUDITOR', 'BENEFIT_OPERATOR', 'COUNCIL_MEMBER',
    'DIRECTOR', 'DOCTOR', 'DRIVER', 'FINANCIAL_OPERATOR',
    'HOME_CARE_PHYSIOTHERAPIST', 'HOME_CARE_PSYCHOLOGIST',
    'INVENTORY_OPERATOR', 'MANAGER', 'NURSE', 'PHYSIOTHERAPIST',
    'PSYCHOLOGIST', 'RECEPTIONIST', 'SOCIAL_ASSISTANCE', 'SUPER_ADMIN',
    'TEACHER', 'VOLUNTEER'
  ]::text[],
  'all role codes are recognized by the current proposed catalog'
);

SELECT is(
  (SELECT count(*)::integer FROM public.roles),
  (SELECT count(DISTINCT code)::integer FROM public.roles),
  'role codes contain no duplicates'
);

SELECT ok(
  (SELECT is_candidate FROM public.roles WHERE code = 'COUNCIL_MEMBER')
  AND (SELECT count(*) FROM public.roles WHERE is_candidate) = 1,
  'COUNCIL_MEMBER remains the sole candidate role without an implied grant'
);

SELECT is(
  (SELECT count(*)::integer FROM public.permissions),
  31,
  'the candidate permission catalog contains the currently recognized M01-M07 capability codes'
);

SELECT is(
  (SELECT array_agg(code ORDER BY code) FROM public.permissions),
  ARRAY[
    'beneficiary.admin_timeline.read', 'beneficiary.identity.create',
    'beneficiary.identity.read', 'beneficiary.identity.update',
    'config.categories.manage', 'config.categories.read_active',
    'config.contact_channels.manage', 'config.contact_channels.read_active',
    'config.services.departments.manage', 'config.services.manage', 'config.services.read_active',
    'document.manage', 'event.participate',
    'incident.report', 'institution.departments.create',
    'institution.departments.metadata.update', 'institution.departments.read',
    'institution.departments.status.update', 'institution.units.metadata.create',
    'institution.units.metadata.read', 'institution.units.metadata.update',
    'institution.units.status.update', 'notification.own_read',
    'ombudsman.case_handler', 'queue.entries.manage', 'queue.entries.read',
    'reception.visits.manage', 'reception.visits.read',
    'requests.records.manage', 'requests.records.read', 'task.self_read_update'
  ]::text[],
  'permission codes match the currently recognized catalog exactly'
);

SELECT is(
  (SELECT count(*)::integer FROM public.permissions WHERE code = 'config.read_active'),
  0,
  'the prohibited generic configuration-read capability is absent from the catalog'
);

SELECT is(
  (SELECT count(*)::integer FROM public.permissions),
  (SELECT count(DISTINCT code)::integer FROM public.permissions),
  'permission codes contain no duplicates'
);

SELECT ok(
  (SELECT count(*) FROM public.permissions
   WHERE code IN ('task.self_read_update', 'notification.own_read')) = 2,
  'the two explicitly role-mapped self-scoped capabilities named in the proposal exist in the catalog'
);

SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions),
  0,
  'no role-permission mapping is persisted while the full resource/action/scope matrix remains unhomologated'
);

SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions WHERE is_approved),
  0,
  'no candidate permission mapping is approved or operational'
);

SELECT is(
  (SELECT count(*)::integer FROM public.user_roles),
  0,
  'no user receives a role assignment from the candidate matrix'
);

SELECT ok(
  (SELECT bool_and(relrowsecurity)
   FROM pg_class
   WHERE oid IN (
     'public.roles'::regclass,
     'public.permissions'::regclass,
     'public.role_permissions'::regclass,
     'public.user_roles'::regclass
   )),
  'all RBAC catalog and assignment tables remain protected by RLS'
);

SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'public'
     AND tablename IN ('roles', 'permissions', 'role_permissions', 'user_roles')),
  0,
  'no policy enables positive RBAC data access before institutional approval'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon', 'public.permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon', 'public.role_permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.role_permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.role_permissions', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon', 'public.user_roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.user_roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.user_roles', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles have no table privileges on any RBAC catalog or assignment table'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid IN (
      'public.roles'::regclass,
      'public.permissions'::regclass,
      'public.role_permissions'::regclass,
      'public.user_roles'::regclass
    )
      AND privilege.grantee = 0
  ),
  'PUBLIC has no table privileges on any RBAC catalog or assignment table'
);

SELECT * FROM finish();

ROLLBACK;
