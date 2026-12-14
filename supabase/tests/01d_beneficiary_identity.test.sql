BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(27);

CREATE TEMP TABLE beneficiary_whitespace_failures (
  field_name text NOT NULL,
  codepoint integer NOT NULL,
  boundary text NOT NULL
) ON COMMIT DROP;

SELECT ok(current_user = 'postgres', 'schema and fixture probes run as migration owner');
SELECT has_table('public', 'beneficiaries', 'the beneficiary identity table exists');
SELECT has_column('public', 'beneficiaries', 'id', 'beneficiaries have a stable identity');
SELECT is(
  (SELECT data_type FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'beneficiaries' AND column_name = 'id'),
  'uuid',
  'the institutional identity uses UUID'
);
SELECT has_column('public', 'beneficiaries', 'full_name', 'the minimum record has a full name');
SELECT has_column('public', 'beneficiaries', 'social_name', 'the minimum record supports an optional social name');
SELECT has_column('public', 'beneficiaries', 'origin_unit_id', 'the origin unit is explicit');
SELECT has_column('public', 'beneficiaries', 'created_by', 'the technical author is recorded');
SELECT has_column('public', 'beneficiaries', 'created_at', 'the creation instant is recorded');
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.beneficiaries'::regclass),
  'RLS is enabled on beneficiary identities'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.beneficiaries', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.beneficiaries', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.beneficiaries', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles cannot read or mutate beneficiary identities before homologation'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid = 'public.beneficiaries'::regclass
      AND privilege.grantee = 0
  ),
  'PUBLIC has no privileges on beneficiary identities'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'public' AND tablename = 'beneficiaries'),
  0,
  'no RLS policy exposes beneficiary identities before homologation'
);

INSERT INTO auth.users (id)
VALUES
  ('f5a5ed40-13e1-4b8e-833d-f5d0675f5c01'),
  ('f5a5ed40-13e1-4b8e-833d-f5d0675f5c02'); -- gitleaks:allow: deterministic synthetic UUIDs for pgTAP only

