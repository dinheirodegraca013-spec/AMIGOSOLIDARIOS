BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(23);

SELECT has_table('public', 'service_departments', 'service-department periods exist');
SELECT ok(EXISTS (
  SELECT 1 FROM pg_constraint
  WHERE conrelid = 'public.service_departments'::regclass
    AND conname = 'service_departments_service_scope_fkey'
    AND confrelid = 'public.services'::regclass
    AND conkey = ARRAY[(SELECT attnum FROM pg_attribute WHERE attrelid='public.service_departments'::regclass AND attname='service_id'),
                       (SELECT attnum FROM pg_attribute WHERE attrelid='public.service_departments'::regclass AND attname='unit_id')]::smallint[]
), 'the service FK proves the referenced service belongs to the same unit');
SELECT ok(EXISTS (
  SELECT 1 FROM pg_constraint
  WHERE conrelid = 'public.service_departments'::regclass
    AND conname = 'service_departments_department_scope_fkey'
    AND confrelid = 'public.departments'::regclass
), 'the department FK proves department and association share a unit');
SELECT ok((SELECT relrowsecurity AND relforcerowsecurity
  FROM pg_class WHERE oid='public.service_departments'::regclass), 'association table enables and forces RLS');
SELECT is((SELECT count(*)::integer FROM pg_policies
  WHERE schemaname='public' AND tablename='service_departments'), 0, 'no association RLS policy is added');
SELECT ok(
  NOT has_table_privilege('anon','public.service_departments','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated','public.service_departments','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role','public.service_departments','SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT EXISTS (
    SELECT 1 FROM pg_class c CROSS JOIN LATERAL aclexplode(COALESCE(c.relacl,acldefault('r',c.relowner))) a
    WHERE c.oid='public.service_departments'::regclass AND a.grantee=0
  ), 'PUBLIC and API roles including service_role have no association table privileges');
SELECT is((SELECT count(*)::integer FROM public.permissions
  WHERE code='config.services.departments.manage'), 1, 'only the candidate association capability is cataloged');
SELECT is((SELECT count(*)::integer FROM public.role_permissions
  WHERE permission_code='config.services.departments.manage'), 0, 'the candidate capability is not mapped to roles');
SELECT is((SELECT count(*)::integer FROM public.service_departments), 0, 'no association periods are seeded');
SELECT ok(EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='public'
  AND indexname='service_departments_one_active_tuple_unique'), 'duplicate active tuples are prevented');

INSERT INTO auth.users (id) VALUES ('faca1d00-0000-4000-8000-000000000061');
SELECT set_config('request.jwt.claim.sub','faca1d00-0000-4000-8000-000000000061',true);
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000061"}',true);
INSERT INTO public.units (organization_id,name)
  SELECT id,'M02 association unit' FROM public.organizations WHERE singleton_key;
INSERT INTO public.services (unit_id,name,status,created_by,updated_by)
  SELECT id,'M02 association service','active',
    'faca1d00-0000-4000-8000-000000000061','faca1d00-0000-4000-8000-000000000061'
  FROM public.units WHERE name='M02 association unit';
INSERT INTO public.departments (unit_id,name,created_by,updated_by)
  SELECT id,'M02 association department',
    'faca1d00-0000-4000-8000-000000000061','faca1d00-0000-4000-8000-000000000061'
  FROM public.units WHERE name='M02 association unit';
