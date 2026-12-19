BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(9);

-- Owner-run pgTAP harness: JWT claims, assignments, and candidate permissions
-- are synthetic and transaction-local. API roles still have no table/RPC access.
-- The shared beneficiary is the only link across M03/M05/M06/M07; no automatic
-- check-in-to-queue or queue-to-request behavior is inferred.
INSERT INTO auth.users(id)
VALUES ('b6f04b1a-0000-4000-8000-000000000061'); -- gitleaks:allow: deterministic synthetic pgTAP actor
SELECT set_config('request.jwt.claim.sub','b6f04b1a-0000-4000-8000-000000000061',true);
SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000061","aal":"aal2"}',true);

INSERT INTO public.units(organization_id,name)
SELECT id,'M03-M07 journey synthetic unit' FROM public.organizations WHERE singleton_key;
INSERT INTO public.beneficiaries(full_name,origin_unit_id,created_by)
SELECT 'M03-M07 synthetic beneficiary',id,auth.uid()
FROM public.units WHERE name='M03-M07 journey synthetic unit'
RETURNING id \gset journey_
INSERT INTO public.departments(unit_id,name,created_by,updated_by)
SELECT id,'M03-M07 journey synthetic department',auth.uid(),auth.uid()
FROM public.units WHERE name='M03-M07 journey synthetic unit';
INSERT INTO public.services(unit_id,name,status,created_by,updated_by)
SELECT id,'M03-M07 journey service A','active',auth.uid(),auth.uid()
FROM public.units WHERE name='M03-M07 journey synthetic unit';
INSERT INTO public.services(unit_id,name,status,created_by,updated_by)
SELECT id,'M03-M07 journey service B','active',auth.uid(),auth.uid()
FROM public.units WHERE name='M03-M07 journey synthetic unit';
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id)
SELECT auth.uid(),id FROM public.units WHERE name='M03-M07 journey synthetic unit';

CREATE TEMP TABLE journey_scope AS
SELECT unit.id AS unit_id, beneficiary.id AS beneficiary_id,
       department.id AS department_id, service_a.id AS service_a_id,
       service_b.id AS service_b_id, assignment.assignment_id
FROM public.units unit
JOIN public.beneficiaries beneficiary ON beneficiary.origin_unit_id=unit.id
JOIN public.departments department ON department.unit_id=unit.id
JOIN public.services service_a ON service_a.unit_id=unit.id AND service_a.name='M03-M07 journey service A'
JOIN public.services service_b ON service_b.unit_id=unit.id AND service_b.name='M03-M07 journey service B'
JOIN public.user_unit_assignments assignment ON assignment.unit_id=unit.id AND assignment.auth_user_id=auth.uid()
WHERE unit.name='M03-M07 journey synthetic unit'
  AND beneficiary.full_name='M03-M07 synthetic beneficiary'
  AND department.name='M03-M07 journey synthetic department';

INSERT INTO public.user_roles(
  auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,assigned_by,
  is_approved,approved_at,approved_by
)
SELECT auth.uid(),'MANAGER','unit',unit_id,assignment_id,auth.uid(),true,transaction_timestamp(),auth.uid()
FROM journey_scope;
INSERT INTO public.role_permissions(
  role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by
)
SELECT 'MANAGER',permission.code,'unit',scope.unit_id,true,transaction_timestamp(),auth.uid()
FROM journey_scope scope
CROSS JOIN (VALUES
  ('queue.entries.read'),('queue.entries.manage'),('beneficiary.identity.read'),('reception.visits.manage'),
  ('requests.records.manage')
) AS permission(code);
INSERT INTO public.user_department_assignments(
  auth_user_id,unit_id,department_id,unit_assignment_id,assigned_by
)
SELECT auth.uid(),unit_id,department_id,assignment_id,auth.uid() FROM journey_scope;
INSERT INTO public.service_departments(unit_id,service_id,department_id)
SELECT unit_id,service_a_id,department_id FROM journey_scope
UNION ALL
SELECT unit_id,service_b_id,department_id FROM journey_scope;

SELECT private.sigs_reception_visit_create(unit_id,beneficiary_id) AS visit_id
FROM journey_scope \gset journey_
SELECT private.sigs_queue_create(unit_id,beneficiary_id,department_id,service_a_id) AS case_id
FROM journey_scope \gset journey_
SELECT public.sigs_queue_transition_case(
  scope.unit_id,scope.department_id,:'journey_case_id'::uuid,1,'transfer',scope.service_b_id
) AS transfer_result
FROM journey_scope scope \gset journey_
SELECT public.sigs_request_create(
  unit_id,beneficiary_id,'F01',1,'Encaminhamento sintético da jornada',NULL
) AS request_id
FROM journey_scope \gset journey_

