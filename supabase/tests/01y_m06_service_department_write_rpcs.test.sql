BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(19);

CREATE TEMP VIEW tested_functions AS
SELECT unnest(ARRAY[
  'private.sigs_assert_service_department_manager(uuid)'::regprocedure,
  'private.sigs_service_department_assign(uuid,uuid,uuid)'::regprocedure,
  'public.sigs_service_department_assign(uuid,uuid,uuid)'::regprocedure,
  'private.sigs_service_department_end(uuid,uuid,uuid,integer)'::regprocedure,
  'public.sigs_service_department_end(uuid,uuid,uuid,integer)'::regprocedure
]) AS oid;
SELECT ok((SELECT bool_and(p.prosecdef AND p.proconfig @> ARRAY['search_path=""'])
  FROM tested_functions f JOIN pg_proc p ON f.oid = p.oid), 'all functions are definers with an empty search path');
SELECT ok(NOT EXISTS (
  SELECT 1 FROM tested_functions f CROSS JOIN (VALUES ('anon'),('authenticated'),('service_role')) r(name)
  WHERE has_function_privilege(r.name, f.oid, 'EXECUTE')
) AND NOT EXISTS (
  SELECT 1 FROM tested_functions f JOIN pg_proc p ON f.oid = p.oid
  CROSS JOIN LATERAL aclexplode(COALESCE(p.proacl, acldefault('f',p.proowner))) acl
  WHERE acl.grantee = 0
), 'PUBLIC and API roles cannot execute any management function');
SELECT ok(NOT EXISTS (
  SELECT 1 FROM (VALUES ('anon'),('authenticated'),('service_role')) r(name)
  WHERE has_table_privilege(r.name, 'public.service_departments', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
), 'association table remains closed to API roles');

SELECT set_config('request.jwt.claim.sub','',true);
SELECT set_config('request.jwt.claims','{}',true);
SELECT throws_ok($$SELECT public.sigs_service_department_end(NULL,NULL,NULL,1)$$,
  '42501',NULL,'ending requires a session actor');

INSERT INTO auth.users(id) VALUES ('faca1d00-0000-4000-8000-000000000091');
SELECT set_config('request.jwt.claim.sub','faca1d00-0000-4000-8000-000000000091',true);
SELECT set_config('request.jwt.claims',jsonb_build_object('sub',auth.uid(),'aal','aal1')::text,true);
INSERT INTO public.units(organization_id,name)
  SELECT id,'M06 write unit' FROM public.organizations WHERE singleton_key;
INSERT INTO public.services(unit_id,name,status,created_by,updated_by)
  SELECT id,'M06 write service','active',auth.uid(),auth.uid() FROM public.units WHERE name='M06 write unit';
INSERT INTO public.departments(unit_id,name,created_by,updated_by)
  SELECT id,'M06 write department',auth.uid(),auth.uid() FROM public.units WHERE name='M06 write unit';
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id)
  SELECT auth.uid(),id FROM public.units WHERE name='M06 write unit';
CREATE TEMP VIEW write_scope AS
  SELECT unit.id AS u, service.id AS s, department.id AS d
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M06 write unit' AND service.name='M06 write service' AND department.name='M06 write department';
INSERT INTO public.user_roles(auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,assigned_by,is_approved,approved_at,approved_by)
  SELECT auth.uid(),'MANAGER','unit',u,assignment_id,auth.uid(),true,transaction_timestamp(),auth.uid()
  FROM write_scope JOIN public.user_unit_assignments ON auth_user_id=auth.uid() AND unit_id=u;
INSERT INTO public.role_permissions(role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by)
  SELECT 'MANAGER','config.services.manage','unit',u,true,transaction_timestamp(),auth.uid() FROM write_scope;
SELECT throws_ok($$SELECT public.sigs_service_department_assign(u,s,d) FROM write_scope$$,
  '42501','AAL2 actor required.','AAL1 actor cannot create an association');
SELECT set_config('request.jwt.claims',jsonb_build_object('sub',auth.uid(),'aal','aal2')::text,true);
SELECT throws_ok($$SELECT public.sigs_service_department_assign(u,s,d) FROM write_scope$$,
  '42501',NULL,'generic service management does not confer association management');
