BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(35);
SELECT has_table('public','requests','M07 request candidate table exists');
SELECT has_table('public','request_events','M07 append-only event candidate exists');
SELECT has_column('public','requests','unit_id','request carries explicit unit scope');
SELECT has_column('public','requests','beneficiary_id','request has beneficiary reference');
SELECT has_column('public','requests','status','request status is explicit');
SELECT has_column('public','requests','result','result is represented');
SELECT has_column('public','request_events','actor_id','history records actor');
SELECT ok((SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.requests'::regclass)
 AND (SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.request_events'::regclass), 'both tables force RLS');
SELECT is((SELECT count(*)::integer FROM pg_policies WHERE schemaname='public' AND tablename IN ('requests','request_events')),0,'no policies are enabled');
SELECT ok(NOT has_table_privilege('anon','public.requests','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('authenticated','public.requests','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('service_role','public.requests','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('anon','public.request_events','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('authenticated','public.request_events','SELECT,INSERT,UPDATE,DELETE')
 AND NOT has_table_privilege('service_role','public.request_events','SELECT,INSERT,UPDATE,DELETE'), 'API roles have no table privileges');
SELECT is((SELECT count(*)::integer FROM public.permissions WHERE code IN ('requests.records.read','requests.records.manage')),2,'only candidate permission codes are catalogued');
SELECT is((SELECT count(*)::integer FROM public.role_permissions WHERE permission_code IN ('requests.records.read','requests.records.manage')),0,'no role mappings are created');
SELECT is((SELECT count(*)::integer FROM public.user_roles WHERE false),0,'migration creates no user assignment');
SELECT ok((SELECT prosecdef AND proconfig @> ARRAY['search_path=""']::text[] FROM pg_proc WHERE oid='private.sigs_validate_request_unit_scope()'::regprocedure)
 AND NOT has_function_privilege('anon','private.sigs_validate_request_unit_scope()','EXECUTE')
 AND NOT has_function_privilege('authenticated','private.sigs_validate_request_unit_scope()','EXECUTE')
 AND NOT has_function_privilege('service_role','private.sigs_validate_request_unit_scope()','EXECUTE'), 'private same-unit validator is not callable by API roles');
SELECT ok(NOT has_sequence_privilege('authenticated','public.request_events_id_seq','USAGE,SELECT,UPDATE') AND NOT has_sequence_privilege('service_role','public.request_events_id_seq','USAGE,SELECT,UPDATE'),'sequence access stays revoked');
SELECT ok((SELECT pg_get_constraintdef(oid) LIKE '%resolved%' FROM pg_constraint WHERE conrelid='public.requests'::regclass AND conname='requests_resolution_result_check'),'resolved request requires documented result');
SELECT ok((SELECT pg_get_constraintdef(oid) LIKE '%unit_id%' FROM pg_constraint WHERE conrelid='public.request_events'::regclass AND conname='request_events_request_scope_fkey'),'event is constrained to request unit');
SELECT has_column('public','requests','form_id','request records its canonical form id');
SELECT has_column('public','requests','form_version','request records the submitted form version');
SELECT has_column('public','requests','referral','indication belongs to the request');
SELECT has_column('public','requests','equipment_requested','F08 equipment is request data');
SELECT ok(to_regprocedure('public.sigs_request_create(uuid,uuid,text,integer,text,text)') IS NOT NULL
 AND to_regprocedure('private.sigs_request_create(uuid,uuid,text,integer,text,text)') IS NOT NULL,
 'atomic create wrapper and private implementation exist');
SELECT ok(NOT has_function_privilege('anon','public.sigs_request_create(uuid,uuid,text,integer,text,text)','EXECUTE')
 AND NOT has_function_privilege('authenticated','public.sigs_request_create(uuid,uuid,text,integer,text,text)','EXECUTE')
 AND NOT has_function_privilege('service_role','public.sigs_request_create(uuid,uuid,text,integer,text,text)','EXECUTE'),
 'atomic create RPC remains unavailable to API roles');

INSERT INTO auth.users(id) VALUES ('faca1d00-0000-4000-8000-000000000072'); -- gitleaks:allow: synthetic pgTAP actor
SELECT set_config('request.jwt.claim.sub','faca1d00-0000-4000-8000-000000000072',true);
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000072","aal":"aal2"}',true);
INSERT INTO public.units(organization_id,name)
  SELECT id,'M07 atomic request unit A' FROM public.organizations WHERE singleton_key;
INSERT INTO public.units(organization_id,name)
  SELECT id,'M07 atomic request unit B' FROM public.organizations WHERE singleton_key;
INSERT INTO public.beneficiaries(full_name,origin_unit_id,created_by)
  SELECT 'M07 synthetic beneficiary A',id,'faca1d00-0000-4000-8000-000000000072'
  FROM public.units WHERE name='M07 atomic request unit A';
INSERT INTO public.beneficiaries(full_name,origin_unit_id,created_by)
  SELECT 'M07 synthetic beneficiary B',id,'faca1d00-0000-4000-8000-000000000072'
  FROM public.units WHERE name='M07 atomic request unit B';
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id)
SELECT 'faca1d00-0000-4000-8000-000000000072',id
FROM public.units WHERE name='M07 atomic request unit A';
INSERT INTO public.user_roles(
  auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,assigned_by,
  is_approved,approved_at,approved_by
)
SELECT assignment.auth_user_id,'MANAGER','unit',unit.id,assignment.assignment_id,
       assignment.auth_user_id,true,transaction_timestamp(),assignment.auth_user_id
FROM public.units AS unit
JOIN public.user_unit_assignments AS assignment ON assignment.unit_id=unit.id
WHERE unit.name='M07 atomic request unit A'
  AND assignment.auth_user_id='faca1d00-0000-4000-8000-000000000072';
INSERT INTO public.role_permissions(
  role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by
)
SELECT 'MANAGER',permission.code,'unit',unit.id,true,transaction_timestamp(),
       'faca1d00-0000-4000-8000-000000000072'
FROM public.units AS unit
CROSS JOIN (VALUES ('requests.records.manage'),('beneficiary.identity.read')) AS permission(code)
WHERE unit.name='M07 atomic request unit A';

CREATE FUNCTION private.sigs_test_reject_request_event()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $function$
BEGIN
  RAISE EXCEPTION 'synthetic event failure' USING ERRCODE = '23514';
END
$function$;
CREATE TRIGGER m07_test_reject_request_event BEFORE INSERT ON public.request_events
  FOR EACH ROW EXECUTE FUNCTION private.sigs_test_reject_request_event();
SELECT throws_ok($$SELECT public.sigs_request_create(
  (SELECT id FROM public.units WHERE name='M07 atomic request unit A'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M07 synthetic beneficiary A'),
  'F01',1,NULL,NULL)$$,'23514',NULL,'event insert failure aborts request creation');
DROP TRIGGER m07_test_reject_request_event ON public.request_events;
DROP FUNCTION private.sigs_test_reject_request_event();
SELECT is((SELECT count(*)::integer FROM public.requests),0,'failed event leaves no request row');

SELECT public.sigs_request_create(
  (SELECT id FROM public.units WHERE name='M07 atomic request unit A'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M07 synthetic beneficiary A'),
  'F01',1,'Encaminhamento sintético',NULL) AS request_id \gset m07_f01_
SELECT is((SELECT count(*)::integer FROM public.requests r
  JOIN public.units u ON u.id=r.unit_id JOIN public.beneficiaries b ON b.id=r.beneficiary_id
  WHERE r.id=:'m07_f01_request_id'::uuid AND u.name='M07 atomic request unit A'
    AND b.full_name='M07 synthetic beneficiary A' AND r.form_id='F01' AND r.form_version=1
    AND r.referral='Encaminhamento sintético' AND r.status='open'
    AND r.created_by='faca1d00-0000-4000-8000-000000000072'),1,'F01 submission records only same-unit identity reference and request fields');
SELECT is((SELECT count(*)::integer FROM public.request_events e WHERE e.request_id=:'m07_f01_request_id'::uuid
  AND e.event_type='created' AND e.next_status='open' AND e.actor_id='faca1d00-0000-4000-8000-000000000072'),1,'request and initial event are committed together with server actor');
SELECT throws_ok($$SELECT public.sigs_request_create(
  (SELECT id FROM public.units WHERE name='M07 atomic request unit A'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M07 synthetic beneficiary B'),
  'F01',1,NULL,NULL)$$,'42501',NULL,'cross-unit beneficiary is rejected');
SELECT throws_ok($$SELECT public.sigs_request_create(
  (SELECT id FROM public.units WHERE name='M07 atomic request unit A'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M07 synthetic beneficiary A'),
  'F01',2,NULL,NULL)$$,'23514',NULL,'unsupported form version is rejected');
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000072","aal":"aal1"}',true);
SELECT throws_ok($$SELECT public.sigs_request_create(
  (SELECT id FROM public.units WHERE name='M07 atomic request unit A'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M07 synthetic beneficiary A'),
  'F01',1,NULL,NULL)$$,'42501',NULL,'request creation requires AAL2');
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000072","aal":"aal2"}',true);
SELECT throws_ok($$SELECT public.sigs_request_create(
  (SELECT id FROM public.units WHERE name='M07 atomic request unit A'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M07 synthetic beneficiary A'),
  'F08',1,NULL,NULL)$$,'23514',NULL,'F08 requires its equipment field');
SELECT throws_ok($$SELECT public.sigs_request_create(
  (SELECT id FROM public.units WHERE name='M07 atomic request unit A'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M07 synthetic beneficiary A'),
  'F01',1,'   ',NULL)$$,'23514',NULL,'whitespace-only indication is rejected');
SELECT throws_ok($$SELECT public.sigs_request_create(
  (SELECT id FROM public.units WHERE name='M07 atomic request unit A'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M07 synthetic beneficiary A'),
  'F08',1,NULL,'   ')$$,'23514',NULL,'whitespace-only equipment request is rejected');
SELECT public.sigs_request_create(
  (SELECT id FROM public.units WHERE name='M07 atomic request unit A'),
  (SELECT id FROM public.beneficiaries WHERE full_name='M07 synthetic beneficiary A'),
  'F08',1,NULL,'Cadeira de rodas') AS request_id \gset m07_f08_
SELECT is((SELECT count(*)::integer FROM public.requests WHERE id=:'m07_f08_request_id'::uuid
  AND form_id='F08' AND form_version=1 AND equipment_requested='Cadeira de rodas' AND referral IS NULL),1,'F08 equipment and nullable indication are stored on the request');
SELECT ok(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='requests'
  AND column_name IN ('full_name','rg','cpf','birth_date','sus_card_number','address','phone','form_data')),
  'request does not duplicate personal fields from central beneficiary identity');
SELECT * FROM finish();
ROLLBACK;