SELECT ok(
  (SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.beneficiaries'::regclass)
  AND (SELECT bool_and(relrowsecurity AND relforcerowsecurity) FROM pg_class WHERE oid IN (
    'public.reception_visits'::regclass,'public.reception_visit_events'::regclass,
    'public.queue_cases'::regclass,'public.queue_passages'::regclass,'public.queue_passage_events'::regclass,
    'public.requests'::regclass,'public.request_events'::regclass
  ))
  AND NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename IN (
    'beneficiaries','reception_visits','reception_visit_events','queue_cases','queue_passages',
    'queue_passage_events','requests','request_events'
  ))
  AND NOT EXISTS (SELECT 1 FROM (VALUES ('anon'),('authenticated'),('service_role')) AS api(role_name)
    WHERE has_table_privilege(api.role_name,'public.beneficiaries','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege(api.role_name,'public.reception_visits','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege(api.role_name,'public.queue_passages','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege(api.role_name,'public.requests','SELECT,INSERT,UPDATE,DELETE')),
  'the candidate journey is exercised with simulated claims while RLS and API table access stay closed'
);
SELECT ok(NOT EXISTS (
  SELECT 1 FROM (VALUES ('anon'),('authenticated'),('service_role')) AS api(role_name)
  CROSS JOIN (VALUES
    ('private.sigs_reception_visit_create(uuid,uuid)'::regprocedure),
    ('public.sigs_queue_create(uuid,uuid,uuid,uuid)'::regprocedure),
    ('public.sigs_queue_list(uuid,uuid)'::regprocedure),
    ('public.sigs_queue_case_detail(uuid,uuid,uuid)'::regprocedure),
    ('public.sigs_queue_transition_case(uuid,uuid,uuid,integer,text,uuid)'::regprocedure),
    ('public.sigs_request_create(uuid,uuid,text,integer,text,text)'::regprocedure)
  ) AS rpc(function_id)
  WHERE has_function_privilege(api.role_name,rpc.function_id,'EXECUTE')
), 'M05/M06/M07 RPCs stay unavailable to API roles during the owner-run scenario');
SELECT is((SELECT auth.jwt()->>'aal'),'aal2','the synthetic journey uses the contract-required AAL2 claim');
SELECT is((SELECT count(*)::integer FROM public.reception_visits visit
  JOIN public.reception_visit_events event ON event.visit_id=visit.id AND event.unit_id=visit.unit_id
  JOIN journey_scope scope ON scope.unit_id=visit.unit_id AND scope.beneficiary_id=visit.beneficiary_id
  WHERE visit.id=:'journey_visit_id'::uuid AND visit.created_by=auth.uid()
    AND event.event_type='check_in' AND event.actor_id=auth.uid()),1,
  'M05 check-in records the M03 beneficiary with the simulated actor');
SELECT is((SELECT count(*)::integer FROM public.queue_cases queue_case
  JOIN journey_scope scope ON scope.unit_id=queue_case.unit_id
    AND scope.beneficiary_id=queue_case.beneficiary_id AND scope.department_id=queue_case.department_id
  WHERE queue_case.id=:'journey_case_id'::uuid AND queue_case.created_by=auth.uid()),1,
  'M06 creates the case for the same beneficiary in the exact active unit and department');
SELECT is((SELECT count(*)::integer FROM public.sigs_queue_list(
    (SELECT unit_id FROM journey_scope),(SELECT department_id FROM journey_scope)) listed
  JOIN journey_scope scope ON listed.case_id=:'journey_case_id'::uuid
    AND listed.beneficiary_id=scope.beneficiary_id AND listed.service_id=scope.service_b_id
  WHERE listed.status='waiting'),1,
  'the scoped M06 read RPC displays the transferred active passage for the same beneficiary');
SELECT ok((SELECT old_passage.status='transferred' AND old_passage.version=2
    AND event.event_type='transferred' AND event.destination_service_id=scope.service_b_id
    AND new_passage.predecessor_id=old_passage.id AND new_passage.status='waiting'
    AND new_passage.created_by=auth.uid()
  FROM journey_scope scope
  JOIN public.queue_passages old_passage ON old_passage.case_id=:'journey_case_id'::uuid
    AND old_passage.service_id=scope.service_a_id
  JOIN public.queue_passage_events event ON event.passage_id=old_passage.id
    AND event.event_type='transferred'
  JOIN public.queue_passages new_passage ON new_passage.case_id=old_passage.case_id
    AND new_passage.service_id=scope.service_b_id),
  'M06 transfer preserves its event and predecessor and creates a waiting destination passage');
SELECT is(jsonb_array_length(public.sigs_queue_case_detail(
  (SELECT unit_id FROM journey_scope),(SELECT department_id FROM journey_scope),:'journey_case_id'::uuid
)->'passages'),2,'M06 scoped detail retains both passages in case history');
SELECT is((SELECT count(*)::integer FROM public.requests request
  JOIN public.request_events event ON event.request_id=request.id AND event.unit_id=request.unit_id
  JOIN journey_scope scope ON scope.unit_id=request.unit_id AND scope.beneficiary_id=request.beneficiary_id
  WHERE request.id=:'journey_request_id'::uuid AND request.form_id='F01' AND request.form_version=1
    AND request.referral='Encaminhamento sintético da jornada' AND request.status='open'
    AND request.created_by=auth.uid() AND event.event_type='created' AND event.actor_id=auth.uid()),1,
  'M07 records a request and initial event against the same M03 identity and unit');

SELECT * FROM finish();
ROLLBACK;
