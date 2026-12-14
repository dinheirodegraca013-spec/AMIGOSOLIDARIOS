BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(48);

SELECT has_table('public', 'roles', 'the fixed role catalog exists');
SELECT has_table('public', 'permissions', 'the permission catalog exists');
SELECT has_table('public', 'role_permissions', 'the explicit role-permission relation exists');
SELECT has_table('public', 'user_roles', 'the explicit user-role assignment relation exists');

SELECT is(
  (SELECT count(*)::integer FROM public.roles),
  20,
  'the proposed RBAC contains the 19 base roles and the candidate council role'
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
  'role codes match the proposed matrix exactly'
);
SELECT is(
  (SELECT is_candidate FROM public.roles WHERE code = 'COUNCIL_MEMBER'),
  true,
  'COUNCIL_MEMBER remains explicitly marked as a candidate role'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM public.roles WHERE code <> 'COUNCIL_MEMBER' AND is_candidate
  ),
  'the 19 base roles are not marked as candidate roles'
);

SELECT is(
  (SELECT array_agg(code ORDER BY code) FROM public.permissions),
  ARRAY[
    'beneficiary.admin_timeline.read', 'beneficiary.identity.create',
    'beneficiary.identity.read', 'beneficiary.identity.update',
    'config.categories.manage', 'config.categories.read_active',
    'config.contact_channels.manage', 'config.contact_channels.read_active',
    'config.services.departments.manage', 'config.services.manage',
    'config.services.read_active', 'document.manage', 'event.participate',
    'incident.report', 'institution.departments.create',
    'institution.departments.metadata.update', 'institution.departments.read',
    'institution.departments.status.update', 'institution.units.metadata.create',
    'institution.units.metadata.read', 'institution.units.metadata.update',
    'institution.units.status.update',
    'notification.own_read', 'ombudsman.case_handler', 'queue.entries.manage',
    'queue.entries.read', 'reception.visits.manage', 'reception.visits.read',
    'requests.records.manage', 'requests.records.read', 'task.self_read_update'
  ]::text[],
  'the base and M01-M07 candidate capability codes are cataloged without granting access'
);
SELECT is(
  (SELECT count(*)::integer FROM public.permissions WHERE code = 'config.read_active'),
  0,
  'the generic configuration-read permission is absent'
);
SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions WHERE is_approved),
  0,
  'no role-permission mapping is approved or active before institutional homologation'
);
SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions),
  0,
  'no candidate permission grants are seeded before institutional homologation'
);
SELECT is(
  (SELECT count(*)::integer FROM public.user_roles),
  0,
  'no user is assigned a role by this foundation migration'
);

SELECT ok(
  (SELECT bool_and(c.relrowsecurity)
   FROM pg_class AS c
   WHERE c.oid IN (
     'public.roles'::regclass,
     'public.permissions'::regclass,
     'public.role_permissions'::regclass,
     'public.user_roles'::regclass
   )),
  'RLS is enabled on every RBAC table'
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
  'anon, authenticated, and service_role cannot access RBAC tables'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS c
    CROSS JOIN LATERAL aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) AS acl
    WHERE c.oid IN (
      'public.roles'::regclass,
      'public.permissions'::regclass,
      'public.role_permissions'::regclass,
      'public.user_roles'::regclass
    )
      AND acl.grantee = 0
  ),
  'PUBLIC has no privileges on RBAC tables'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'public'
     AND tablename IN ('roles', 'permissions', 'role_permissions', 'user_roles')),
  0,
  'no RLS policies enable RBAC access before homologation'
);

SELECT ok(
  (SELECT column_default LIKE '%false%'
   FROM information_schema.columns
   WHERE table_schema = 'public'
     AND table_name = 'role_permissions'
     AND column_name = 'is_approved'),
  'a role-permission mapping defaults to unapproved'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'user_roles'
      AND column_name = 'valid_from' AND is_nullable = 'NO'
  )
  AND EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'user_roles'
      AND column_name = 'valid_until'
  ),
  'user-role assignments carry an explicit validity interval'
);

INSERT INTO auth.users (id)
VALUES ('f7a0f3b3-1c24-4e42-8b15-00b181a00c01'); -- gitleaks:allow: deterministic synthetic UUID for pgTAP only

