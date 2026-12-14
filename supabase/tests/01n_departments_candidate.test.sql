BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(30);

SELECT has_table('public', 'departments', 'department catalog exists');
SELECT has_table('public', 'department_versions', 'append-only department history exists');
SELECT has_table('public', 'user_department_assignments', 'department membership history exists');
SELECT ok((SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.departments'::regclass), 'departments enforce RLS');
SELECT ok((SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.department_versions'::regclass), 'department versions enforce RLS');
SELECT ok((SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.user_department_assignments'::regclass), 'department memberships enforce RLS');
SELECT is((SELECT count(*)::integer FROM public.departments), 0, 'no departments are seeded');
SELECT is((SELECT count(*)::integer FROM public.department_versions), 0, 'no department history is seeded');
SELECT is((SELECT count(*)::integer FROM public.user_department_assignments), 0, 'no department assignments are seeded');
SELECT is((SELECT count(*)::integer FROM pg_policies WHERE schemaname='public' AND tablename IN ('departments','department_versions','user_department_assignments')), 0, 'no policies grant access');
SELECT ok(NOT EXISTS (SELECT 1 FROM pg_class c CROSS JOIN LATERAL aclexplode(COALESCE(c.relacl,acldefault('r',c.relowner))) a WHERE c.oid='public.departments'::regclass AND a.grantee=0)
 AND NOT has_table_privilege('anon','public.departments','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
 AND NOT has_table_privilege('authenticated','public.departments','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
 AND NOT has_table_privilege('service_role','public.departments','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'), 'department catalog has no API grants');
SELECT ok(NOT has_table_privilege('anon','public.user_department_assignments','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
 AND NOT has_table_privilege('authenticated','public.user_department_assignments','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
 AND NOT has_table_privilege('service_role','public.user_department_assignments','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'), 'department memberships have no API grants');
SELECT ok(EXISTS (SELECT 1 FROM pg_constraint WHERE conname='user_department_assignments_department_scope_fkey')
 AND EXISTS (SELECT 1 FROM pg_constraint WHERE conname='user_department_assignments_unit_period_scope_fkey'), 'membership FKs enforce department unit and exact user-unit period');
SELECT ok(EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='user_department_assignments_one_active_period_unique'), 'duplicate active department periods are prevented');
SELECT ok((SELECT count(*)=6 AND bool_and(n.nspname='private' AND p.prosecdef AND p.proconfig @> ARRAY['search_path=""']::text[])
 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE p.proname IN (
 'sigs_guard_department_write','sigs_record_department_version','sigs_block_department_version_mutation',
 'sigs_guard_department_assignment_write','sigs_end_department_assignments_on_inactivation','sigs_end_department_assignments_on_unit_inactivation')),
 'all six helpers are private SECURITY DEFINER with empty search path');

INSERT INTO auth.users (id) VALUES
 ('faca1d00-0000-4000-8000-000000000051'), ('faca1d00-0000-4000-8000-000000000052');
SELECT set_config('request.jwt.claim.sub','faca1d00-0000-4000-8000-000000000052',true);
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000052"}',true);
INSERT INTO public.units (organization_id,name)
 SELECT id,'M01 pgTAP unit' FROM public.organizations WHERE singleton_key;
INSERT INTO public.user_unit_assignments (auth_user_id,unit_id)
 SELECT 'faca1d00-0000-4000-8000-000000000051',id FROM public.units WHERE name='M01 pgTAP unit';
INSERT INTO public.departments (unit_id,name,created_by,updated_by)
 SELECT id,'M01 pgTAP department','faca1d00-0000-4000-8000-000000000051','faca1d00-0000-4000-8000-000000000051'
 FROM public.units WHERE name='M01 pgTAP unit';
SELECT is((SELECT version FROM public.departments WHERE name='M01 pgTAP department'),1,'department version starts at one');
SELECT is((SELECT count(*)::integer FROM public.department_versions WHERE version=1),1,'creation produces first snapshot');
SELECT is((SELECT created_by FROM public.departments WHERE name='M01 pgTAP department'),'faca1d00-0000-4000-8000-000000000052'::uuid,'department author is database-derived');
SELECT throws_ok($$INSERT INTO public.departments(unit_id,name,created_by,updated_by)
 SELECT id,'   ','faca1d00-0000-4000-8000-000000000051','faca1d00-0000-4000-8000-000000000051' FROM public.units WHERE name='M01 pgTAP unit'$$,
 '23514',NULL,'blank department name is rejected');
SELECT throws_ok($$INSERT INTO public.user_department_assignments(auth_user_id,unit_id,department_id,unit_assignment_id,assigned_by)
 SELECT 'faca1d00-0000-4000-8000-000000000051',unit.id,department.id,gen_random_uuid(),'faca1d00-0000-4000-8000-000000000051'
 FROM public.units unit JOIN public.departments department ON department.unit_id=unit.id WHERE department.name='M01 pgTAP department'$$,
 '23514',NULL,'membership cannot use a nonexistent exact unit assignment');
INSERT INTO public.user_department_assignments(auth_user_id,unit_id,department_id,unit_assignment_id,assigned_by)
 SELECT assignment.auth_user_id,assignment.unit_id,department.id,assignment.assignment_id,assignment.auth_user_id
 FROM public.user_unit_assignments assignment JOIN public.departments department ON department.unit_id=assignment.unit_id
 WHERE department.name='M01 pgTAP department';
SELECT is((SELECT assigned_by FROM public.user_department_assignments LIMIT 1),'faca1d00-0000-4000-8000-000000000052'::uuid,'membership author is database-derived');
SELECT throws_ok($$INSERT INTO public.user_department_assignments(auth_user_id,unit_id,department_id,unit_assignment_id,assigned_by)
 SELECT auth_user_id,unit_id,department_id,unit_assignment_id,assigned_by FROM public.user_department_assignments WHERE valid_until IS NULL$$,
 '23505',NULL,'duplicate active membership period is rejected');
UPDATE public.departments SET name='M01 pgTAP department revised' WHERE name='M01 pgTAP department';
SELECT is((SELECT version FROM public.departments WHERE name='M01 pgTAP department revised'),2,'metadata changes increment version');
SELECT is((SELECT count(*)::integer FROM public.department_versions),2,'metadata changes append a snapshot');
SELECT throws_ok($$UPDATE public.department_versions SET name='tampered' WHERE version=1$$,'42501',NULL,'version snapshots cannot be updated');
UPDATE public.departments SET status='inactive' WHERE name='M01 pgTAP department revised';
SELECT ok((SELECT valid_until IS NOT NULL AND ended_by='faca1d00-0000-4000-8000-000000000052'::uuid
 FROM public.user_department_assignments LIMIT 1),'department inactivation closes membership with database actor/time');
SELECT throws_ok($$UPDATE public.user_department_assignments SET valid_until=NULL,ended_by=NULL$$,'23514',NULL,'ended membership cannot be reopened');
UPDATE public.departments SET status='active' WHERE name='M01 pgTAP department revised';
SELECT is((SELECT count(*)::integer FROM public.user_department_assignments WHERE valid_until IS NULL),0,'department reactivation leaves prior membership ended');
INSERT INTO public.user_department_assignments(auth_user_id,unit_id,department_id,unit_assignment_id,assigned_by)
 SELECT assignment.auth_user_id,assignment.unit_id,department.id,assignment.assignment_id,assignment.auth_user_id
 FROM public.user_unit_assignments assignment JOIN public.departments department ON department.unit_id=assignment.unit_id
 JOIN public.units unit ON unit.id=assignment.unit_id
 WHERE department.name='M01 pgTAP department revised' AND unit.name='M01 pgTAP unit';
UPDATE public.units SET status='inactive' WHERE name='M01 pgTAP unit';
SELECT ok((SELECT valid_until IS NOT NULL AND ended_by='faca1d00-0000-4000-8000-000000000052'::uuid
 FROM public.user_department_assignments LIMIT 1),'unit inactivation closes membership with database actor/time');
UPDATE public.units SET status='active' WHERE name='M01 pgTAP unit';
SELECT is((SELECT count(*)::integer FROM public.user_department_assignments WHERE valid_until IS NULL),0,'unit reactivation leaves prior membership ended');

SELECT * FROM finish();
ROLLBACK;



