BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(21);
SELECT ok(current_user = 'postgres', 'candidate assertions run as migration owner');
SELECT ok(position('sigs_assert_request_manager' IN pg_get_functiondef('private.sigs_validate_request_unit_scope()'::regprocedure)) > 0
  AND position('sigs_assert_request_manager' IN pg_get_functiondef('private.sigs_guard_request_event_write()'::regprocedure)) > 0
  AND position('FOR SHARE OF user_role, role_assignment, role_permission' IN pg_get_functiondef('private.sigs_assert_request_manager(uuid,uuid)'::regprocedure)) > 0,
  'request and event triggers repeat approved actor scope checks and lock authorization rows');
SELECT ok(position('FOR UPDATE' IN pg_get_functiondef('private.sigs_guard_request_event_write()'::regprocedure)) > 0,
  'initial created events serialize on their request row');

-- Owner-run synthetic fixture. API-role grants and policies remain closed.
INSERT INTO auth.users(id)
VALUES ('b6f04b1a-0000-4000-8000-000000000063'); -- gitleaks:allow: deterministic synthetic pgTAP actor
SELECT set_config('request.jwt.claim.sub','b6f04b1a-0000-4000-8000-000000000063',true);
SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000063","aal":"aal2"}',true);

INSERT INTO public.units(organization_id,name)
SELECT id,'M07 RPC synthetic unit A' FROM public.organizations WHERE singleton_key;
INSERT INTO public.units(organization_id,name)
SELECT id,'M07 RPC synthetic unit B' FROM public.organizations WHERE singleton_key;
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id)
SELECT auth.uid(),id FROM public.units
WHERE name IN ('M07 RPC synthetic unit A','M07 RPC synthetic unit B');
INSERT INTO public.beneficiaries(full_name,origin_unit_id,created_by)
SELECT 'M07 beneficiary A',id,auth.uid() FROM public.units
WHERE name='M07 RPC synthetic unit A';
INSERT INTO public.beneficiaries(full_name,origin_unit_id,created_by)
SELECT 'M07 beneficiary B',id,auth.uid() FROM public.units
WHERE name='M07 RPC synthetic unit B';

CREATE TEMP TABLE m07_create_rpc_scope AS
SELECT unit_a.id AS unit_id,
       unit_b.id AS other_unit_id,
       assignment.assignment_id,
       beneficiary_a.id AS beneficiary_id,
       beneficiary_b.id AS other_beneficiary_id
FROM public.units AS unit_a
JOIN public.units AS unit_b ON unit_b.name='M07 RPC synthetic unit B'
JOIN public.user_unit_assignments AS assignment
  ON assignment.unit_id=unit_a.id AND assignment.auth_user_id=auth.uid()
JOIN public.beneficiaries AS beneficiary_a
  ON beneficiary_a.origin_unit_id=unit_a.id AND beneficiary_a.full_name='M07 beneficiary A'
JOIN public.beneficiaries AS beneficiary_b
  ON beneficiary_b.origin_unit_id=unit_b.id AND beneficiary_b.full_name='M07 beneficiary B'
WHERE unit_a.name='M07 RPC synthetic unit A';

INSERT INTO public.user_roles(
  auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,assigned_by,
  is_approved,approved_at,approved_by
)
SELECT auth.uid(),'MANAGER','unit',unit_id,assignment_id,auth.uid(),true,
       transaction_timestamp(),auth.uid()
FROM m07_create_rpc_scope;
INSERT INTO public.role_permissions(
  role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by
)
SELECT 'MANAGER',permission_code,'unit',unit_id,true,transaction_timestamp(),auth.uid()
FROM m07_create_rpc_scope
CROSS JOIN (VALUES ('requests.records.manage'),('beneficiary.identity.read')) AS required(permission_code);

SELECT private.sigs_request_create(
  unit_id,beneficiary_id,'F01',1,NULL,NULL
) AS request_id
FROM m07_create_rpc_scope \gset m07_create_