INSERT INTO public.role_permissions(role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by)
  SELECT 'MANAGER','config.services.departments.manage','unit',u,true,statement_timestamp()+interval '1 day',auth.uid() FROM write_scope;
SELECT throws_ok($$SELECT public.sigs_service_department_assign(u,s,d) FROM write_scope$$,
  '42501',NULL,'a future permission approval is inactive');
UPDATE public.role_permissions SET approved_at=transaction_timestamp()
  WHERE role_code='MANAGER' AND permission_code='config.services.departments.manage' AND unit_id=(SELECT u FROM write_scope);
UPDATE public.user_roles SET approved_at=statement_timestamp()+interval '1 day' WHERE auth_user_id=auth.uid();
SELECT throws_ok($$SELECT public.sigs_service_department_assign(u,s,d) FROM write_scope$$,
  '42501',NULL,'a future role approval is inactive');
UPDATE public.user_roles SET approved_at=transaction_timestamp() WHERE auth_user_id=auth.uid();

SELECT throws_ok($$SELECT public.sigs_service_department_assign(u,s,u) FROM write_scope$$,
  'P0002',NULL,'assign hides absent or out-of-scope targets');
CREATE TEMP TABLE created AS SELECT public.sigs_service_department_assign(u,s,d) AS id FROM write_scope;
SELECT ok(EXISTS (
  SELECT 1 FROM created JOIN public.service_departments a USING(id) JOIN write_scope ON a.unit_id=u AND a.service_id=s AND a.department_id=d
  WHERE a.version=1 AND a.assigned_by=auth.uid() AND a.assigned_at=transaction_timestamp() AND a.ended_at IS NULL
), 'assign returns the persisted ID and stamps its provenance');
SELECT throws_ok($$SELECT public.sigs_service_department_assign(u,s,d) FROM write_scope$$,
  '23505',NULL,'a second active association is rejected');
SELECT is((SELECT public.sigs_service_department_end(u,u,id,1) FROM write_scope,created),
  '{"status":"not_found","association_id":null,"version":null}'::jsonb, 'another service cannot discover the association');
SELECT is((SELECT public.sigs_service_department_end(u,s,id,2) FROM write_scope,created),
  (SELECT jsonb_build_object('status','conflict','association_id',id,'version',1) FROM created),'stale version returns conflict');
UPDATE public.departments SET status='inactive' WHERE id=(SELECT d FROM write_scope);
SELECT is((SELECT public.sigs_service_department_end(u,s,id,1) FROM write_scope,created),
  '{"status":"not_found","association_id":null,"version":null}'::jsonb,'end rejects an inactive department');
UPDATE public.departments SET status='active' WHERE id=(SELECT d FROM write_scope);
SELECT is((SELECT public.sigs_service_department_end(u,s,id,1) FROM write_scope,created),
  (SELECT jsonb_build_object('status','updated','association_id',id,'version',2) FROM created),'end performs one versioned update');
SELECT ok(EXISTS (
  SELECT 1 FROM created JOIN public.service_departments a USING(id)
  WHERE a.version=2 AND a.ended_by=auth.uid() AND a.ended_at=transaction_timestamp()
), 'ending preserves database provenance');
SELECT is((SELECT public.sigs_service_department_end(u,s,id,2) FROM write_scope,created),
  (SELECT jsonb_build_object('status','conflict','association_id',id,'version',2) FROM created),'an ended association remains immutable on retry');
SELECT ok((SELECT public.sigs_service_department_assign(u,s,d) <> id FROM write_scope,created),
  'reassignment creates a distinct period');

UPDATE public.user_unit_assignments SET ended_at=clock_timestamp()
  WHERE auth_user_id=auth.uid() AND unit_id=(SELECT u FROM write_scope);
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id) SELECT auth.uid(),u FROM write_scope;
SELECT throws_ok($$SELECT public.sigs_service_department_end(u,s,id,2) FROM write_scope,created$$,
  '42501',NULL,'a replacement membership does not revive a role bound to an ended period');

SELECT * FROM finish();
ROLLBACK;
