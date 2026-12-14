BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(21);

SELECT ok(
  current_user = 'postgres',
  'default privilege probes run as the migration owner postgres'
);

SELECT ok(
  NOT has_schema_privilege('anon', 'public', 'CREATE'),
  'anon cannot create objects in the exposed public schema'
);

SELECT ok(
  NOT has_schema_privilege('authenticated', 'public', 'CREATE'),
  'authenticated cannot create objects in the exposed public schema'
);

SELECT ok(
  NOT has_schema_privilege('service_role', 'public', 'CREATE'),
  'service_role cannot create objects in the exposed public schema'
);

SELECT ok(
  has_schema_privilege('anon', 'public', 'USAGE')
  AND has_schema_privilege('authenticated', 'public', 'USAGE')
  AND has_schema_privilege('service_role', 'public', 'USAGE'),
  'Data API roles retain USAGE on public for Supabase services'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    JOIN pg_namespace AS namespace ON namespace.oid = relation.relnamespace
    WHERE namespace.nspname = 'public'
      AND relation.relkind IN ('r', 'p')
      AND relation.relpersistence <> 't'
      AND NOT relation.relrowsecurity
  ),
  'every permanent table in the exposed public schema has RLS enabled'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_proc AS routine
    JOIN pg_namespace AS namespace ON namespace.oid = routine.pronamespace
    WHERE namespace.nspname = 'public'
      -- The recovery RPCs are the only intentional authenticated exception;
      -- their exact grants are asserted in sigs_auth_recovery_grants.test.sql.
      AND routine.oid IS DISTINCT FROM to_regprocedure(
        'public.sigs_recovery_issue()'
      )
      AND routine.oid IS DISTINCT FROM to_regprocedure(
        'public.sigs_recovery_claim(uuid)'
      )
      AND routine.oid IS DISTINCT FROM to_regprocedure(
        'public.sigs_recovery_consume(uuid)'
      )
      AND (
        has_function_privilege('anon', routine.oid, 'EXECUTE')
        OR has_function_privilege('authenticated', routine.oid, 'EXECUTE')
        OR has_function_privilege('service_role', routine.oid, 'EXECUTE')
      )
  ),
  'no unapproved function in the public schema is executable by Data API roles'
);

CREATE TABLE public._sigs_default_table_probe_20261126 (
  id integer
);

CREATE VIEW public._sigs_default_view_probe_20261126 AS
SELECT id FROM public._sigs_default_table_probe_20261126;

CREATE SEQUENCE public._sigs_default_sequence_probe_20261126;

CREATE FUNCTION public._sigs_default_acl_probe_20261126()
RETURNS boolean
LANGUAGE sql
AS $$ SELECT true $$;

SELECT ok(
  NOT has_function_privilege(
    'anon',
    'public._sigs_default_acl_probe_20261126()',
    'EXECUTE'
  ),
  'new public functions are not executable by anon'
);

SELECT ok(
  NOT has_function_privilege(
    'authenticated',
    'public._sigs_default_acl_probe_20261126()',
    'EXECUTE'
  ),
  'new public functions are not executable by authenticated'
);

SELECT ok(
  NOT has_function_privilege(
    'service_role',
    'public._sigs_default_acl_probe_20261126()',
    'EXECUTE'
  ),
  'new public functions are not executable by service_role without an explicit grant'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_proc AS function
    CROSS JOIN LATERAL aclexplode(
      COALESCE(function.proacl, acldefault('f', function.proowner))
    ) AS privilege
    WHERE function.oid =
      'public._sigs_default_acl_probe_20261126()'::regprocedure
      AND privilege.grantee = 0
      AND privilege.privilege_type = 'EXECUTE'
  ),
  'new public functions are not executable by PUBLIC'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public._sigs_default_table_probe_20261126', 'SELECT')
  AND NOT has_table_privilege('anon', 'public._sigs_default_table_probe_20261126', 'INSERT')
  AND NOT has_table_privilege('anon', 'public._sigs_default_table_probe_20261126', 'UPDATE')
  AND NOT has_table_privilege('anon', 'public._sigs_default_table_probe_20261126', 'DELETE')
  AND NOT has_table_privilege('anon', 'public._sigs_default_table_probe_20261126', 'TRUNCATE')
  AND NOT has_table_privilege('anon', 'public._sigs_default_table_probe_20261126', 'REFERENCES')
  AND NOT has_table_privilege('anon', 'public._sigs_default_table_probe_20261126', 'TRIGGER')
  AND NOT has_table_privilege('anon', 'public._sigs_default_table_probe_20261126', 'MAINTAIN'),
  'new public tables grant no privileges to anon'
);

