BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(5);

SELECT is(
  (SELECT array_agg(code ORDER BY code) FROM public.permissions
   WHERE code LIKE 'institution.departments.%'),
  ARRAY[
    'institution.departments.create',
    'institution.departments.metadata.update',
    'institution.departments.read',
    'institution.departments.status.update'
  ]::text[],
  'all four department endpoint capability codes exist in the candidate catalog'
);
SELECT is(
  (SELECT count(*)::integer FROM public.permissions
   WHERE code LIKE 'institution.departments.%' AND description LIKE 'M01 local candidate:%'),
  4,
  'all four department capabilities are explicitly marked as local candidates'
);
SELECT is(
  (SELECT count(*)::integer FROM public.role_permissions mapping
   JOIN public.permissions permission ON permission.code = mapping.permission_code
   WHERE permission.code LIKE 'institution.departments.%'),
  0,
  'department capabilities have no role-permission mappings'
);
SELECT is(
  (SELECT count(*)::integer FROM public.user_roles),
  0,
  'no user role assignments are created for department capabilities'
);
SELECT is(
  (SELECT count(*)::integer FROM public.user_department_assignments),
  0,
  'no department membership assignments are created'
);

SELECT * FROM finish();
ROLLBACK;
