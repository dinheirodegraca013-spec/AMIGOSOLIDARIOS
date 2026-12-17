BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(28);

SELECT has_table('public','reception_visits','M05 candidate visits exist');
SELECT has_table('public','reception_visit_events','M05 candidate event history exists');
SELECT ok((SELECT bool_and(relrowsecurity AND relforcerowsecurity) FROM pg_class WHERE oid IN ('public.reception_visits'::regclass,'public.reception_visit_events'::regclass)), 'both visit tables force RLS');
SELECT is((SELECT count(*)::integer FROM pg_policies WHERE schemaname='public' AND tablename IN ('reception_visits','reception_visit_events')),0,'M05 candidate adds no policies');
SELECT ok(NOT has_table_privilege('anon','public.reception_visits','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('authenticated','public.reception_visits','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('service_role','public.reception_visits','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('anon','public.reception_visit_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('authenticated','public.reception_visit_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE') AND NOT has_table_privilege('service_role','public.reception_visit_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),'API roles have no visit table privileges');
SELECT is((SELECT count(*)::integer FROM public.permissions WHERE code IN ('reception.visits.read','reception.visits.manage')),2,'only candidate capabilities are cataloged');
SELECT is((SELECT count(*)::integer FROM public.role_permissions WHERE permission_code IN ('reception.visits.read','reception.visits.manage')),0,'no reception capability is assigned');
SELECT is((SELECT count(*)::integer FROM public.user_roles),0,'no user role assignment is added');
SELECT is((SELECT count(*)::integer FROM public.reception_visits),0,'migration seeds no visits');

-- Synthetic transactional fixture: the candidate functions remain ungranted,
-- and this pgTAP owner-only exercise rolls back with the test transaction.
-- RN062 requires blocking incompatible duplicate check-ins, but compatibility,
-- day/time zone, and idempotency are unresolved; no deduplication rule is guessed.
INSERT INTO auth.users(id) VALUES ('a50eab11-0000-4000-8000-000000000051'); -- gitleaks:allow: synthetic M05 pgTAP actor
SELECT set_config('request.jwt.claim.sub','a50eab11-0000-4000-8000-000000000051',true);
SELECT set_config('request.jwt.claims','{"sub":"a50eab11-0000-4000-8000-000000000051","aal":"aal2"}',true);
INSERT INTO public.units(organization_id,name)
  SELECT id,'M05 synthetic unit' FROM public.organizations WHERE singleton_key;
INSERT INTO public.beneficiaries(full_name,origin_unit_id,created_by)
  SELECT 'M05 synthetic beneficiary',unit.id,'a50eab11-0000-4000-8000-000000000051'
  FROM public.units unit WHERE unit.name='M05 synthetic unit';
SELECT throws_ok($$INSERT INTO public.reception_visits(unit_id,beneficiary_id,created_by,updated_by)
  VALUES ((SELECT id FROM public.units WHERE name='M05 synthetic unit'),
    (SELECT id FROM public.beneficiaries WHERE full_name='M05 synthetic beneficiary'),
    'a50eab11-0000-4000-8000-000000000051','a50eab11-0000-4000-8000-000000000051')$$,
  '42501',NULL,'visit trigger rejects an AAL2 actor without an active unit assignment');
SELECT throws_ok($$INSERT INTO public.reception_visit_events(visit_id,unit_id,event_type,actor_id)
  VALUES ('a50eab11-0000-4000-8000-000000000052',
    (SELECT id FROM public.units WHERE name='M05 synthetic unit'),'check_in',
    'a50eab11-0000-4000-8000-000000000051')$$,
  '42501',NULL,'event trigger rejects an AAL2 actor without an active unit assignment');
SELECT throws_ok($$SELECT private.sigs_reception_visit_create(
  (SELECT id FROM public.units WHERE name='M05 synthetic unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M05 synthetic beneficiary'))$$,
  '42501',NULL,'visit creation requires assigned and approved reception permission');
SELECT throws_ok($$SELECT private.sigs_reception_visit_checkout(
  'a50eab11-0000-4000-8000-000000000052'::uuid,
  (SELECT id FROM public.units WHERE name='M05 synthetic unit'))$$,
  '42501',NULL,'checkout requires assigned and approved reception permission');
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id,assigned_by)
  SELECT 'a50eab11-0000-4000-8000-000000000051',id,'a50eab11-0000-4000-8000-000000000051'
  FROM public.units WHERE name='M05 synthetic unit';
SELECT throws_ok($$INSERT INTO public.reception_visits(unit_id,beneficiary_id,created_by,updated_by)
  VALUES ((SELECT id FROM public.units WHERE name='M05 synthetic unit'),
    (SELECT id FROM public.beneficiaries WHERE full_name='M05 synthetic beneficiary'),
    'a50eab11-0000-4000-8000-000000000051','a50eab11-0000-4000-8000-000000000051')$$,
  '42501',NULL,'visit trigger rejects an assignment without approved reception permission');
SELECT throws_ok($$INSERT INTO public.reception_visit_events(visit_id,unit_id,event_type,actor_id)
  VALUES ('a50eab11-0000-4000-8000-000000000052',
    (SELECT id FROM public.units WHERE name='M05 synthetic unit'),'check_in',
    'a50eab11-0000-4000-8000-000000000051')$$,
  '42501',NULL,'event trigger rejects an assignment without approved reception permission');
SELECT throws_ok($$SELECT private.sigs_reception_visit_create(
  (SELECT id FROM public.units WHERE name='M05 synthetic unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M05 synthetic beneficiary'))$$,
  '42501',NULL,'an active unit assignment alone does not authorize visit creation');
INSERT INTO public.user_roles(auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,is_approved,approved_at,approved_by,assigned_by)
  SELECT 'a50eab11-0000-4000-8000-000000000051','RECEPTIONIST','unit',unit.id,assignment.assignment_id,true,transaction_timestamp(),
    'a50eab11-0000-4000-8000-000000000051','a50eab11-0000-4000-8000-000000000051'
  FROM public.units unit JOIN public.user_unit_assignments assignment ON assignment.unit_id=unit.id
  WHERE unit.name='M05 synthetic unit' AND assignment.auth_user_id='a50eab11-0000-4000-8000-000000000051';
INSERT INTO public.role_permissions(role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by)
  SELECT 'RECEPTIONIST','reception.visits.manage','unit',id,true,transaction_timestamp(),
    'a50eab11-0000-4000-8000-000000000051' FROM public.units WHERE name='M05 synthetic unit';
SELECT set_config('test.m05_visit_id',private.sigs_reception_visit_create(
  (SELECT id FROM public.units WHERE name='M05 synthetic unit'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M05 synthetic beneficiary')
)::text,true);
SELECT ok((SELECT visit.created_by='a50eab11-0000-4000-8000-000000000051'::uuid
  AND visit.checked_out_at IS NULL AND visit.checked_in_at=transaction_timestamp()
  AND event.actor_id=visit.created_by AND event.event_type='check_in'
  AND event.occurred_at=transaction_timestamp()
  FROM public.reception_visits visit JOIN public.reception_visit_events event ON event.visit_id=visit.id
  WHERE visit.id=current_setting('test.m05_visit_id')::uuid),'check-in uses the authenticated actor and transaction time');
SELECT throws_ok($$SELECT private.sigs_reception_visit_checkout(
  current_setting('test.m05_visit_id')::uuid,'ffffffff-ffff-4fff-8fff-ffffffffffff'::uuid)$$,
  '42501',NULL,'checkout authorization fails closed outside the assigned unit');
SELECT is(private.sigs_reception_visit_checkout(
  current_setting('test.m05_visit_id')::uuid,(SELECT id FROM public.units WHERE name='M05 synthetic unit')),
  current_setting('test.m05_visit_id')::uuid,'check-out closes only the scoped visit');
SELECT ok((SELECT checked_out_at=transaction_timestamp() AND version=2
  FROM public.reception_visits WHERE id=current_setting('test.m05_visit_id')::uuid)
  AND (SELECT count(*)=2 FROM public.reception_visit_events WHERE visit_id=current_setting('test.m05_visit_id')::uuid),
  'check-out records one exit and appends its event without deleting history');
SELECT throws_ok($$SELECT private.sigs_reception_visit_checkout(
  current_setting('test.m05_visit_id')::uuid,(SELECT id FROM public.units WHERE name='M05 synthetic unit'))$$,
  '23514',NULL,'repeat checkout is blocked');

SELECT ok(EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid='public.reception_visits'::regclass AND conname='reception_visits_exit_after_entry_check'),'exit cannot precede entry');
SELECT ok(EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.reception_visits'::regclass AND tgname='reception_visits_guard_write' AND NOT tgisinternal) AND EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.reception_visit_events'::regclass AND tgname='reception_visit_events_block_mutation' AND NOT tgisinternal),'visit writes and history are guarded');
SELECT ok((SELECT count(*)=2 FROM pg_trigger WHERE tgrelid IN ('public.reception_visits'::regclass,'public.reception_visit_events'::regclass) AND tgname LIKE '%block_truncate'),'physical truncation is blocked');
SELECT ok(NOT has_function_privilege('anon','private.sigs_reception_visit_create(uuid,uuid)','EXECUTE') AND NOT has_function_privilege('authenticated','private.sigs_reception_visit_create(uuid,uuid)','EXECUTE') AND NOT has_function_privilege('service_role','private.sigs_reception_visit_create(uuid,uuid)','EXECUTE'),'visit create procedure is not executable by API roles');
SELECT ok(NOT has_function_privilege('anon','private.sigs_reception_visit_checkout(uuid,uuid)','EXECUTE') AND NOT has_function_privilege('authenticated','private.sigs_reception_visit_checkout(uuid,uuid)','EXECUTE') AND NOT has_function_privilege('service_role','private.sigs_reception_visit_checkout(uuid,uuid)','EXECUTE'),'checkout procedure is not executable by API roles');
SELECT ok(NOT has_function_privilege('anon','private.sigs_assert_reception_visit_manager(uuid)','EXECUTE') AND NOT has_function_privilege('authenticated','private.sigs_assert_reception_visit_manager(uuid)','EXECUTE') AND NOT has_function_privilege('service_role','private.sigs_assert_reception_visit_manager(uuid)','EXECUTE'),'authorization helper is not executable by API roles');
SELECT ok(to_regprocedure('private.sigs_reception_visit_create(uuid,uuid)') IS NOT NULL AND to_regprocedure('private.sigs_reception_visit_checkout(uuid,uuid)') IS NOT NULL,'atomic visit procedures are present');

SELECT * FROM finish();
ROLLBACK;
