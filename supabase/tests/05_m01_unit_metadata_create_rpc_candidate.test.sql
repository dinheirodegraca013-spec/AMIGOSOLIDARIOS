BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(14);

SELECT ok(to_regprocedure('public.sigs_unit_metadata_create(text,text)') IS NOT NULL
  AND to_regprocedure('private.sigs_unit_metadata_create(text,text)') IS NOT NULL,
  'public wrapper and private implementation exist');
SELECT ok((SELECT prosecdef AND proconfig @> ARRAY['search_path=""']::text[]
  FROM pg_proc WHERE oid='private.sigs_unit_metadata_create(text,text)'::regprocedure),
  'private implementation is SECURITY DEFINER with an empty search path');
SELECT ok((SELECT prosecdef AND proconfig @> ARRAY['search_path=""']::text[]
  FROM pg_proc WHERE oid='private.sigs_assert_unit_metadata_create()'::regprocedure),
  'authorization assertion is SECURITY DEFINER with an empty search path');
SELECT ok(NOT has_function_privilege('anon','public.sigs_unit_metadata_create(text,text)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_unit_metadata_create(text,text)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_unit_metadata_create(text,text)','EXECUTE')
  AND NOT has_function_privilege('anon','private.sigs_unit_metadata_create(text,text)','EXECUTE')
  AND NOT has_function_privilege('authenticated','private.sigs_unit_metadata_create(text,text)','EXECUTE')
  AND NOT has_function_privilege('service_role','private.sigs_unit_metadata_create(text,text)','EXECUTE'),
  'public and private RPC execution remains closed to API roles');
SELECT is((SELECT count(*)::integer FROM public.role_permissions
  WHERE permission_code='institution.units.metadata.create'),0,
  'candidate permission has no role mapping');
SELECT is((SELECT count(*)::integer FROM public.user_roles),0,
  'candidate permission creates no user assignment');
SELECT ok(NOT has_table_privilege('anon','public.units','SELECT,INSERT,UPDATE,DELETE')
  AND NOT has_table_privilege('authenticated','public.units','SELECT,INSERT,UPDATE,DELETE')
  AND NOT has_table_privilege('service_role','public.units','SELECT,INSERT,UPDATE,DELETE'),
  'API roles have no direct unit table privileges');
SELECT ok((SELECT relrowsecurity AND relforcerowsecurity
  FROM pg_class WHERE oid='public.units'::regclass)
  AND NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='units'),
  'units remains force-RLS with no access policy');

INSERT INTO auth.users(id) VALUES ('faca1d00-0000-4000-8000-000000000081'); -- gitleaks:allow: synthetic pgTAP actor
SELECT set_config('request.jwt.claim.sub','faca1d00-0000-4000-8000-000000000081',true);
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000081","aal":"aal1"}',true);
SELECT throws_ok($$SELECT public.sigs_unit_metadata_create('M01 denied unit',NULL)$$,
  '42501',NULL,'unit creation requires AAL2');
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000081","aal":"aal2"}',true);
SELECT throws_ok($$SELECT public.sigs_unit_metadata_create('M01 denied unit',NULL)$$,
  '42501',NULL,'unit creation requires an approved permission mapping');

INSERT INTO public.roles(code,display_name) VALUES ('M01_TEST_OPERATOR','M01 test operator');
INSERT INTO public.role_permissions(role_code,permission_code,scope_type,is_approved,approved_at,approved_by)
VALUES ('M01_TEST_OPERATOR','institution.units.metadata.create','institution',true,
  transaction_timestamp(),'faca1d00-0000-4000-8000-000000000081');
INSERT INTO public.user_roles(auth_user_id,role_code,scope_type,assigned_by,is_approved,approved_at,approved_by)
VALUES ('faca1d00-0000-4000-8000-000000000081','M01_TEST_OPERATOR','institution',
  'faca1d00-0000-4000-8000-000000000081',true,transaction_timestamp(),
  'faca1d00-0000-4000-8000-000000000081');

SELECT public.sigs_unit_metadata_create('M01 synthetic unit','M01-TEST-01') AS unit_id \gset m01_
SELECT is((SELECT count(*)::integer FROM public.units unit
  JOIN public.organizations organization ON organization.id=unit.organization_id
  WHERE unit.id=:'m01_unit_id'::uuid AND organization.singleton_key
    AND unit.name='M01 synthetic unit' AND unit.code='M01-TEST-01'
    AND unit.status='active' AND unit.created_at=transaction_timestamp()),1,
  'approved RPC creates only allowlisted metadata under the singleton institution');
SELECT is((SELECT count(*)::integer FROM private.sigs_security_audit_events event
  WHERE event.actor_id='faca1d00-0000-4000-8000-000000000081'
    AND event.event_code='institution.unit.created' AND event.target_type='unit'
    AND event.target_id=:'m01_unit_id'::uuid AND event.result='success'),1,
  'audit event records the authenticated actor and created unit ID');
SELECT is((SELECT count(*)::integer FROM public.role_permissions
  WHERE role_code='M01_TEST_OPERATOR' AND permission_code='institution.units.metadata.create'
    AND scope_type='institution' AND unit_id IS NULL AND is_approved),1,
  'the candidate check accepts only an approved institution-scoped mapping');
SELECT throws_ok($$SELECT public.sigs_unit_metadata_create('   ','M01-BAD')$$,
  '23514',NULL,'database rejects blank metadata');
SELECT * FROM finish();
ROLLBACK;