SELECT set_config(
  'request.jwt.claim.sub',
  'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only

INSERT INTO public.units (organization_id, name)
SELECT id, 'M03 unidade sintética' FROM public.organizations WHERE singleton_key;

INSERT INTO public.beneficiaries (full_name, social_name, origin_unit_id, created_by)
SELECT
  'Pessoa Sintética de Teste',
  NULL,
  unit.id,
  'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01' -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
FROM public.units AS unit
WHERE unit.name = 'M03 unidade sintética';

SELECT ok(
  (SELECT id IS NOT NULL
     AND created_at = transaction_timestamp()
   FROM public.beneficiaries
   WHERE full_name = 'Pessoa Sintética de Teste'),
  'UUID and creation instant default to server-generated values'
);
SELECT is(
  (SELECT social_name FROM public.beneficiaries
   WHERE full_name = 'Pessoa Sintética de Teste'),
  NULL::text,
  'social name may be absent'
);

INSERT INTO public.beneficiaries (full_name, social_name, origin_unit_id, created_by)
SELECT
  'Pessoa Sintética com Nome Social',
  'Nome Social Sintético',
  unit.id,
  'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01' -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
FROM public.units AS unit
WHERE unit.name = 'M03 unidade sintética';

SELECT is(
  (SELECT social_name FROM public.beneficiaries
   WHERE full_name = 'Pessoa Sintética com Nome Social'),
  'Nome Social Sintético',
  'a valid optional social name is preserved'
);
SELECT throws_ok(
  $$INSERT INTO public.beneficiaries (full_name, origin_unit_id, created_by)
    SELECT 'Pessoa sem unidade', NULL, 'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01'$$, -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
  '23502', NULL, 'origin unit is required'
);
SELECT throws_ok(
  $$INSERT INTO public.beneficiaries (full_name, origin_unit_id, created_by)
    SELECT 'Pessoa sem autor', unit.id, NULL
    FROM public.units AS unit WHERE unit.name = 'M03 unidade sintética'$$,
  '23502', NULL, 'creation author is required'
);
SELECT throws_ok(
  $$INSERT INTO public.beneficiaries (full_name, origin_unit_id, created_by)
    VALUES ('Pessoa com unidade ausente', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1',
      'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01')$$, -- gitleaks:allow: deterministic synthetic UUIDs for pgTAP only
  '23503', NULL, 'origin unit must reference an existing unit'
);
SELECT throws_ok(
  $$INSERT INTO public.beneficiaries (full_name, origin_unit_id, created_by)
    SELECT 'Pessoa com autor ausente', unit.id,
      'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2' -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    FROM public.units AS unit WHERE unit.name = 'M03 unidade sintética'$$,
  '23503', NULL, 'creation author must reference an Auth user'
);
SELECT throws_ok(
  $$INSERT INTO public.beneficiaries (full_name, origin_unit_id, created_by)
    SELECT '', unit.id, 'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01' -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    FROM public.units AS unit WHERE unit.name = 'M03 unidade sintética'$$,
  '23514', NULL, 'full name cannot be empty'
);
SELECT throws_ok(
  $$INSERT INTO public.beneficiaries (full_name, origin_unit_id, created_by)
    SELECT '   ', unit.id, 'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01' -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    FROM public.units AS unit WHERE unit.name = 'M03 unidade sintética'$$,
  '23514', NULL, 'full name cannot contain only spaces'
);
SELECT throws_ok(
  $$INSERT INTO public.beneficiaries (full_name, social_name, origin_unit_id, created_by)
    SELECT 'Pessoa Sintética', '', unit.id,
      'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01' -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    FROM public.units AS unit WHERE unit.name = 'M03 unidade sintética'$$,
  '23514', NULL, 'provided social name cannot be empty'
);
SELECT throws_ok(
  $$INSERT INTO public.beneficiaries (full_name, social_name, origin_unit_id, created_by)
    SELECT 'Pessoa Sintética', '   ', unit.id,
      'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01' -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
    FROM public.units AS unit WHERE unit.name = 'M03 unidade sintética'$$,
  '23514', NULL, 'provided social name cannot contain only spaces'
);
SELECT throws_ok(
  $$DELETE FROM public.units WHERE name = 'M03 unidade sintética'$$,
  '23503', NULL, 'a unit referenced by beneficiary history cannot be deleted'
);
SELECT throws_ok(
  $$DELETE FROM auth.users
    WHERE id = 'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01'$$, -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
  '23503', NULL, 'an Auth author referenced by beneficiary history cannot be deleted'
);

DO $whitespace_regression$
DECLARE
  codepoint integer;
  field_name text;
  boundary text;
  candidate text;
  whitespace_codepoints constant integer[] := ARRAY[
    9, 10, 11, 12, 13, 28, 29, 30, 31, 32, 133, 160, 5760,
    8192, 8193, 8194, 8195, 8196, 8197, 8198, 8199, 8200, 8201,
    8202, 8232, 8233, 8239, 8287, 12288
  ];
BEGIN
  FOREACH codepoint IN ARRAY whitespace_codepoints LOOP
    FOREACH boundary IN ARRAY ARRAY['only', 'leading', 'trailing'] LOOP
      FOREACH field_name IN ARRAY ARRAY['full_name', 'social_name'] LOOP
        candidate := CASE boundary
          WHEN 'only' THEN chr(codepoint)
          WHEN 'leading' THEN chr(codepoint) || 'Pessoa Sintética'
          ELSE 'Pessoa Sintética' || chr(codepoint)
        END;

        BEGIN
          IF field_name = 'full_name' THEN
            INSERT INTO public.beneficiaries (full_name, origin_unit_id, created_by)
            SELECT candidate, unit.id,
              'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01' -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
            FROM public.units AS unit WHERE unit.name = 'M03 unidade sintética';
          ELSE
            INSERT INTO public.beneficiaries (full_name, social_name, origin_unit_id, created_by)
            SELECT 'Pessoa Sintética', candidate, unit.id,
              'f5a5ed40-13e1-4b8e-833d-f5d0675f5c01' -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
            FROM public.units AS unit WHERE unit.name = 'M03 unidade sintética';
          END IF;
        EXCEPTION WHEN check_violation THEN
          CONTINUE;
        END;

        INSERT INTO beneficiary_whitespace_failures (field_name, codepoint, boundary)
        VALUES (field_name, codepoint, boundary);
      END LOOP;
    END LOOP;
  END LOOP;
END;
$whitespace_regression$;

SELECT is(
  (SELECT count(*)::integer FROM beneficiary_whitespace_failures),
  0,
  'all 29 POSIX whitespace code points are rejected as blank or at either edge of both name fields'
);

ROLLBACK;
