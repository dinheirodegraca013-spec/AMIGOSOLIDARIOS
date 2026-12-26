BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(18);

SELECT ok(to_regprocedure('public.sigs_requests_list(uuid,uuid,uuid,integer,integer)') IS NOT NULL,
  'M07 metadata list RPC exists');
SELECT ok(to_regprocedure('public.sigs_request_events(uuid,uuid)') IS NOT NULL,
  'M07 metadata event RPC exists');
SELECT ok((SELECT prosecdef AND proconfig @> ARRAY['search_path=""']::text[]
  FROM pg_proc WHERE oid='public.sigs_requests_list(uuid,uuid,uuid,integer,integer)'::regprocedure),
  'list RPC is SECURITY DEFINER with an empty search_path');
SELECT ok((SELECT prosecdef AND proconfig @> ARRAY['search_path=""']::text[]
  FROM pg_proc WHERE oid='public.sigs_request_events(uuid,uuid)'::regprocedure),
  'event RPC is SECURITY DEFINER with an empty search_path');
SELECT ok(NOT has_function_privilege('anon','public.sigs_requests_list(uuid,uuid,uuid,integer,integer)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_requests_list(uuid,uuid,uuid,integer,integer)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_requests_list(uuid,uuid,uuid,integer,integer)','EXECUTE')
  AND NOT has_function_privilege('anon','public.sigs_request_events(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_request_events(uuid,uuid)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_request_events(uuid,uuid)','EXECUTE'),
  'Data API EXECUTE remains closed pending explicit approval');
SELECT ok(NOT has_table_privilege('authenticated','public.requests','SELECT')
  AND NOT has_table_privilege('authenticated','public.request_events','SELECT'),
  'direct request and event table reads remain revoked');
SELECT is((SELECT count(*)::integer FROM public.role_permissions
  WHERE permission_code='requests.records.read'),0,
  'migration creates no request read role mapping');
SELECT ok(position('description' IN pg_get_function_result('public.sigs_requests_list(uuid,uuid,uuid,integer,integer)'::regprocedure))=0
  AND position('referral' IN pg_get_function_result('public.sigs_requests_list(uuid,uuid,uuid,integer,integer)'::regprocedure))=0
  AND position('equipment' IN pg_get_function_result('public.sigs_requests_list(uuid,uuid,uuid,integer,integer)'::regprocedure))=0
  AND position('comment' IN pg_get_function_result('public.sigs_request_events(uuid,uuid)'::regprocedure))=0
  AND position('actor' IN pg_get_function_result('public.sigs_request_events(uuid,uuid)'::regprocedure))=0,
  'RPC return contracts omit narrative fields, comments, actors and equipment');

