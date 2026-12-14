BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(32);

SELECT has_table('public', 'beneficiaries', 'F01-F08 share the central beneficiary table');
SELECT has_column('public', 'beneficiaries', 'id', 'the central identity has a stable UUID');
SELECT has_column('public', 'beneficiaries', 'birth_date', 'the shared identity has a candidate birth date');
SELECT has_column('public', 'beneficiaries', 'rg', 'the shared identity has a candidate RG');
SELECT has_column('public', 'beneficiaries', 'cpf', 'the shared identity has a candidate CPF');
SELECT has_column('public', 'beneficiaries', 'sus_card_number', 'the shared identity has a candidate SUS card number');
SELECT has_column('public', 'beneficiaries', 'address', 'the shared identity has a candidate address');
SELECT has_column('public', 'beneficiaries', 'neighborhood', 'the shared identity has a candidate neighborhood');
SELECT has_column('public', 'beneficiaries', 'postal_code', 'the shared identity has a candidate postal code');
SELECT has_column('public', 'beneficiaries', 'phone', 'the shared identity has a candidate phone number');
SELECT is(
  (SELECT data_type FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'beneficiaries' AND column_name = 'birth_date'),
  'date',
  'birth date is represented as a date'
);
SELECT is(
  (SELECT count(*)::integer FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'beneficiaries'
     AND column_name IN ('birth_date','rg','cpf','sus_card_number','address','neighborhood','postal_code','phone')
     AND is_nullable = 'YES'),
  8,
  'the candidate shared fields are optional until flow-specific approval'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.beneficiaries'::regclass),
  'row-level security remains enabled'
);
SELECT is(
  (SELECT count(*)::integer FROM pg_policies
   WHERE schemaname = 'public' AND tablename = 'beneficiaries'),
  0,
  'no beneficiary access policy is created'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.beneficiaries', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.beneficiaries', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
  AND NOT has_table_privilege('service_role', 'public.beneficiaries', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'),
  'API roles retain no table privileges'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_proc AS routine
    CROSS JOIN LATERAL aclexplode(
      COALESCE(routine.proacl, acldefault('f', routine.proowner))
    ) AS privilege
    WHERE routine.oid = 'private.is_valid_cpf_candidate(text)'::regprocedure
      AND privilege.grantee = 0
      AND privilege.privilege_type = 'EXECUTE'
  )
  AND NOT has_function_privilege('anon', 'private.is_valid_cpf_candidate(text)', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'private.is_valid_cpf_candidate(text)', 'EXECUTE')
  AND NOT has_function_privilege('service_role', 'private.is_valid_cpf_candidate(text)', 'EXECUTE'),
  'the CPF validator grants no direct execution to API roles or PUBLIC'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid = 'public.beneficiaries'::regclass
      AND privilege.grantee = 0
  ),
  'PUBLIC retains no beneficiary-table privileges'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'beneficiaries'
      AND column_name IN ('indication','referral','referral_source_id')
  ),
  'indication stays on the request and is not added to the beneficiary profile'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_class
    WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r','p')
      AND relname ~* '^(f0[1-8]_.*beneficiar|beneficiar.*_f0[1-8])'
  ),
  'no per-form beneficiary table is introduced'
);

INSERT INTO auth.users (id)
VALUES ('f8a4b1d2-0c33-4e66-9f01-000000000001'); -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
SELECT set_config('request.jwt.claim.sub', 'f8a4b1d2-0c33-4e66-9f01-000000000001', true); -- gitleaks:allow: deterministic synthetic UUID for pgTAP only

INSERT INTO public.units (organization_id, name)
SELECT id, 'F01-F08 unidade sintética' FROM public.organizations WHERE singleton_key;

INSERT INTO public.beneficiaries (
  full_name, origin_unit_id, created_by, birth_date, rg, cpf,
  sus_card_number, address, neighborhood, postal_code, phone
)
SELECT
  'Identidade sintética compartilhada',
  unit.id,
  'f8a4b1d2-0c33-4e66-9f01-000000000001', -- gitleaks:allow: deterministic synthetic UUID for pgTAP only
  '2000-01-02'::date,
  'RG-SINTETICO-001',
  '52998224725',
  'CNS-SINTETICO-001',
  'Endereço sintético 001',
  'Bairro sintético 001',
  'CEP-SINTETICO-001',
  '5511999999999'
FROM public.units AS unit
WHERE unit.name = 'F01-F08 unidade sintética'
RETURNING id \gset beneficiary_

SELECT is(
  (SELECT count(*)::integer FROM public.beneficiaries
   WHERE id = :'beneficiary_id'::uuid AND birth_date = '2000-01-02'::date
     AND rg = 'RG-SINTETICO-001' AND cpf = '52998224725'
     AND sus_card_number = 'CNS-SINTETICO-001'
     AND address = 'Endereço sintético 001'
     AND neighborhood = 'Bairro sintético 001'
     AND postal_code = 'CEP-SINTETICO-001'
     AND phone = '5511999999999'),
  1,
  'synthetic shared fields persist on one central identity'
);
SELECT is(
  (SELECT count(*)::integer FROM public.beneficiaries
   WHERE id = :'beneficiary_id'::uuid),
  1,
  'all F01-F08 submissions can reference the same unique identity ID'
);

SELECT throws_ok(
  format('UPDATE public.beneficiaries SET rg = %L WHERE id = %L', '   ', :'beneficiary_id'),
  '23514', NULL, 'blank RG is rejected'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET cpf = %L WHERE id = %L', '529.982.247-25', :'beneficiary_id'),
  '23514', NULL, 'formatted CPF is rejected so approved write paths store canonical digits'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET cpf = %L WHERE id = %L', '11111111111', :'beneficiary_id'),
  '23514', NULL, 'repeated-digit CPF is rejected'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET cpf = %L WHERE id = %L', '52998224724', :'beneficiary_id'),
  '23514', NULL, 'CPF with an invalid check digit is rejected'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET cpf = %L WHERE id = %L', '12345678901', :'beneficiary_id'),
  '23514', NULL, 'well-formed CPF digits with invalid checksum are rejected'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET sus_card_number = %L WHERE id = %L', '   ', :'beneficiary_id'),
  '23514', NULL, 'blank SUS card number is rejected'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET address = %L WHERE id = %L', '   ', :'beneficiary_id'),
  '23514', NULL, 'blank address is rejected'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET neighborhood = %L WHERE id = %L', '   ', :'beneficiary_id'),
  '23514', NULL, 'blank neighborhood is rejected'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET postal_code = %L WHERE id = %L', '   ', :'beneficiary_id'),
  '23514', NULL, 'blank postal code is rejected'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET phone = %L WHERE id = %L', '(11) 99999-9999', :'beneficiary_id'),
  '23514', NULL, 'formatted phone is rejected so approved write paths store canonical digits'
);
SELECT throws_ok(
  format('UPDATE public.beneficiaries SET phone = %L WHERE id = %L', '1234567', :'beneficiary_id'),
  '23514', NULL, 'phone shorter than eight digits is rejected'
);

SELECT * FROM finish();
ROLLBACK;
