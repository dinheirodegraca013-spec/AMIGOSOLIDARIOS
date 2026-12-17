BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(53);

SELECT has_table('public','queue_cases','M06 cases exist');
SELECT has_table('public','queue_passages','M06 passages exist');
SELECT has_table('public','queue_passage_events','M06 event history exists');
SELECT has_column('public','queue_cases','department_id','each case has an explicit department');
SELECT has_column('public','queue_passages','department_id','each passage has an explicit department');
SELECT ok(EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='public.queue_cases'::regclass
  AND conname='queue_cases_department_scope_fkey' AND confrelid='public.departments'::regclass),
  'case department and unit are constrained by a composite FK');
SELECT ok(EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='public.queue_passages'::regclass
  AND conname='queue_passages_case_scope_fkey' AND confrelid='public.queue_cases'::regclass),
  'passage case, unit and department must exactly match the case');
SELECT ok(EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='public.queue_passages'::regclass
  AND conname='queue_passages_department_scope_fkey' AND confrelid='public.departments'::regclass),
  'passage department and unit are constrained by a composite FK');
SELECT ok((SELECT bool_and(relrowsecurity AND relforcerowsecurity) FROM pg_class
  WHERE oid IN ('public.queue_cases'::regclass,'public.queue_passages'::regclass,'public.queue_passage_events'::regclass)),
  'queue tables continue to enable and force RLS');
SELECT is((SELECT count(*)::integer FROM pg_policies WHERE schemaname='public'
  AND tablename IN ('queue_cases','queue_passages','queue_passage_events')),0,'queue tables still have no policies');
