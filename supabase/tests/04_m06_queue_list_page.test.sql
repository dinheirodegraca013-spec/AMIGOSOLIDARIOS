BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(10);

-- Synthetic owner-run fixture. API role grants remain deliberately closed.
INSERT INTO auth.users(id)
VALUES ('b6f04b1a-0000-4000-8000-000000000064'); -- gitleaks:allow: deterministic synthetic pgTAP actor
SELECT set_config('request.jwt.claim.sub','b6f04b1a-0000-4000-8000-000000000064',true);
SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000064","aal":"aal2"}',true);

INSERT INTO public.units(organization_id,name)
SELECT id,'M06 page synthetic unit' FROM public.organizations WHERE singleton_key;
INSERT INTO public.units(organization_id,name)
SELECT id,'M06 page foreign unit' FROM public.organizations WHERE singleton_key;
INSERT INTO public.beneficiaries(full_name,origin_unit_id,created_by)
SELECT 'M06 page synthetic beneficiary',id,auth.uid() FROM public.units WHERE name='M06 page synthetic unit';
INSERT INTO public.departments(unit_id,name,created_by,updated_by)
SELECT id,'M06 page synthetic department',auth.uid(),auth.uid() FROM public.units WHERE name='M06 page synthetic unit';
INSERT INTO public.services(unit_id,name,status,created_by,updated_by)
SELECT id,'M06 page synthetic service','active',auth.uid(),auth.uid() FROM public.units WHERE name='M06 page synthetic unit';
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id)
SELECT auth.uid(),id FROM public.units WHERE name='M06 page synthetic unit';

CREATE TEMP TABLE page_scope AS
SELECT u.id unit_id,b.id beneficiary_id,d.id department_id,s.id service_id,a.assignment_id
FROM public.units u JOIN public.beneficiaries b ON b.origin_unit_id=u.id
JOIN public.departments d ON d.unit_id=u.id JOIN public.services s ON s.unit_id=u.id
JOIN public.user_unit_assignments a ON a.unit_id=u.id AND a.auth_user_id=auth.uid()
WHERE u.name='M06 page synthetic unit' AND b.full_name='M06 page synthetic beneficiary';
INSERT INTO public.user_roles(auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,assigned_by,is_approved,approved_at,approved_by)
SELECT auth.uid(),'MANAGER','unit',unit_id,assignment_id,auth.uid(),true,transaction_timestamp(),auth.uid() FROM page_scope;
INSERT INTO public.role_permissions(role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by)
SELECT 'MANAGER',p.code,'unit',unit_id,true,transaction_timestamp(),auth.uid() FROM page_scope CROSS JOIN (VALUES ('queue.entries.read'),('queue.entries.manage'),('beneficiary.identity.read')) p(code);
INSERT INTO public.user_department_assignments(auth_user_id,unit_id,department_id,unit_assignment_id,assigned_by)
SELECT auth.uid(),unit_id,department_id,assignment_id,auth.uid() FROM page_scope;
INSERT INTO public.service_departments(unit_id,service_id,department_id)
SELECT unit_id,service_id,department_id FROM page_scope;

SELECT private.sigs_queue_create(unit_id,beneficiary_id,department_id,service_id) AS case_id FROM page_scope \gset page_
INSERT INTO public.queue_passages(case_id,unit_id,department_id,service_id,status,arrived_at,created_by,updated_by)
SELECT :'page_case_id',unit_id,department_id,service_id,'waiting','2026-01-01 10:00:00+00'::timestamptz + n * interval '1 minute',auth.uid(),auth.uid()
FROM page_scope CROSS JOIN generate_series(1,52) n;

SELECT is((SELECT count(*)::integer FROM public.sigs_queue_list_page(unit_id,department_id,NULL,NULL)),51,'first page is bounded to 51 rows for lookahead') FROM page_scope;
SELECT is((SELECT count(*)::integer FROM public.sigs_queue_list_page(unit_id,department_id,
  (SELECT arrived_at FROM public.sigs_queue_list_page(unit_id,department_id,NULL,NULL) ORDER BY arrived_at,id OFFSET 49 LIMIT 1),
  (SELECT id FROM public.sigs_queue_list_page(unit_id,department_id,NULL,NULL) ORDER BY arrived_at,id OFFSET 49 LIMIT 1))),3,'cursor returns remaining rows strictly after position 50') FROM page_scope;
SELECT is((SELECT count(*)::integer FROM public.sigs_queue_list_page(unit_id,department_id,
  (SELECT arrived_at FROM public.sigs_queue_list_page(unit_id,department_id,NULL,NULL) ORDER BY arrived_at,id OFFSET 49 LIMIT 1),
  (SELECT id FROM public.sigs_queue_list_page(unit_id,department_id,NULL,NULL) ORDER BY arrived_at,id OFFSET 49 LIMIT 1)) page2
  WHERE (page2.arrived_at,page2.id) <= (SELECT arrived_at,id FROM public.sigs_queue_list_page(unit_id,department_id,NULL,NULL) ORDER BY arrived_at,id OFFSET 49 LIMIT 1)),0,'second page has no overlap with the first 50 rows') FROM page_scope;
SELECT ok((SELECT bool_and((a.arrived_at,a.id) < (b.arrived_at,b.id)) FROM
  (SELECT id,arrived_at,row_number() OVER (ORDER BY arrived_at,id) n FROM public.sigs_queue_list_page(unit_id,department_id,NULL,NULL)) a
  JOIN (SELECT id,arrived_at,row_number() OVER (ORDER BY arrived_at,id) n FROM public.sigs_queue_list_page(unit_id,department_id,NULL,NULL)) b ON b.n=a.n+1), 'page order is deterministic by arrival then UUID') FROM page_scope;
SELECT set_config('request.jwt.claim.sub','',true);
SELECT set_config('request.jwt.claims','{}',true);
SELECT throws_ok('SELECT * FROM public.sigs_queue_list_page(NULL,NULL,NULL,NULL)','42501','AAL2 actor required.','page denies missing actor');
SELECT set_config('request.jwt.claim.sub','b6f04b1a-0000-4000-8000-000000000064',true);
SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000064","aal":"aal2"}',true);
SELECT throws_ok('SELECT * FROM public.sigs_queue_list_page(NULL,NULL,now(),NULL)','22023','Queue cursor timestamp and ID must be supplied together.','partial cursor rejected');
SELECT throws_ok('SELECT * FROM public.sigs_queue_list_page(NULL,NULL,NULL,''00000000-0000-4000-8000-000000000001''::uuid)','22023','Queue cursor timestamp and ID must be supplied together.','partial ID cursor rejected');
SELECT ok(NOT has_function_privilege('anon','public.sigs_queue_list_page(uuid,uuid,timestamp with time zone,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_queue_list_page(uuid,uuid,timestamp with time zone,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_queue_list_page(uuid,uuid,timestamp with time zone,uuid)','EXECUTE'), 'API roles remain denied');
SELECT throws_ok(format('SELECT * FROM public.sigs_queue_list_page(%L,%L,NULL,NULL)',
  (SELECT id FROM public.units WHERE name='M06 page foreign unit'),(SELECT department_id FROM page_scope)),
  '42501','Active exact unit, department, and actor assignments are required.','foreign unit scope is denied');
SELECT ok(NOT has_table_privilege('authenticated','public.queue_passages','SELECT'),'underlying queue table remains unexposed');
SELECT * FROM finish();
ROLLBACK;