SELECT is((SELECT count(*)::integer FROM public.requests AS request
  JOIN m07_create_rpc_scope AS scope ON scope.unit_id=request.unit_id
  WHERE request.id=:'m07_create_request_id'::uuid
    AND request.beneficiary_id=scope.beneficiary_id
    AND request.form_id='F01' AND request.form_version=1
    AND request.status='open' AND request.created_by=auth.uid()),1,
  'request is created for the authorized same-unit beneficiary and actor');
SELECT is((SELECT count(*)::integer FROM public.request_events AS event
  WHERE event.request_id=:'m07_create_request_id'::uuid
    AND event.unit_id=(SELECT unit_id FROM m07_create_rpc_scope)
    AND event.event_type='created' AND event.previous_status IS NULL
    AND event.next_status='open' AND event.actor_id=auth.uid()),1,
  'the same atomic operation records one initial created event');

SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000063","aal":"aal1"}',true);
SELECT throws_ok($$SELECT private.sigs_request_create(
  (SELECT unit_id FROM m07_create_rpc_scope),
  (SELECT beneficiary_id FROM m07_create_rpc_scope),'F01',1,NULL,NULL)$$,
  '42501',NULL,'AAL1 cannot create a request');
SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000063","aal":"aal2"}',true);

UPDATE public.role_permissions
SET is_approved=false,approved_at=NULL,approved_by=NULL
WHERE permission_code='requests.records.manage'
  AND unit_id=(SELECT unit_id FROM m07_create_rpc_scope);
SELECT throws_ok($$INSERT INTO public.requests(
  unit_id,beneficiary_id,form_id,form_version,status,created_by
) SELECT unit_id,beneficiary_id,'F01',1,'open',auth.uid() FROM m07_create_rpc_scope$$,
  '42501',NULL,'request trigger rejects a direct write without approved management permission');
SELECT throws_ok($$SELECT private.sigs_request_create(
  (SELECT unit_id FROM m07_create_rpc_scope),
  (SELECT beneficiary_id FROM m07_create_rpc_scope),'F01',1,NULL,NULL)$$,
  '42501',NULL,'missing approved request management permission denies the write');
UPDATE public.role_permissions
SET is_approved=true,approved_at=transaction_timestamp(),approved_by=auth.uid()
WHERE permission_code='requests.records.manage'
  AND unit_id=(SELECT unit_id FROM m07_create_rpc_scope);

UPDATE public.role_permissions
SET is_approved=false,approved_at=NULL,approved_by=NULL
WHERE permission_code='beneficiary.identity.read'
  AND unit_id=(SELECT unit_id FROM m07_create_rpc_scope);
SELECT throws_ok($$INSERT INTO public.request_events(
  request_id,unit_id,event_type,previous_status,next_status,actor_id
) SELECT (SELECT request.id FROM public.requests AS request
    JOIN m07_create_rpc_scope AS scope ON scope.unit_id=request.unit_id
    WHERE request.beneficiary_id=scope.beneficiary_id),unit_id,'created',NULL,'open',auth.uid()
  FROM m07_create_rpc_scope$$,
  '42501',NULL,'event trigger rejects a direct write without approved identity permission');
SELECT throws_ok($$SELECT private.sigs_request_create(
  (SELECT unit_id FROM m07_create_rpc_scope),
  (SELECT beneficiary_id FROM m07_create_rpc_scope),'F01',1,NULL,NULL)$$,
  '42501',NULL,'missing approved beneficiary identity permission denies the write');
UPDATE public.role_permissions
SET is_approved=true,approved_at=transaction_timestamp(),approved_by=auth.uid()
WHERE permission_code='beneficiary.identity.read'
  AND unit_id=(SELECT unit_id FROM m07_create_rpc_scope);

SELECT throws_ok($$SELECT private.sigs_request_create(
  (SELECT other_unit_id FROM m07_create_rpc_scope),
  (SELECT other_beneficiary_id FROM m07_create_rpc_scope),'F01',1,NULL,NULL)$$,
  '42501',NULL,'an assignment without the exact unit-scoped permissions cannot create');