SELECT ok(NOT has_table_privilege('anon','public.queue_cases','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated','public.queue_cases','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role','public.queue_cases','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon','public.queue_passages','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated','public.queue_passages','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role','public.queue_passages','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon','public.queue_passage_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated','public.queue_passage_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role','public.queue_passage_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles including service_role still have no queue table privileges');
SELECT is((SELECT count(*)::integer FROM public.permissions WHERE code IN ('queue.entries.read','queue.entries.manage')),
  2,'only the two queue candidate capabilities exist');
SELECT is((SELECT count(*)::integer FROM public.role_permissions WHERE permission_code IN ('queue.entries.read','queue.entries.manage')),
  0,'the migration creates no queue capability mapping');
SELECT is((SELECT count(*)::integer FROM public.service_departments),0,'service-department associations are not seeded');
SELECT ok((SELECT prosecdef AND proconfig @> ARRAY['search_path=""']::text[] FROM pg_proc
  WHERE oid='private.sigs_assert_queue_department_scope(uuid,uuid,uuid,uuid)'::regprocedure),
  'department scope validator is private SECURITY DEFINER with empty search path');
SELECT ok(NOT has_function_privilege('anon','private.sigs_assert_queue_department_scope(uuid,uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','private.sigs_assert_queue_department_scope(uuid,uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','private.sigs_assert_queue_department_scope(uuid,uuid,uuid,uuid)','EXECUTE'),
  'department scope validator execution remains revoked from all API roles');
SELECT ok(NOT has_function_privilege('anon','private.sigs_assert_queue_actor_department_scope(uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','private.sigs_assert_queue_actor_department_scope(uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','private.sigs_assert_queue_actor_department_scope(uuid,uuid,uuid)','EXECUTE'),
  'actor department validator execution remains revoked from all API roles');
SELECT ok(to_regprocedure('public.sigs_queue_create(uuid,uuid,uuid,uuid)') IS NOT NULL
  AND to_regprocedure('public.sigs_queue_transition(uuid,integer,text,uuid)') IS NOT NULL,
  'public RPC wrappers expose the explicit department-aware signatures');
SELECT ok(NOT has_function_privilege('anon','public.sigs_queue_create(uuid,uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_queue_create(uuid,uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_queue_create(uuid,uuid,uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('anon','public.sigs_queue_transition(uuid,integer,text,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_queue_transition(uuid,integer,text,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_queue_transition(uuid,integer,text,uuid)','EXECUTE'),
  'RPC wrapper execution remains revoked from all API roles');

INSERT INTO auth.users(id) VALUES ('faca1d00-0000-4000-8000-000000000071'); -- gitleaks:allow: synthetic test actor
SELECT set_config('request.jwt.claim.sub','faca1d00-0000-4000-8000-000000000071',true);
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000071","aal":"aal2"}',true);
INSERT INTO public.units(organization_id,name)
  SELECT id,'M06 department scope unit' FROM public.organizations WHERE singleton_key;
INSERT INTO public.departments(unit_id,name,created_by,updated_by)
  SELECT id,'M06 department scope A','faca1d00-0000-4000-8000-000000000071','faca1d00-0000-4000-8000-000000000071'
  FROM public.units WHERE name='M06 department scope unit';
INSERT INTO public.departments(unit_id,name,created_by,updated_by)
  SELECT id,'M06 department scope B','faca1d00-0000-4000-8000-000000000071','faca1d00-0000-4000-8000-000000000071'
  FROM public.units WHERE name='M06 department scope unit';
INSERT INTO public.services(unit_id,name,status,created_by,updated_by)
  SELECT id,'M06 queue service A','active','faca1d00-0000-4000-8000-000000000071','faca1d00-0000-4000-8000-000000000071'
  FROM public.units WHERE name='M06 department scope unit';
INSERT INTO public.services(unit_id,name,status,created_by,updated_by)
  SELECT id,'M06 queue service B','active','faca1d00-0000-4000-8000-000000000071','faca1d00-0000-4000-8000-000000000071'
  FROM public.units WHERE name='M06 department scope unit';
INSERT INTO public.services(unit_id,name,status,created_by,updated_by)
  SELECT id,'M06 queue service C','active','faca1d00-0000-4000-8000-000000000071','faca1d00-0000-4000-8000-000000000071'
  FROM public.units WHERE name='M06 department scope unit';
INSERT INTO public.services(unit_id,name,status,created_by,updated_by)
  SELECT id,'M06 queue service D','active','faca1d00-0000-4000-8000-000000000071','faca1d00-0000-4000-8000-000000000071'
  FROM public.units WHERE name='M06 department scope unit';
INSERT INTO public.beneficiaries(full_name,origin_unit_id,created_by)
  SELECT 'M06 synthetic beneficiary',id,'faca1d00-0000-4000-8000-000000000071'
  FROM public.units WHERE name='M06 department scope unit';
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id)
  SELECT 'faca1d00-0000-4000-8000-000000000071',id FROM public.units WHERE name='M06 department scope unit';
INSERT INTO public.user_department_assignments(auth_user_id,unit_id,department_id,unit_assignment_id,assigned_by)
  SELECT assignment.auth_user_id,assignment.unit_id,department.id,assignment.assignment_id,assignment.auth_user_id
  FROM public.user_unit_assignments assignment JOIN public.departments department ON department.unit_id=assignment.unit_id
  WHERE assignment.auth_user_id='faca1d00-0000-4000-8000-000000000071' AND department.name='M06 department scope A';
INSERT INTO public.service_departments(unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'faca1d00-0000-4000-8000-000000000071'
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M06 department scope unit' AND department.name='M06 department scope A'
    AND service.name IN ('M06 queue service A','M06 queue service B');
INSERT INTO public.service_departments(unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'faca1d00-0000-4000-8000-000000000071'
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M06 department scope unit' AND department.name='M06 department scope B'
    AND service.name='M06 queue service C';
INSERT INTO public.service_departments(unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'faca1d00-0000-4000-8000-000000000071'
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M06 department scope unit' AND department.name='M06 department scope A'
    AND service.name='M06 queue service D';

SELECT throws_ok($$SELECT public.sigs_queue_create(
  (SELECT id FROM public.units WHERE name='M06 department scope unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M06 synthetic beneficiary'),
  (SELECT id FROM public.departments WHERE name='M06 department scope A'),
  (SELECT id FROM public.services WHERE name='M06 queue service A'))$$,
  '42501',NULL,'creation fails without the separately approved unit permission pair');
SELECT is((SELECT count(*)::integer FROM public.queue_cases),0,'failed create transaction leaves no case or passage');

INSERT INTO public.roles(code,display_name,is_candidate) VALUES ('M06_TEST_OPERATOR','M06 pgTAP operator',true);
INSERT INTO public.role_permissions(role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by)
  SELECT 'M06_TEST_OPERATOR',permission.code,'unit',unit.id,true,transaction_timestamp(),
    'faca1d00-0000-4000-8000-000000000071'
  FROM public.permissions permission CROSS JOIN public.units unit
  WHERE unit.name='M06 department scope unit' AND permission.code IN ('queue.entries.manage','beneficiary.identity.read');
INSERT INTO public.user_roles(auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,assigned_by)
  SELECT assignment.auth_user_id,'M06_TEST_OPERATOR','unit',assignment.unit_id,assignment.assignment_id,
    assignment.auth_user_id FROM public.user_unit_assignments assignment
  JOIN public.units unit ON unit.id=assignment.unit_id
  WHERE assignment.auth_user_id='faca1d00-0000-4000-8000-000000000071'
    AND unit.name='M06 department scope unit';

SELECT throws_ok($$SELECT public.sigs_queue_create(
  (SELECT id FROM public.units WHERE name='M06 department scope unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M06 synthetic beneficiary'),
  (SELECT id FROM public.departments WHERE name='M06 department scope A'),
  (SELECT id FROM public.services WHERE name='M06 queue service A'))$$,
  '42501',NULL,'an unapproved role cannot create queue entries');
UPDATE public.user_roles SET is_approved=true,approved_at=transaction_timestamp(),
  approved_by='faca1d00-0000-4000-8000-000000000071'
WHERE auth_user_id='faca1d00-0000-4000-8000-000000000071' AND role_code='M06_TEST_OPERATOR'
  AND unit_id=(SELECT id FROM public.units WHERE name='M06 department scope unit');

SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000071","aal":"aal1"}',true);
SELECT throws_ok($$SELECT public.sigs_queue_create(
  (SELECT id FROM public.units WHERE name='M06 department scope unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M06 synthetic beneficiary'),
  (SELECT id FROM public.departments WHERE name='M06 department scope A'),
  (SELECT id FROM public.services WHERE name='M06 queue service A'))$$,
  '42501',NULL,'AAL1 session cannot create queue entries');
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000071","aal":"aal2"}',true);

SELECT ok(public.sigs_queue_create(
  (SELECT id FROM public.units WHERE name='M06 department scope unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M06 synthetic beneficiary'),
  (SELECT id FROM public.departments WHERE name='M06 department scope A'),
  (SELECT id FROM public.services WHERE name='M06 queue service A')) IS NOT NULL,
  'authorized AAL2 create succeeds atomically');
SELECT ok((SELECT queue_case.department_id=department.id AND queue_case.unit_id=department.unit_id
  FROM public.queue_cases queue_case JOIN public.departments department ON department.id=queue_case.department_id
  WHERE queue_case.beneficiary_id=(SELECT id FROM public.beneficiaries WHERE full_name='M06 synthetic beneficiary')),
  'case keeps the explicitly selected department and unit');
SELECT ok((SELECT passage.department_id=queue_case.department_id AND passage.unit_id=queue_case.unit_id
  AND passage.status='waiting' AND passage.version=1 AND passage.created_by='faca1d00-0000-4000-8000-000000000071'::uuid
  FROM public.queue_passages passage JOIN public.queue_cases queue_case ON queue_case.id=passage.case_id),
  'initial passage inherits exact scope and server provenance');
SELECT ok((SELECT event.event_type='created' AND event.actor_id='faca1d00-0000-4000-8000-000000000071'::uuid
  AND event.occurred_at=transaction_timestamp() FROM public.queue_passage_events event),
  'initial event records database actor and transaction time');

SELECT throws_ok($$SELECT public.sigs_queue_transition(
  (SELECT id FROM public.queue_passages WHERE service_id=(SELECT id FROM public.services WHERE name='M06 queue service A')),
  1,'transfer',(SELECT id FROM public.services WHERE name='M06 queue service C'))$$,
  '42501',NULL,'transfer to a service associated with another department is rejected');
SELECT ok(public.sigs_queue_transition(
  (SELECT id FROM public.queue_passages WHERE service_id=(SELECT id FROM public.services WHERE name='M06 queue service A')),
  1,'transfer',(SELECT id FROM public.services WHERE name='M06 queue service B')) IS NOT NULL,
  'same-department active service transfer completes through one atomic operation');
SELECT ok((SELECT status='transferred' AND version=2 FROM public.queue_passages
  WHERE service_id=(SELECT id FROM public.services WHERE name='M06 queue service A')),
  'transfer closes the original passage and advances its optimistic version');
SELECT ok((SELECT successor.status='waiting' AND successor.version=1
  AND successor.predecessor_id=previous.id AND successor.department_id=previous.department_id
  FROM public.queue_passages previous JOIN public.queue_passages successor ON successor.predecessor_id=previous.id),
  'transfer creates one waiting successor in the exact same department');
SELECT is((SELECT count(*)::integer FROM public.queue_passage_events),3,
  'creation and transfer append source and successor events');
SELECT throws_ok($$SELECT public.sigs_queue_transition(
  (SELECT id FROM public.queue_passages WHERE service_id=(SELECT id FROM public.services WHERE name='M06 queue service A')),
  1,'call',NULL)$$,'40001',NULL,'stale optimistic version is rejected');
SELECT throws_ok($$SELECT public.sigs_queue_transition(
  (SELECT id FROM public.queue_passages WHERE predecessor_id IS NOT NULL),NULL,'call',NULL)$$,
  '40001',NULL,'missing optimistic version is rejected');
SELECT throws_ok($$SELECT public.sigs_queue_transition(
  (SELECT id FROM public.queue_passages WHERE predecessor_id IS NOT NULL),1,'complete',NULL)$$,
  '23514',NULL,'invalid transition is rejected');
SELECT throws_ok($$UPDATE public.queue_cases SET department_id=(SELECT id FROM public.departments WHERE name='M06 department scope B')$$,
  '42501',NULL,'case identity and department history cannot be changed');
SELECT throws_ok($$UPDATE public.queue_passages SET department_id=(SELECT id FROM public.departments WHERE name='M06 department scope B')$$,
  '40001',NULL,'passage department scope is immutable');
SELECT throws_ok($$UPDATE public.queue_passage_events SET event_type='called'$$,
  '42501',NULL,'passage event history cannot be updated');
SELECT throws_ok($$DELETE FROM public.queue_passage_events$$,
  '42501',NULL,'passage event history cannot be deleted');

UPDATE public.services SET status='inactive' WHERE name='M06 queue service B';
SELECT ok((SELECT service.status='inactive' AND passage.status='waiting'
  FROM public.services service JOIN public.queue_passages passage ON passage.service_id=service.id
  WHERE service.name='M06 queue service B'),
  'service deactivation preserves the existing queue passage reference');
SELECT ok(public.sigs_queue_create(
  (SELECT id FROM public.units WHERE name='M06 department scope unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M06 synthetic beneficiary'),
  (SELECT id FROM public.departments WHERE name='M06 department scope A'),
  (SELECT id FROM public.services WHERE name='M06 queue service D')) IS NOT NULL,
  'active service with active association creates another candidate queue entry');
SELECT throws_ok($$SELECT public.sigs_queue_transition(
  (SELECT id FROM public.queue_passages WHERE service_id=(SELECT id FROM public.services WHERE name='M06 queue service D')),
  1,'transfer',(SELECT id FROM public.services WHERE name='M06 queue service B'))$$,
  '42501',NULL,'transfer to an inactive destination service is rejected');
SELECT is((SELECT count(*)::integer FROM public.queue_passages),3,
  'rejected transfer to an inactive service creates no partial passage');
SELECT lives_ok($$SELECT public.sigs_queue_transition(
  (SELECT id FROM public.queue_passages WHERE service_id=(SELECT id FROM public.services WHERE name='M06 queue service B')),
  1,'transfer',(SELECT id FROM public.services WHERE name='M06 queue service A'))$$,
  'an existing passage can transfer after its source service is inactivated');
SELECT ok((SELECT passage.status='transferred' AND passage.version=2
  FROM public.queue_passages passage JOIN public.services service ON service.id=passage.service_id
  WHERE service.name='M06 queue service B'),
  'inactive source passage transition preserves its versioned history');
UPDATE public.service_departments SET ended_at=transaction_timestamp(), ended_by='faca1d00-0000-4000-8000-000000000071'
  WHERE service_id=(SELECT id FROM public.services WHERE name='M06 queue service A')
    AND department_id=(SELECT id FROM public.departments WHERE name='M06 department scope A')
    AND ended_at IS NULL;
SELECT is((SELECT count(*)::integer FROM public.service_departments association
  WHERE association.service_id=(SELECT id FROM public.services WHERE name='M06 queue service A')
    AND association.department_id=(SELECT id FROM public.departments WHERE name='M06 department scope A')
    AND association.ended_at IS NOT NULL),1,'the historical service association is ended with actor provenance');
SELECT lives_ok($$SELECT public.sigs_queue_transition(
  (SELECT passage.id FROM public.queue_passages passage JOIN public.services service ON service.id=passage.service_id
   WHERE service.name='M06 queue service A' AND passage.predecessor_id IS NOT NULL),
  1,'call',NULL)$$,
  'an existing passage remains transitionable after its service association ends');
SELECT ok((SELECT passage.status='called' AND passage.version=2
  FROM public.queue_passages passage JOIN public.services service ON service.id=passage.service_id
  WHERE service.name='M06 queue service A' AND passage.predecessor_id IS NOT NULL),
  'transition after association end advances the passage and retains history');
SELECT throws_ok($$SELECT public.sigs_queue_transition(
  (SELECT passage.id FROM public.queue_passages passage JOIN public.services service ON service.id=passage.service_id
   WHERE service.name='M06 queue service D'),
  1,'transfer',(SELECT id FROM public.services WHERE name='M06 queue service A'))$$,
  '42501',NULL,'transfer to an active service with an ended department association is rejected');
SELECT is((SELECT count(*)::integer FROM public.queue_passages),4,
  'rejected transfer to an ended association creates no successor passage');
SELECT throws_ok($$SELECT public.sigs_queue_create(
  (SELECT id FROM public.units WHERE name='M06 department scope unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M06 synthetic beneficiary'),
  (SELECT id FROM public.departments WHERE name='M06 department scope A'),
  (SELECT id FROM public.services WHERE name='M06 queue service B'))$$,
  '42501',NULL,'an inactive service cannot be used for a new queue entry');
SELECT throws_ok($$SELECT public.sigs_queue_create(
  (SELECT id FROM public.units WHERE name='M06 department scope unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M06 synthetic beneficiary'),
  (SELECT id FROM public.departments WHERE name='M06 department scope A'),
  (SELECT id FROM public.services WHERE name='M06 queue service A'))$$,
  '42501',NULL,'an ended service association cannot be used for a new queue entry');
SELECT is((SELECT count(*)::integer FROM public.queue_cases),2,
  'rejected queue creation with inactive service leaves no partial case');

SELECT * FROM finish();
ROLLBACK;
