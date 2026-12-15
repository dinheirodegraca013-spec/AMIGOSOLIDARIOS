BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(86);

CREATE TEMP TABLE whitespace_constraint_failures (
  field_name text NOT NULL,
  codepoint integer NOT NULL,
  boundary text NOT NULL
) ON COMMIT DROP;

SELECT ok(current_user = 'postgres', 'schema probes run as migration owner');

SELECT has_table('public', 'organizations', 'the organization root table exists');
SELECT is(
  (SELECT count(*)::integer FROM public.organizations),
  1,
  'exactly one institution root is seeded'
);
SELECT is(
  (SELECT name FROM public.organizations LIMIT 1),
  'Amigos Solidários',
  'the seeded root represents Amigos Solidários'
);
SELECT is(
  (SELECT singleton_key FROM public.organizations LIMIT 1),
  true,
  'the root uses the singleton key'
);
SELECT throws_ok(
  $$INSERT INTO public.organizations (name) VALUES ('Outra instituição')$$,
  '23505',
  NULL,
  'a second institution root is rejected'
);
SELECT throws_ok(
  $$DELETE FROM public.organizations$$,
  '23514',
  NULL,
  'the only institution root cannot be deleted'
);
SELECT throws_ok(
  $$TRUNCATE TABLE public.organizations, public.units, public.user_unit_assignments, public.user_department_assignments, public.role_permissions, public.user_roles, public.queue_passage_events, public.queue_passages, public.queue_cases, public.service_departments, public.beneficiaries, public.services, public.service_versions, public.department_versions, public.departments, public.contact_channels, public.contact_channel_versions, public.config_categories, public.config_category_versions$$,
  '0A000',
  NULL,
  'foreign-key dependencies reject root truncation before its trigger runs'
);
SELECT is(
  (SELECT count(*)::integer FROM public.organizations),
  1,
  'the failed root truncation leaves the institution row intact'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.organizations'::regclass
      AND tgname = 'organizations_prevent_root_truncate'
      AND NOT tgisinternal
  ),
  'the organization root has its before-truncate protection trigger'
);
CREATE TEMP TABLE organization_truncate_guard_probe (id integer);
CREATE TRIGGER organization_truncate_guard_probe_before_truncate
  BEFORE TRUNCATE ON organization_truncate_guard_probe
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.prevent_organization_root_truncation();
SELECT throws_ok(
  $$TRUNCATE TABLE organization_truncate_guard_probe$$,
  '23514',
  NULL,
  'the root-protection trigger function rejects truncation when foreign keys do not preempt it'
);
INSERT INTO public.organizations (name)
VALUES ('Amigos Solidários')
ON CONFLICT (singleton_key) DO NOTHING;

SELECT has_table('public', 'units', 'the unit table exists');
SELECT has_table(
  'public',
  'user_unit_assignments',
  'the explicit user-to-unit assignment table exists'
);
SELECT has_column('public', 'user_unit_assignments', 'assignment_id', 'each assignment period has its own stable ID');
SELECT has_column('public', 'user_unit_assignments', 'assigned_by', 'each new assignment records its author');
SELECT has_column('public', 'user_unit_assignments', 'ended_at', 'an assignment period records when it ends');
SELECT has_column('public', 'user_unit_assignments', 'ended_by', 'an ended assignment records who ended it');
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename = 'user_unit_assignments'
      AND indexname = 'user_unit_assignments_one_active_pair_unique'
  ),
  'a user may have only one active period per unit'
);
SELECT ok(
  (SELECT count(*) = 4
   FROM pg_indexes
   WHERE schemaname = 'public'
     AND tablename = 'user_unit_assignments'
     AND indexname IN (
       'user_unit_assignments_auth_user_id_idx',
       'user_unit_assignments_unit_id_idx',
       'user_unit_assignments_assigned_by_idx',
       'user_unit_assignments_ended_by_idx'
     )),
  'foreign-key lookup columns retain indexes, including historical ending authors'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename = 'user_unit_assignments'
      AND indexname = 'user_unit_assignments_unit_id_idx'
  ),
  'unit-side assignment lookups and foreign-key checks are indexed'
);
SELECT ok(
  (SELECT is_nullable = 'NO'
   FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'units' AND column_name = 'name'),
  'unit name is required'
);
SELECT ok(
  (SELECT is_nullable = 'YES'
   FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'units' AND column_name = 'code'),
  'unit code is optional'
);