SELECT ok(
  NOT has_table_privilege('authenticated', 'public._sigs_default_table_probe_20261126', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_table_probe_20261126', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_table_probe_20261126', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_table_probe_20261126', 'DELETE')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_table_probe_20261126', 'TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_table_probe_20261126', 'REFERENCES')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_table_probe_20261126', 'TRIGGER')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_table_probe_20261126', 'MAINTAIN'),
  'new public tables grant no privileges to authenticated'
);

SELECT ok(
  NOT has_table_privilege('service_role', 'public._sigs_default_table_probe_20261126', 'SELECT')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_table_probe_20261126', 'INSERT')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_table_probe_20261126', 'UPDATE')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_table_probe_20261126', 'DELETE')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_table_probe_20261126', 'TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_table_probe_20261126', 'REFERENCES')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_table_probe_20261126', 'TRIGGER')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_table_probe_20261126', 'MAINTAIN'),
  'new public tables grant no privileges to service_role'
);

SELECT ok(
  NOT has_sequence_privilege('anon', 'public._sigs_default_sequence_probe_20261126', 'USAGE')
  AND NOT has_sequence_privilege('anon', 'public._sigs_default_sequence_probe_20261126', 'SELECT')
  AND NOT has_sequence_privilege('anon', 'public._sigs_default_sequence_probe_20261126', 'UPDATE'),
  'new public sequences grant no privileges to anon'
);

SELECT ok(
  NOT has_sequence_privilege('authenticated', 'public._sigs_default_sequence_probe_20261126', 'USAGE')
  AND NOT has_sequence_privilege('authenticated', 'public._sigs_default_sequence_probe_20261126', 'SELECT')
  AND NOT has_sequence_privilege('authenticated', 'public._sigs_default_sequence_probe_20261126', 'UPDATE'),
  'new public sequences grant no privileges to authenticated'
);

SELECT ok(
  NOT has_sequence_privilege('service_role', 'public._sigs_default_sequence_probe_20261126', 'USAGE')
  AND NOT has_sequence_privilege('service_role', 'public._sigs_default_sequence_probe_20261126', 'SELECT')
  AND NOT has_sequence_privilege('service_role', 'public._sigs_default_sequence_probe_20261126', 'UPDATE'),
  'new public sequences grant no privileges to service_role'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid = 'public._sigs_default_table_probe_20261126'::regclass
      AND privilege.grantee = 0
  ),
  'new public tables grant no privileges to PUBLIC'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public._sigs_default_view_probe_20261126', 'SELECT')
  AND NOT has_table_privilege('anon', 'public._sigs_default_view_probe_20261126', 'INSERT')
  AND NOT has_table_privilege('anon', 'public._sigs_default_view_probe_20261126', 'UPDATE')
  AND NOT has_table_privilege('anon', 'public._sigs_default_view_probe_20261126', 'DELETE')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_view_probe_20261126', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_view_probe_20261126', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_view_probe_20261126', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public._sigs_default_view_probe_20261126', 'DELETE')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_view_probe_20261126', 'SELECT')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_view_probe_20261126', 'INSERT')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_view_probe_20261126', 'UPDATE')
  AND NOT has_table_privilege('service_role', 'public._sigs_default_view_probe_20261126', 'DELETE'),
  'new public views grant no data access to API roles'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid = 'public._sigs_default_view_probe_20261126'::regclass
      AND privilege.grantee = 0
  ),
  'new public views grant no privileges to PUBLIC'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('S', relation.relowner))
    ) AS privilege
    WHERE relation.oid = 'public._sigs_default_sequence_probe_20261126'::regclass
      AND privilege.grantee = 0
  ),
  'new public sequences grant no privileges to PUBLIC'
);

SELECT * FROM finish();
ROLLBACK;