SELECT throws_ok(
  $$INSERT INTO public.user_roles (auth_user_id, role_code, scope_type, unit_id, valid_from, assigned_by)
    VALUES ('f7a0f3b3-1c24-4e42-8b15-00b181a00c01', 'MANAGER', 'unit', NULL, now(), 'f7a0f3b3-1c24-4e42-8b15-00b181a00c01')$$,
  '23514',
  NULL,
  'a unit-scoped assignment without a unit is rejected'
);
SELECT throws_ok(
  $$INSERT INTO public.user_roles (auth_user_id, role_code, scope_type, unit_id, valid_from, valid_until, assigned_by)
    VALUES ('f7a0f3b3-1c24-4e42-8b15-00b181a00c01', 'MANAGER', 'institution', NULL, now(), now(), 'f7a0f3b3-1c24-4e42-8b15-00b181a00c01')$$,
  '23514',
  NULL,
  'an assignment validity interval must be positive'
);
SELECT throws_ok(
  $$INSERT INTO public.role_permissions (role_code, permission_code, scope_type, is_approved, approved_at, approved_by)
    VALUES ('MANAGER', 'config.unrecognized_catalog.read', 'institution', true, NULL, NULL)$$,
  '23514',
  NULL,
  'an approved mapping must include an approver and timestamp'
);
SELECT throws_ok(
  $$INSERT INTO public.role_permissions (role_code, permission_code, scope_type, is_approved, approved_at, approved_by)
    VALUES ('MANAGER', 'document.manage', 'institution', true, now(), NULL)$$,
  '23514',
  NULL,
  'an approved mapping cannot omit its approver'
);
DELETE FROM public.role_permissions WHERE role_code = 'MANAGER' AND permission_code = 'document.manage';
SELECT throws_ok(
  $$INSERT INTO public.role_permissions (role_code, permission_code, scope_type, is_approved, approved_at, approved_by)
    VALUES ('MANAGER', 'event.participate', 'institution', true, NULL, 'f7a0f3b3-1c24-4e42-8b15-00b181a00c01')$$,
  '23514',
  NULL,
  'an approved mapping cannot omit its approval timestamp'
);
DELETE FROM public.role_permissions WHERE role_code = 'MANAGER' AND permission_code = 'event.participate';
SELECT throws_ok(
  $$INSERT INTO public.role_permissions (role_code, permission_code, scope_type, is_approved, approved_at, approved_by)
    VALUES ('MANAGER', 'config.unrecognized_catalog.read', 'institution', false, now(), 'f7a0f3b3-1c24-4e42-8b15-00b181a00c01')$$,
  '23514',
  NULL,
  'an unapproved mapping cannot claim approval metadata'
);
SELECT throws_ok(
  $$INSERT INTO public.role_permissions (role_code, permission_code, scope_type)
    VALUES ('MANAGER', 'config.unrecognized_catalog.read', 'institution')$$,
  '23503',
  NULL,
  'a role mapping rejects a permission code that is absent from the catalog'
);
SELECT throws_ok(
  $$INSERT INTO public.role_permissions (role_code, permission_code, scope_type, is_approved, approved_at, approved_by)
    VALUES ('MANAGER', 'incident.report', 'institution', false, now(), NULL)$$,
  '23514',
  NULL,
  'an unapproved mapping cannot contain only an approval timestamp'
);
DELETE FROM public.role_permissions WHERE role_code = 'MANAGER' AND permission_code = 'incident.report';
SELECT throws_ok(
  $$INSERT INTO public.role_permissions (role_code, permission_code, scope_type, is_approved, approved_at, approved_by)
    VALUES ('MANAGER', 'notification.own_read', 'institution', false, NULL, 'f7a0f3b3-1c24-4e42-8b15-00b181a00c01')$$,
  '23514',
  NULL,
  'an unapproved mapping cannot contain only an approver'
);
DELETE FROM public.role_permissions WHERE role_code = 'MANAGER' AND permission_code = 'notification.own_read';
SELECT lives_ok(
  $$INSERT INTO public.role_permissions (role_code, permission_code, scope_type, is_approved, approved_at, approved_by)
    VALUES ('MANAGER', 'task.self_read_update', 'institution', true, now(), 'f7a0f3b3-1c24-4e42-8b15-00b181a00c01')$$,
  'an approved mapping with complete approval metadata satisfies the constraint'
);
DELETE FROM public.role_permissions
WHERE role_code = 'MANAGER' AND permission_code = 'task.self_read_update';

SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions WHERE is_approved),
  0,
  'negative approval tests leave no active grant behind'
);
SELECT is(
  (SELECT count(*)::integer FROM public.user_roles),
  0,
  'negative assignment tests leave no user-role assignment behind'
);

CREATE TEMP TABLE rbac_assignment_fixture (
  actor_id uuid NOT NULL,
  other_user_id uuid NOT NULL DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL DEFAULT gen_random_uuid(),
  other_unit_id uuid NOT NULL DEFAULT gen_random_uuid(),
  membership_id uuid
);

INSERT INTO rbac_assignment_fixture (actor_id)
VALUES ('f7a0f3b3-1c24-4e42-8b15-00b181a00c01');

INSERT INTO auth.users (id)
SELECT other_user_id FROM rbac_assignment_fixture;

DO $$
BEGIN
  PERFORM set_config('request.jwt.claim.sub', actor_id::text, true)
  FROM rbac_assignment_fixture;
END;
$$;

INSERT INTO public.units (id, organization_id, name)
SELECT fixture.unit_id, org.id, 'RBAC test unit'
FROM rbac_assignment_fixture AS fixture CROSS JOIN public.organizations AS org
UNION ALL
SELECT fixture.other_unit_id, org.id, 'RBAC other test unit'
FROM rbac_assignment_fixture AS fixture CROSS JOIN public.organizations AS org;