SELECT ok(
  (SELECT c.relrowsecurity FROM pg_class AS c WHERE c.oid = 'public.organizations'::regclass),
  'organization root has RLS enabled'
);
SELECT ok(
  (SELECT c.relrowsecurity FROM pg_class AS c WHERE c.oid = 'public.units'::regclass),
  'units have RLS enabled'
);
SELECT ok(
  (SELECT c.relrowsecurity FROM pg_class AS c WHERE c.oid = 'public.user_unit_assignments'::regclass),
  'unit assignments have RLS enabled'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.organizations', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.organizations', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.organizations', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles cannot access or mutate the institution root'
);
SELECT ok(
  NOT has_function_privilege('anon', 'public.prevent_organization_root_truncation()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.prevent_organization_root_truncation()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'public.prevent_organization_root_truncation()', 'EXECUTE'),
  'API roles cannot invoke the root-truncation guard directly'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.units', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.units', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.units', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles cannot access or mutate units before policy approval'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.user_unit_assignments', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.user_unit_assignments', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.user_unit_assignments', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles cannot access or mutate assignments before policy approval'
);
SELECT ok(
  (SELECT count(*) = 3 AND bool_and(namespace.nspname = 'private' AND procedure.prosecdef)
   FROM pg_proc AS procedure
   JOIN pg_namespace AS namespace ON namespace.oid = procedure.pronamespace
   WHERE procedure.proname IN (
     'prepare_unit_assignment_insert',
     'enforce_unit_assignment_period_update',
     'end_unit_assignments_on_inactivation'
   ))
  AND NOT EXISTS (
    SELECT 1
    FROM pg_proc AS procedure
    CROSS JOIN LATERAL aclexplode(
      COALESCE(procedure.proacl, acldefault('f', procedure.proowner))
    ) AS privilege
    WHERE procedure.proname IN (
      'prepare_unit_assignment_insert',
      'enforce_unit_assignment_period_update',
      'end_unit_assignments_on_inactivation'
    )
      AND privilege.grantee = 0
  )
  AND NOT has_function_privilege('anon', 'private.prepare_unit_assignment_insert()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'private.prepare_unit_assignment_insert()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'private.prepare_unit_assignment_insert()', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'private.enforce_unit_assignment_period_update()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'private.enforce_unit_assignment_period_update()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'private.enforce_unit_assignment_period_update()', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'private.end_unit_assignments_on_inactivation()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'private.end_unit_assignments_on_inactivation()', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'private.end_unit_assignments_on_inactivation()', 'EXECUTE'),
  'trigger helpers stay private and cannot be called by API roles or PUBLIC'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS c
    CROSS JOIN LATERAL aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) AS acl
    WHERE c.oid IN (
      'public.organizations'::regclass,
      'public.units'::regclass,
      'public.user_unit_assignments'::regclass
    )
      AND acl.grantee = 0
  ),
  'PUBLIC has no table privileges'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies WHERE schemaname = 'public' AND tablename IN ('organizations', 'units', 'user_unit_assignments')),
  0,
  'no access policies are enabled before the matrix is approved'
);

INSERT INTO auth.users (id)
VALUES
  ('f7a0f3b3-1c24-4e42-8b15-00b181a00b01'),
  ('f7a0f3b3-1c24-4e42-8b15-00b181a00b02'); -- gitleaks:allow: deterministic synthetic UUIDs for pgTAP only

DO $set_assignment_actor$
BEGIN
  PERFORM set_config(
    'request.jwt.claim.sub',
    'f7a0f3b3-1c24-4e42-8b15-00b181a00b02', -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    true
  );
END;
$set_assignment_actor$;

INSERT INTO public.units (organization_id, name, code)
SELECT id, 'Unidade de teste A', 'U001' FROM public.organizations;
INSERT INTO public.units (organization_id, name)
SELECT id, 'Unidade de teste B' FROM public.organizations;