INSERT INTO public.service_departments (unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'00000000-0000-4000-8000-000000000001'
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M02 association unit';
SELECT is((SELECT version FROM public.service_departments),1,'new association period starts at version one');
SELECT ok((SELECT assigned_by='faca1d00-0000-4000-8000-000000000061'::uuid
  AND assigned_at=transaction_timestamp() AND ended_at IS NULL AND ended_by IS NULL
  FROM public.service_departments), 'assignment actor and time are set by the database');

SELECT throws_ok($$INSERT INTO public.service_departments(unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'faca1d00-0000-4000-8000-000000000061'
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M02 association unit'$$,
  '23505',NULL,'a duplicate active service-department tuple is rejected');
INSERT INTO public.units (organization_id,name)
  SELECT id,'M02 other unit' FROM public.organizations WHERE singleton_key;
INSERT INTO public.departments (unit_id,name,created_by,updated_by)
  SELECT id,'M02 other department','faca1d00-0000-4000-8000-000000000061',
    'faca1d00-0000-4000-8000-000000000061' FROM public.units WHERE name='M02 other unit';
INSERT INTO public.services (unit_id,name,status,created_by,updated_by)
  SELECT id,'M02 other service','active',
    'faca1d00-0000-4000-8000-000000000061','faca1d00-0000-4000-8000-000000000061'
  FROM public.units WHERE name='M02 other unit';
SELECT throws_ok($$INSERT INTO public.service_departments(unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'faca1d00-0000-4000-8000-000000000061'
  FROM public.units unit JOIN public.services service ON service.name='M02 association service'
  JOIN public.departments department ON department.name='M02 other department'
  WHERE unit.name='M02 association unit'$$,
  '23514',NULL,'cross-unit association is rejected by the same-unit write guard');

UPDATE public.service_departments SET ended_at='2000-01-01T00:00:00Z',
  ended_by='00000000-0000-4000-8000-000000000001',version=999;
SELECT ok((SELECT version=2 AND ended_by='faca1d00-0000-4000-8000-000000000061'::uuid
  AND ended_at > '2000-01-01T00:00:00Z'::timestamptz FROM public.service_departments),
  'ending a period increments version and overrides actor/time from the database');
SELECT throws_ok($$UPDATE public.service_departments SET ended_at=NULL,ended_by=NULL
  WHERE true$$, '42501',NULL,'an ended association cannot be reopened');
SELECT throws_ok($$UPDATE public.service_departments SET version=3 WHERE true$$,
  '42501',NULL,'an ended association is immutable');
SELECT throws_ok($$DELETE FROM public.service_departments$$,
  '42501',NULL,'association history cannot be physically deleted');
SELECT throws_ok($$TRUNCATE TABLE public.service_departments$$,
  '42501',NULL,'association history cannot be truncated');
SELECT set_config('request.jwt.claim.sub','',true);
SELECT set_config('request.jwt.claims','{}',true);
SELECT throws_ok($$INSERT INTO public.service_departments(unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'faca1d00-0000-4000-8000-000000000061'
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M02 association unit'$$,
  '42501',NULL,'association creation without an authenticated actor is rejected');
SELECT set_config('request.jwt.claim.sub','faca1d00-0000-4000-8000-000000000061',true);
SELECT set_config('request.jwt.claims','{"sub":"faca1d00-0000-4000-8000-000000000061"}',true);
UPDATE public.departments SET status='inactive' WHERE name='M02 association department';
SELECT throws_ok($$INSERT INTO public.service_departments(unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'faca1d00-0000-4000-8000-000000000061'
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M02 association unit'$$,
  '23514',NULL,'association with an inactive department is rejected');
UPDATE public.departments SET status='active' WHERE name='M02 association department';
UPDATE public.services SET status='inactive' WHERE name='M02 association service';
SELECT throws_ok($$INSERT INTO public.service_departments(unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'faca1d00-0000-4000-8000-000000000061'
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M02 association unit'$$,
  '23514',NULL,'association with an inactive service is rejected');
UPDATE public.units SET status='inactive' WHERE name='M02 other unit';
SELECT throws_ok($$INSERT INTO public.service_departments(unit_id,service_id,department_id,assigned_by)
  SELECT unit.id,service.id,department.id,'faca1d00-0000-4000-8000-000000000061'
  FROM public.units unit JOIN public.services service ON service.unit_id=unit.id
  JOIN public.departments department ON department.unit_id=unit.id
  WHERE unit.name='M02 other unit'$$,
  '23514',NULL,'association with an inactive unit is rejected');
SELECT * FROM finish();
ROLLBACK;