WITH membership AS (
  INSERT INTO public.user_unit_assignments (auth_user_id, unit_id)
  SELECT actor_id, unit_id FROM rbac_assignment_fixture
  RETURNING assignment_id
)
UPDATE rbac_assignment_fixture
SET membership_id = membership.assignment_id
FROM membership;


SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by)
    SELECT actor_id, 'MANAGER', 'unit', unit_id, NULL, actor_id
    FROM rbac_assignment_fixture$$,
  '23514',
  NULL,
  'a unit role requires a membership period'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by)
    SELECT actor_id, 'DIRECTOR', 'institution', NULL, membership_id, actor_id
    FROM rbac_assignment_fixture$$,
  '23514',
  NULL,
  'an institution role cannot reference a membership period'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by)
    SELECT other_user_id, 'MANAGER', 'unit', unit_id, membership_id, actor_id
    FROM rbac_assignment_fixture$$,
  '23503',
  NULL,
  'a unit role cannot borrow another user''s membership'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by)
    SELECT actor_id, 'MANAGER', 'unit', other_unit_id, membership_id, actor_id
    FROM rbac_assignment_fixture$$,
  '23503',
  NULL,
  'a unit role cannot borrow membership in another unit'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by)
    SELECT actor_id, 'MANAGER', 'unit', unit_id, gen_random_uuid(), actor_id
    FROM rbac_assignment_fixture$$,
  '23503',
  NULL,
  'a unit role cannot reference a missing membership period'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by, is_approved)
    SELECT actor_id, 'DIRECTOR', 'institution', NULL, NULL, actor_id, true
    FROM rbac_assignment_fixture$$,
  '23514',
  NULL,
  'an approved role needs both approval fields'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by, is_approved, approved_at)
    SELECT actor_id, 'DIRECTOR', 'institution', NULL, NULL, actor_id, true, now()
    FROM rbac_assignment_fixture$$,
  '23514',
  NULL,
  'an approved role cannot omit the approver'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by, is_approved, approved_by)
    SELECT actor_id, 'DIRECTOR', 'institution', NULL, NULL, actor_id, true, actor_id
    FROM rbac_assignment_fixture$$,
  '23514',
  NULL,
  'an approved role cannot omit the approval timestamp'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by, approved_at)
    SELECT actor_id, 'DIRECTOR', 'institution', NULL, NULL, actor_id, now()
    FROM rbac_assignment_fixture$$,
  '23514',
  NULL,
  'a pending role cannot carry an approval timestamp'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by, approved_by)
    SELECT actor_id, 'DIRECTOR', 'institution', NULL, NULL, actor_id, actor_id
    FROM rbac_assignment_fixture$$,
  '23514',
  NULL,
  'a pending role cannot carry an approver'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by, approved_at, approved_by)
    SELECT actor_id, 'DIRECTOR', 'institution', NULL, NULL, actor_id, now(), actor_id
    FROM rbac_assignment_fixture$$,
  '23514',
  NULL,
  'a pending role cannot carry both approval fields'
);

SELECT throws_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by, is_approved, approved_at, approved_by)
    SELECT actor_id, 'DIRECTOR', 'institution', NULL, NULL, actor_id, true, now(), gen_random_uuid()
    FROM rbac_assignment_fixture$$,
  '23503',
  NULL,
  'an approver must reference an existing Auth user'
);

SELECT lives_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by)
    SELECT actor_id, 'DIRECTOR', 'institution', NULL, NULL, actor_id
    FROM rbac_assignment_fixture$$,
  'an institution role can omit a membership period'
);

SELECT lives_ok(
  $$INSERT INTO public.user_roles (
      auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by, is_approved, approved_at, approved_by)
    SELECT actor_id, 'MANAGER', 'unit', unit_id, membership_id, actor_id, true, now(), other_user_id
    FROM rbac_assignment_fixture$$,
  'an approved unit role can reference the exact user''s membership period'
);

SELECT throws_ok(
  $$DELETE FROM public.user_unit_assignments
    WHERE assignment_id = (SELECT membership_id FROM rbac_assignment_fixture)$$,
  '23503',
  NULL,
  'referenced membership history cannot be deleted'
);

SELECT lives_ok(
  $$UPDATE public.user_unit_assignments
    SET ended_at = clock_timestamp()
    WHERE assignment_id = (SELECT membership_id FROM rbac_assignment_fixture)$$,
  'ending a membership retains its historic reference'
);

SELECT is(
  (SELECT count(*)::integer
   FROM public.user_roles AS role_assignment
   JOIN public.user_unit_assignments AS membership
     ON membership.assignment_id = role_assignment.unit_assignment_id
   WHERE membership.ended_at IS NOT NULL),
  1,
  'the role still points to the ended membership period'
);

SELECT * FROM finish();

ROLLBACK;