DO $clear_assignment_actor$
BEGIN
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$clear_assignment_actor$;
SELECT throws_ok(
  $$INSERT INTO public.user_unit_assignments (auth_user_id, unit_id)
    SELECT 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01', id
    FROM public.units WHERE name = 'Unidade de teste A'$$,
  '42501',
  NULL,
  'an assignment requires an authenticated author'
);
DO $restore_assignment_actor$
BEGIN
  PERFORM set_config(
    'request.jwt.claim.sub',
    'f7a0f3b3-1c24-4e42-8b15-00b181a00b02', -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    true
  );
  PERFORM set_config(
    'request.jwt.claims',
    '{"sub":"f7a0f3b3-1c24-4e42-8b15-00b181a00b02"}', -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    true
  );
END;
$restore_assignment_actor$;

SELECT is(
  (SELECT status FROM public.units WHERE name = 'Unidade de teste A'),
  'active',
  'new units default to active'
);
SELECT is(
  (SELECT count(*)::integer FROM public.units WHERE code IS NULL),
  1,
  'a unit may omit its code'
);

INSERT INTO public.user_unit_assignments (
  auth_user_id,
  unit_id,
  assignment_id,
  assigned_at,
  assigned_by
)
SELECT
  'f7a0f3b3-1c24-4e42-8b15-00b181a00b01',
  id,
  '00000000-0000-4000-8000-000000000001'::uuid, -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
  '2000-01-01 00:00:00+00'::timestamptz,
  'f7a0f3b3-1c24-4e42-8b15-00b181a00b01'::uuid -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
FROM public.units
WHERE name IN ('Unidade de teste A', 'Unidade de teste B');

SELECT is(
  (SELECT count(*)::integer FROM public.user_unit_assignments WHERE auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01'), -- gitleaks:allow: deterministic synthetic UUID for pgTAP
  2,
  'one Auth user may have independent assignments in multiple units'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments
   WHERE assigned_by = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b02'::uuid), -- gitleaks:allow: deterministic synthetic UUID for pgTAP
  2,
  'new assignments record the authenticated actor'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments
   WHERE assignment_id <> '00000000-0000-4000-8000-000000000001'::uuid),
  2,
  'a supplied assignment ID is replaced for every new period'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments
   WHERE assigned_at > '2000-01-01 00:00:00+00'::timestamptz),
  2,
  'a supplied assignment timestamp is replaced for every new period'
);
SELECT throws_ok(
  $$INSERT INTO public.user_unit_assignments (auth_user_id, unit_id)
    SELECT 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01', id FROM public.units WHERE name = 'Unidade de teste A'$$,
  '23505',
  NULL,
  'the same user-unit assignment cannot be duplicated'
);
SELECT throws_ok(
  $$UPDATE public.user_unit_assignments
    SET unit_id = (SELECT id FROM public.units WHERE name = 'Unidade de teste B')
    WHERE auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01' -- gitleaks:allow: deterministic UUID fixture in pgTAP test
      AND unit_id = (SELECT id FROM public.units WHERE name = 'Unidade de teste A')$$,
  '23514',
  NULL,
  'an assignment cannot be moved to another unit; create a separate period instead'
);
SELECT throws_ok(
  $$INSERT INTO public.user_unit_assignments (auth_user_id, unit_id)
    SELECT 'f7a0f3b3-1c24-4e42-8b15-00b181a00b03', id FROM public.units WHERE name = 'Unidade de teste A'$$,
  '23503',
  NULL,
  'an assignment requires an existing Auth identity'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name, code)
    SELECT id, 'Unidade duplicada', 'u001' FROM public.organizations$$,
  '23505',
  NULL,
  'unit codes are unique without regard to letter case'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name, code)
    SELECT id, 'Unidade com código vazio', '   ' FROM public.organizations$$,
  '23514',
  NULL,
  'unit code cannot be blank'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name, status)
    SELECT id, 'Unidade com estado inválido', 'paused' FROM public.organizations$$,
  '23514',
  NULL,
  'only active and inactive unit states are accepted'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name)
    SELECT id, '   ' FROM public.organizations$$,
  '23514',
  NULL,
  'unit name cannot be blank'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name) VALUES (NULL, 'Unidade sem raiz')$$,
  '23502',
  NULL,
  'a unit must reference the institution root'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name)
    VALUES ('f7a0f3b3-1c24-4e42-8b15-00b181a00b02', 'Unidade órfã')$$,
  '23503',
  NULL,
  'a unit cannot reference a missing institution root'
);