SELECT throws_ok($$SELECT * FROM public.sigs_requests_list(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',NULL,NULL,1,25)$$,
  '42501',NULL,'missing authenticated actor is denied');
SELECT throws_ok($$SELECT * FROM public.sigs_request_events(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')$$,
  '42501',NULL,'missing authenticated actor cannot read event history');

INSERT INTO auth.users(id)
VALUES ('b6f04b1a-0000-4000-8000-000000000064'); -- gitleaks:allow: synthetic pgTAP actor
SELECT set_config('request.jwt.claim.sub','b6f04b1a-0000-4000-8000-000000000064',true);
SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000064","aal":"aal1"}',true);
SELECT throws_ok($$SELECT * FROM public.sigs_requests_list(
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',NULL,NULL,1,25)$$,
  '42501',NULL,'AAL1 sessions cannot read request metadata');
SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000064","aal":"aal2"}',true);

INSERT INTO public.units(organization_id,name)
SELECT id,'M07 read synthetic unit A' FROM public.organizations WHERE singleton_key;
INSERT INTO public.units(organization_id,name)
SELECT id,'M07 read synthetic unit B' FROM public.organizations WHERE singleton_key;
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id)
SELECT auth.uid(),id FROM public.units WHERE name IN ('M07 read synthetic unit A','M07 read synthetic unit B');
INSERT INTO public.beneficiaries(full_name,origin_unit_id,created_by)
SELECT 'M07 read beneficiary A',id,auth.uid() FROM public.units WHERE name='M07 read synthetic unit A';

CREATE TEMP TABLE m07_read_scope AS
SELECT unit.id AS unit_id, other.id AS other_unit_id, assignment.assignment_id, beneficiary.id AS beneficiary_id
FROM public.units AS unit
JOIN public.units AS other ON other.name='M07 read synthetic unit B'
JOIN public.user_unit_assignments AS assignment
  ON assignment.unit_id=unit.id AND assignment.auth_user_id=auth.uid()
JOIN public.beneficiaries AS beneficiary
  ON beneficiary.origin_unit_id=unit.id AND beneficiary.full_name='M07 read beneficiary A'
WHERE unit.name='M07 read synthetic unit A';

INSERT INTO public.user_roles(
  auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,assigned_by,is_approved,approved_at,approved_by
)
SELECT auth.uid(),'MANAGER','unit',unit_id,assignment_id,auth.uid(),true,transaction_timestamp(),auth.uid()
FROM m07_read_scope;
INSERT INTO public.role_permissions(
  role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by
)
SELECT 'MANAGER',permission_code,'unit',unit_id,true,transaction_timestamp(),auth.uid()
FROM m07_read_scope
CROSS JOIN (VALUES
  ('requests.records.read'),('beneficiary.identity.read'),('requests.records.manage')
) AS permission(permission_code);

CREATE TEMP TABLE m07_read_request AS
SELECT scope.unit_id, scope.beneficiary_id,
  private.sigs_request_create(scope.unit_id,scope.beneficiary_id,'F01',1,NULL,NULL) AS request_id
FROM m07_read_scope AS scope;

SELECT is((SELECT count(*)::integer FROM public.sigs_requests_list(
  (SELECT unit_id FROM m07_read_scope),NULL,NULL,1,25)),1,
  'approved unit read permission returns the same-unit request');
SELECT is((SELECT count(*)::integer FROM public.sigs_requests_list(
  (SELECT unit_id FROM m07_read_scope),
  (SELECT beneficiary_id FROM m07_read_scope),NULL,1,25)),1,
  'optional beneficiary filter is restricted to the active unit');
SELECT throws_ok($$SELECT * FROM public.sigs_requests_list(
  (SELECT other_unit_id FROM m07_read_scope),NULL,NULL,1,25)$$,
  '42501',NULL,'active assignment without a unit-scoped role cannot enumerate requests');
SELECT is((SELECT count(*)::integer FROM public.sigs_request_events(
  (SELECT unit_id FROM m07_read_scope),(SELECT request_id FROM m07_read_request))),1,
  'approved unit read permission returns status event metadata');
SELECT throws_ok($$SELECT * FROM public.sigs_requests_list(
  (SELECT unit_id FROM m07_read_scope),NULL,NULL,1,51)$$,
  '23514',NULL,'request page size is bounded');

UPDATE public.role_permissions
SET is_approved=false,approved_at=NULL,approved_by=NULL
WHERE permission_code='requests.records.read'
  AND unit_id=(SELECT unit_id FROM m07_read_scope);
SELECT throws_ok($$SELECT * FROM public.sigs_requests_list(
  (SELECT unit_id FROM m07_read_scope),NULL,NULL,1,25)$$,
  '42501',NULL,'revoked read permission immediately denies list access');
UPDATE public.role_permissions
SET is_approved=true,approved_at=transaction_timestamp(),approved_by=auth.uid()
WHERE permission_code='requests.records.read'
  AND unit_id=(SELECT unit_id FROM m07_read_scope);
UPDATE public.role_permissions
SET is_approved=false,approved_at=NULL,approved_by=NULL
WHERE permission_code='beneficiary.identity.read'
  AND unit_id=(SELECT unit_id FROM m07_read_scope);
SELECT throws_ok($$SELECT * FROM public.sigs_requests_list(
  (SELECT unit_id FROM m07_read_scope),NULL,NULL,1,25)$$,
  '42501',NULL,'missing beneficiary identity read permission denies requests');

SELECT * FROM finish();
ROLLBACK;
