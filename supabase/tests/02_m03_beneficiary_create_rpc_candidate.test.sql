BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(10);
SELECT ok(current_user='postgres','candidate RPC assertions run as migration owner');

-- Owner-run candidate test. Claims and authorization fixtures are synthetic;
-- API roles retain no table or function privileges and cannot use this path.
INSERT INTO auth.users(id)
VALUES ('b6f04b1a-0000-4000-8000-000000000062'); -- gitleaks:allow: deterministic synthetic pgTAP actor
SELECT set_config('request.jwt.claim.sub','b6f04b1a-0000-4000-8000-000000000062',true);
SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000062","aal":"aal2"}',true);

INSERT INTO public.units(organization_id,name)
SELECT id,'M03 create RPC synthetic unit A' FROM public.organizations WHERE singleton_key;
INSERT INTO public.units(organization_id,name)
SELECT id,'M03 create RPC synthetic unit B' FROM public.organizations WHERE singleton_key;
INSERT INTO public.user_unit_assignments(auth_user_id,unit_id)
SELECT auth.uid(),id FROM public.units
WHERE name IN ('M03 create RPC synthetic unit A','M03 create RPC synthetic unit B');

CREATE TEMP TABLE m03_create_rpc_scope AS
SELECT unit_a.id AS unit_id,
       unit_b.id AS other_unit_id,
       assignment.assignment_id
FROM public.units AS unit_a
JOIN public.units AS unit_b ON unit_b.name='M03 create RPC synthetic unit B'
JOIN public.user_unit_assignments AS assignment
  ON assignment.unit_id=unit_a.id AND assignment.auth_user_id=auth.uid()
WHERE unit_a.name='M03 create RPC synthetic unit A';

INSERT INTO public.user_roles(
  auth_user_id,role_code,scope_type,unit_id,unit_assignment_id,assigned_by,
  is_approved,approved_at,approved_by
)
SELECT auth.uid(),'MANAGER','unit',unit_id,assignment_id,auth.uid(),true,
       transaction_timestamp(),auth.uid()
FROM m03_create_rpc_scope;
INSERT INTO public.role_permissions(
  role_code,permission_code,scope_type,unit_id,is_approved,approved_at,approved_by
)
SELECT 'MANAGER','beneficiary.identity.create','unit',unit_id,true,
       transaction_timestamp(),auth.uid()
FROM m03_create_rpc_scope;

SELECT private.sigs_beneficiary_create(
  unit_id,'Beneficiário sintético M03 RPC','Nome social sintético'
) AS beneficiary_id
FROM m03_create_rpc_scope \gset m03_create_

SELECT is((SELECT count(*)::integer FROM public.beneficiaries AS beneficiary
  JOIN m03_create_rpc_scope AS scope ON scope.unit_id=beneficiary.origin_unit_id
  WHERE beneficiary.id=:'m03_create_beneficiary_id'::uuid
    AND beneficiary.full_name='Beneficiário sintético M03 RPC'
    AND beneficiary.social_name='Nome social sintético'
    AND beneficiary.created_by=auth.uid()),1,
  'atomic candidate RPC stores only minimal identity under the approved actor and unit');

SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000062","aal":"aal1"}',true);
SELECT throws_ok($$SELECT private.sigs_beneficiary_create(
  (SELECT unit_id FROM m03_create_rpc_scope),'AAL1 negado',NULL)$$,
  '42501',NULL,'AAL1 cannot create a beneficiary');
SELECT set_config('request.jwt.claims','{"sub":"b6f04b1a-0000-4000-8000-000000000062","aal":"aal2"}',true);

UPDATE public.role_permissions
SET is_approved=false,approved_at=NULL,approved_by=NULL
WHERE permission_code='beneficiary.identity.create'
  AND unit_id=(SELECT unit_id FROM m03_create_rpc_scope);
SELECT throws_ok($$SELECT private.sigs_beneficiary_create(
  (SELECT unit_id FROM m03_create_rpc_scope),'Permissão negada',NULL)$$,
  '42501',NULL,'missing approved permission denies the write');
UPDATE public.role_permissions
SET is_approved=true,approved_at=transaction_timestamp(),approved_by=auth.uid()
WHERE permission_code='beneficiary.identity.create'
  AND unit_id=(SELECT unit_id FROM m03_create_rpc_scope);

SELECT throws_ok($$SELECT private.sigs_beneficiary_create(
  (SELECT other_unit_id FROM m03_create_rpc_scope),'Outra unidade',NULL)$$,
  '42501',NULL,'the permission cannot be used outside its exact unit scope');
SELECT throws_ok($$SELECT private.sigs_beneficiary_create(
  (SELECT unit_id FROM m03_create_rpc_scope),'   ',NULL)$$,
  '23514',NULL,'blank identity values are rejected by the database contract');

UPDATE public.user_unit_assignments
SET ended_at=transaction_timestamp()
WHERE assignment_id=(SELECT assignment_id FROM m03_create_rpc_scope);
SELECT throws_ok($$SELECT private.sigs_beneficiary_create(
  (SELECT unit_id FROM m03_create_rpc_scope),'Atribuição encerrada',NULL)$$,
  '42501',NULL,'an ended assignment cannot create identities');

SELECT ok(
  NOT has_table_privilege('anon','public.beneficiaries','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated','public.beneficiaries','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role','public.beneficiaries','SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'all API roles retain no direct beneficiary table privileges'
);
SELECT ok(
  (SELECT relrowsecurity AND relforcerowsecurity
   FROM pg_class WHERE oid='public.beneficiaries'::regclass)
  AND NOT EXISTS (SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='beneficiaries'),
  'beneficiary RLS remains forced with no policies'
);
SELECT ok(
  NOT has_function_privilege('anon','public.sigs_beneficiary_create(uuid,text,text)','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.sigs_beneficiary_create(uuid,text,text)','EXECUTE')
  AND NOT has_function_privilege('service_role','public.sigs_beneficiary_create(uuid,text,text)','EXECUTE')
  AND NOT has_function_privilege('anon','private.sigs_beneficiary_create(uuid,text,text)','EXECUTE')
  AND NOT has_function_privilege('authenticated','private.sigs_beneficiary_create(uuid,text,text)','EXECUTE')
  AND NOT has_function_privilege('service_role','private.sigs_beneficiary_create(uuid,text,text)','EXECUTE')
  AND NOT EXISTS (
    SELECT 1 FROM pg_proc AS routine
    CROSS JOIN LATERAL aclexplode(
      COALESCE(routine.proacl,acldefault('f',routine.proowner))
    ) AS privilege
    WHERE routine.oid IN (
      'public.sigs_beneficiary_create(uuid,text,text)'::regprocedure,
      'private.sigs_beneficiary_create(uuid,text,text)'::regprocedure,
      'private.sigs_assert_beneficiary_create_scope(uuid)'::regprocedure
    )
      AND privilege.grantee=0
      AND privilege.privilege_type='EXECUTE'
  ),
  'PUBLIC and API roles cannot execute the candidate RPCs'
);

SELECT * FROM finish();
ROLLBACK;