DO $clear_inactivation_actor$
BEGIN
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$clear_inactivation_actor$;
SELECT throws_ok(
  $$UPDATE public.units SET status = 'inactive' WHERE name = 'Unidade de teste A'$$,
  '42501',
  NULL,
  'inactivating a unit with active assignments requires an authenticated actor'
);
SELECT is(
  (SELECT status FROM public.units WHERE name = 'Unidade de teste A'),
  'active',
  'failed inactivation leaves the unit active'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A' AND assignment.ended_at IS NULL),
  1,
  'failed inactivation preserves the active assignment'
);
DO $restore_inactivation_actor$
BEGIN
  PERFORM set_config(
    'request.jwt.claim.sub',
    'f7a0f3b3-1c24-4e42-8b15-00b181a00b02', -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    true
  );
  PERFORM set_config(
    'request.jwt.claims',
    '{"sub":"f7a0f3b3-1c24-4e42-8b15-00b181a00b02"}', -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    true
  );
END;
$restore_inactivation_actor$;
UPDATE public.units SET status = 'inactive' WHERE name = 'Unidade de teste A';
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A'),
  1,
  'inactivating a unit preserves its assignment history'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A' AND assignment.ended_at IS NOT NULL),
  1,
  'inactivating a unit ends its active assignment period'
);
SELECT is(
  (SELECT ended_by
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A'),
  'f7a0f3b3-1c24-4e42-8b15-00b181a00b02'::uuid, -- gitleaks:allow: deterministic synthetic UUID for pgTAP
  'unit inactivation records the authenticated actor'
);
SELECT throws_ok(
  $$DELETE FROM public.units WHERE name = 'Unidade de teste A'$$,
  '23503',
  NULL,
  'a unit with assignment history cannot be deleted'
);
SELECT throws_ok(
  $$DELETE FROM public.organizations WHERE name = 'Amigos Solidários'$$,
  '23514',
  NULL,
  'the institution root cannot be deleted after units are added either'
);
SELECT throws_ok(
  $$INSERT INTO public.user_unit_assignments (auth_user_id, unit_id)
    SELECT 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01', id FROM public.units WHERE name = 'Unidade de teste A'$$,
  '23514',
  NULL,
  'an inactive unit rejects a new assignment'
);
UPDATE public.user_unit_assignments
SET ended_at = clock_timestamp(),
    ended_by = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b02'::uuid -- gitleaks:allow: deterministic synthetic UUID for pgTAP
WHERE unit_id = (SELECT id FROM public.units WHERE name = 'Unidade de teste A')
  AND ended_at IS NULL;
SELECT throws_ok(
  $$UPDATE public.user_unit_assignments
    SET ended_at = NULL, ended_by = NULL
    WHERE auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01' -- gitleaks:allow: deterministic UUID fixture in pgTAP test
      AND unit_id = (SELECT id FROM public.units WHERE name = 'Unidade de teste A')
      AND ended_at IS NOT NULL$$,
  '23514',
  NULL,
  'an ended assignment period cannot be reopened'
);
SELECT throws_ok(
  $$UPDATE public.user_unit_assignments
    SET ended_at = ended_at + interval '1 second'
    WHERE auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01' -- gitleaks:allow: deterministic UUID fixture in pgTAP test
      AND unit_id = (SELECT id FROM public.units WHERE name = 'Unidade de teste A')
      AND ended_at IS NOT NULL$$,
  '23514',
  NULL,
  'an ended assignment period cannot change its end time'
);
SELECT throws_ok(
  $$UPDATE public.user_unit_assignments
    SET ended_by = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01'::uuid
    WHERE auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01' -- gitleaks:allow: deterministic UUID fixture in pgTAP test
      AND unit_id = (SELECT id FROM public.units WHERE name = 'Unidade de teste A')
      AND ended_at IS NOT NULL$$,
  '23514',
  NULL,
  'an ended assignment period cannot change its ending actor'
);
UPDATE public.units SET status = 'active' WHERE name = 'Unidade de teste A';
SELECT lives_ok(
  $$INSERT INTO public.user_unit_assignments (auth_user_id, unit_id, assigned_by)
    SELECT 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01', id, 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01' -- gitleaks:allow: deterministic synthetic UUID fixtures
    FROM public.units WHERE name = 'Unidade de teste A'$$,
  'reactivating a unit permits a new assignment period'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A'
     AND assignment.auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01'),
  2,
  'reactivation preserves the ended period and creates a separate assignment period'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A'
     AND assignment.auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01' -- gitleaks:allow: deterministic synthetic UUID fixtures
     AND assignment.ended_at IS NOT NULL),
  1,
  'reactivation does not reopen the original assignment period'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A'
     AND assignment.auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01' -- gitleaks:allow: deterministic synthetic UUID fixtures
     AND assignment.ended_at IS NULL),
  1,
  'reactivation leaves exactly one new active assignment period'
);
DO $clear_assignment_end_actor$
BEGIN
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$clear_assignment_end_actor$;
SELECT throws_ok(
  $$UPDATE public.user_unit_assignments
    SET ended_at = clock_timestamp(),
        ended_by = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b02'::uuid
    WHERE auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01' -- gitleaks:allow: deterministic UUID fixture in pgTAP test
      AND unit_id = (SELECT id FROM public.units WHERE name = 'Unidade de teste A')
      AND ended_at IS NULL$$,
  '42501',
  NULL,
  'ending an assignment period requires an authenticated actor'
);
SELECT is(
  (SELECT count(*)::integer
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A' AND assignment.ended_at IS NULL),
  1,
  'a rejected unauthenticated end leaves the assignment active'
);
DO $restore_assignment_end_actor$
BEGIN
  PERFORM set_config(
    'request.jwt.claim.sub',
    'f7a0f3b3-1c24-4e42-8b15-00b181a00b02', -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    true
  );
  PERFORM set_config(
    'request.jwt.claims',
    '{"sub":"f7a0f3b3-1c24-4e42-8b15-00b181a00b02"}', -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    true
  );
END;
$restore_assignment_end_actor$;
SELECT ok(
  (SELECT count(*) = 2 AND count(*) FILTER (WHERE ended_at IS NULL) = 1
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A'),
  'reactivation leaves the old period ended and stores exactly one new active period'
);
SELECT is(
  (SELECT assigned_by
   FROM public.user_unit_assignments AS assignment
   JOIN public.units AS unit ON unit.id = assignment.unit_id
   WHERE unit.name = 'Unidade de teste A' AND assignment.ended_at IS NULL),
  'f7a0f3b3-1c24-4e42-8b15-00b181a00b02'::uuid, -- gitleaks:allow: deterministic synthetic UUID for pgTAP
  'a supplied UUID cannot forge assignment authorship'
);
SELECT throws_ok(
  $$UPDATE public.user_unit_assignments
    SET assigned_by = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01'::uuid
    WHERE auth_user_id = 'f7a0f3b3-1c24-4e42-8b15-00b181a00b01' -- gitleaks:allow: deterministic UUID fixture in pgTAP test
      AND unit_id = (SELECT id FROM public.units WHERE name = 'Unidade de teste A')
      AND ended_at IS NULL$$,
  '23514',
  NULL,
  'assignment authorship cannot be rewritten'
);

SELECT throws_ok(
  $$UPDATE public.organizations SET name = chr(9) WHERE singleton_key$$,
  '23514',
  NULL,
  'the institution name cannot contain only a tab'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name)
    SELECT id, chr(9) FROM public.organizations$$,
  '23514',
  NULL,
  'the unit name cannot contain only a tab'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name)
    SELECT id, chr(10) FROM public.organizations$$,
  '23514',
  NULL,
  'the unit name cannot contain only a newline'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name, code)
    SELECT id, 'Unidade com código tab', chr(9) FROM public.organizations$$,
  '23514',
  NULL,
  'the unit code cannot contain only a tab'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name, code)
    SELECT id, 'Unidade com código quebra de linha', chr(10) FROM public.organizations$$,
  '23514',
  NULL,
  'the unit code cannot contain only a newline'
);
SELECT throws_ok(
  $$UPDATE public.organizations SET name = chr(160) WHERE singleton_key$$,
  '23514',
  NULL,
  'the institution name cannot contain only a nonbreaking space'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name)
    SELECT id, chr(160) FROM public.organizations$$,
  '23514',
  NULL,
  'the unit name cannot contain only a nonbreaking space'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name)
    SELECT id, chr(8195) FROM public.organizations$$,
  '23514',
  NULL,
  'the unit name cannot contain only an em space'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name, code)
    SELECT id, 'Unidade com código NBSP', chr(160) FROM public.organizations$$,
  '23514',
  NULL,
  'the unit code cannot contain only a nonbreaking space'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name, code)
    SELECT id, 'Unidade com código em space', chr(8195) FROM public.organizations$$,
  '23514',
  NULL,
  'the unit code cannot contain only an em space'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name)
    SELECT id, chr(9) || 'Unidade com tab inicial' FROM public.organizations$$,
  '23514',
  NULL,
  'unit names cannot start with a tab'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name)
    SELECT id, 'Unidade com tab final' || chr(9) FROM public.organizations$$,
  '23514',
  NULL,
  'unit names cannot end with a tab'
);
SELECT throws_ok(
  $$INSERT INTO public.units (organization_id, name, code)
    SELECT id, 'Unidade com NBSP no código', 'U01' || chr(160)
    FROM public.organizations$$,
  '23514',
  NULL,
  'unit codes cannot end with a nonbreaking space'
);
SELECT throws_ok(
  $$UPDATE public.organizations
    SET name = 'Amigos Solidários' || chr(8195)
    WHERE singleton_key$$,
  '23514',
  NULL,
  'institution names cannot end with a Unicode em space'
);