SELECT throws_ok($$SELECT private.sigs_request_create(
  (SELECT unit_id FROM m07_create_rpc_scope),
  (SELECT other_beneficiary_id FROM m07_create_rpc_scope),'F01',1,NULL,NULL)$$,
  '42501',NULL,'a beneficiary originating in another unit is rejected');
SELECT throws_ok($$SELECT private.sigs_request_create(
  (SELECT unit_id FROM m07_create_rpc_scope),
  (SELECT beneficiary_id FROM m07_create_rpc_scope),'F09',1,NULL,NULL)$$,
  '23514',NULL,'unsupported form identifiers are rejected in the database');
SELECT throws_ok($$SELECT private.sigs_request_create(
  (SELECT unit_id FROM m07_create_rpc_scope),
  (SELECT beneficiary_id FROM m07_create_rpc_scope),'F01',1,pg_catalog.repeat('x',201),NULL)$$,
  '23514',NULL,'oversized referral values are rejected in the database');
SELECT throws_ok($$SELECT private.sigs_request_create(
  (SELECT unit_id FROM m07_create_rpc_scope),
  (SELECT beneficiary_id FROM m07_create_rpc_scope),'F08',1,NULL,pg_catalog.repeat('x',201))$$,
  '23514',NULL,'oversized equipment values are rejected in the database');

UPDATE public.user_unit_assignments
SET ended_at=transaction_timestamp()
WHERE assignment_id=(SELECT assignment_id FROM m07_create_rpc_scope);
SELECT throws_ok($$UPDATE public.requests SET status='cancelled'
  WHERE beneficiary_id=(SELECT beneficiary_id FROM m07_create_rpc_scope)$$,
  '42501',NULL,'request updates remain blocked until a workflow is approved');
SELECT throws_ok($$UPDATE public.request_events SET event_type='commented'
  WHERE request_id=(SELECT request_id FROM public.request_events LIMIT 1)$$,
  '42501',NULL,'request event history is append-only');
SELECT throws_ok($$SELECT private.sigs_request_create(
  (SELECT unit_id FROM m07_create_rpc_scope),
  (SELECT beneficiary_id FROM m07_create_rpc_scope),'F01',1,NULL,NULL)$$,
  '42501',NULL,'an ended unit assignment cannot create a request');

SELECT ok(
  NOT has_table_privilege('anon','public.requests','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated','public.requests','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role','public.requests','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('anon','public.request_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated','public.request_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role','public.request_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'all API roles retain no direct request or event table privileges'
);
SELECT ok(
  (SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.requests'::regclass)
  AND (SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.request_events'::regclass)
  AND NOT EXISTS (SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('requests','request_events')),
  'request and event RLS remain forced with no policies'
);
SELECT ok(
  NOT has_function_privilege('anon','public.sigs_request_create(uuid,uuid,text,integer,text,text)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_request_create(uuid,uuid,text,integer,text,text)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_request_create(uuid,uuid,text,integer,text,text)','EXECUTE')
  AND NOT has_function_privilege('anon','private.sigs_request_create(uuid,uuid,text,integer,text,text)','EXECUTE')
  AND NOT has_function_privilege('authenticated','private.sigs_request_create(uuid,uuid,text,integer,text,text)','EXECUTE')
  AND NOT has_function_privilege('service_role','private.sigs_request_create(uuid,uuid,text,integer,text,text)','EXECUTE')
  AND NOT EXISTS (
    SELECT 1 FROM pg_proc AS routine
    CROSS JOIN LATERAL aclexplode(
      COALESCE(routine.proacl,acldefault('f',routine.proowner))
    ) AS privilege
    WHERE routine.oid IN (
      'public.sigs_request_create(uuid,uuid,text,integer,text,text)'::regprocedure,
      'private.sigs_request_create(uuid,uuid,text,integer,text,text)'::regprocedure
    ) AND privilege.grantee=0 AND privilege.privilege_type='EXECUTE'
  ),
  'PUBLIC and API roles cannot execute the M07 candidate RPCs'
);

SELECT * FROM finish();
ROLLBACK;