DO $whitespace_regression$
DECLARE
  codepoint integer;
  field_name text;
  boundary text;
  candidate text;
  rejected boolean;
  whitespace_codepoints constant integer[] := ARRAY[
    9, 10, 11, 12, 13, 28, 29, 30, 31, 32, 133, 160, 5760,
    8192, 8193, 8194, 8195, 8196, 8197, 8198, 8199, 8200, 8201,
    8202, 8232, 8233, 8239, 8287, 12288
  ];
BEGIN
  FOREACH codepoint IN ARRAY whitespace_codepoints LOOP
    FOREACH boundary IN ARRAY ARRAY['only', 'leading', 'trailing'] LOOP
      FOREACH field_name IN ARRAY ARRAY[
        'institution name', 'unit name', 'unit code'
      ] LOOP
        candidate := CASE boundary
          WHEN 'only' THEN chr(codepoint)
          WHEN 'leading' THEN chr(codepoint) || 'Valid value'
          ELSE 'Valid value' || chr(codepoint)
        END;
        rejected := false;

        BEGIN
          CASE field_name
            WHEN 'institution name' THEN
              UPDATE public.organizations
              SET name = candidate
              WHERE singleton_key;
            WHEN 'unit name' THEN
              INSERT INTO public.units (organization_id, name)
              SELECT id, candidate FROM public.organizations;
            ELSE
              INSERT INTO public.units (organization_id, name, code)
              SELECT id, 'Whitespace regression unit', candidate
              FROM public.organizations;
          END CASE;
        EXCEPTION WHEN check_violation THEN
          rejected := true;
        END;

        IF NOT rejected THEN
          INSERT INTO whitespace_constraint_failures
            (field_name, codepoint, boundary)
          VALUES (field_name, codepoint, boundary);
        END IF;
      END LOOP;
    END LOOP;
  END LOOP;
END;
$whitespace_regression$;

SELECT is(
  COALESCE(
    (SELECT array_agg(
       field_name || ' U+' || lpad(to_hex(codepoint), 4, '0')
       ORDER BY field_name, codepoint
     )
     FROM whitespace_constraint_failures
     WHERE boundary = 'only'),
    ARRAY[]::text[]
  ),
  ARRAY[]::text[],
  'all 29 POSIX whitespace codepoints are rejected as blank in every constrained field'
);
SELECT is(
  COALESCE(
    (SELECT array_agg(
       field_name || ' U+' || lpad(to_hex(codepoint), 4, '0')
       ORDER BY field_name, codepoint
     )
     FROM whitespace_constraint_failures
     WHERE boundary = 'leading'),
    ARRAY[]::text[]
  ),
  ARRAY[]::text[],
  'all 29 POSIX whitespace codepoints are rejected at the start of every constrained field'
);
SELECT is(
  COALESCE(
    (SELECT array_agg(
       field_name || ' U+' || lpad(to_hex(codepoint), 4, '0')
       ORDER BY field_name, codepoint
     )
     FROM whitespace_constraint_failures
     WHERE boundary = 'trailing'),
    ARRAY[]::text[]
  ),
  ARRAY[]::text[],
  'all 29 POSIX whitespace codepoints are rejected at the end of every constrained field'
);

SELECT * FROM finish();
ROLLBACK;
