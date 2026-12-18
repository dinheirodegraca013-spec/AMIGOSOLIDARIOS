BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(27);

SELECT has_column(
  'public', 'beneficiaries', 'profile_version',
  'the central beneficiary record has a profile concurrency token'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.beneficiaries'::regclass
      AND tgname = 'beneficiaries_profile_version_before_update'
      AND NOT tgisinternal
      AND (tgtype & 16) = 16
      AND (tgtype & 2) = 2
  ),
  'allowlisted profile changes use a BEFORE UPDATE version trigger'
);

SELECT has_column(
  'private', 'sigs_security_audit_events', 'unit_id',
  'audit events can identify the unit scope without exposing profile values'
);
SELECT has_column(
  'private', 'sigs_security_audit_events', 'changed_fields',
  'audit events store changed field names only'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.beneficiaries'::regclass
      AND tgname = 'beneficiaries_security_audit_after_profile_update'
      AND NOT tgisinternal
      AND (tgtype & 16) = 16
      AND (tgtype & 1) = 1
  ),
  'central beneficiary profile updates have an AFTER UPDATE row trigger'
);
SELECT ok(
  (
    SELECT n.nspname = 'private'
      AND p.prosecdef
      AND p.proconfig @> ARRAY['search_path=""']::text[]
    FROM pg_proc AS p
    JOIN pg_namespace AS n ON n.oid = p.pronamespace
    WHERE p.oid =
      'private.sigs_security_audit_log_beneficiary_profile_updated()'::regprocedure
  ),
  'the audit trigger is private, SECURITY DEFINER, and uses an empty search path'
);
SELECT ok(
  NOT has_function_privilege(
    'anon',
    'private.sigs_security_audit_log_beneficiary_profile_updated()',
    'EXECUTE'
  )
  AND NOT has_function_privilege(
    'authenticated',
    'private.sigs_security_audit_log_beneficiary_profile_updated()',
    'EXECUTE'
  )
  AND NOT has_function_privilege(
    'service_role',
    'private.sigs_security_audit_log_beneficiary_profile_updated()',
    'EXECUTE'
  )
  AND NOT EXISTS (
    SELECT 1
    FROM pg_proc AS p
    CROSS JOIN LATERAL aclexplode(
      COALESCE(p.proacl, acldefault('f', p.proowner))
    ) AS privilege
    WHERE p.oid =
      'private.sigs_security_audit_log_beneficiary_profile_updated()'::regprocedure
      AND privilege.grantee = 0
  ),
  'PUBLIC and API roles cannot invoke the audit trigger function directly'
);
SELECT ok(
  (
    SELECT relrowsecurity AND relforcerowsecurity
    FROM pg_class
    WHERE oid = 'private.sigs_security_audit_events'::regclass
  )
  AND NOT has_table_privilege(
    'anon', 'private.sigs_security_audit_events',
    'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'
  )
  AND NOT has_table_privilege(
    'authenticated', 'private.sigs_security_audit_events',
    'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'
  )
  AND NOT has_table_privilege(
    'service_role', 'private.sigs_security_audit_events',
    'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'
  ),
  'the audit table remains private and all API-role grants remain revoked'
);
SELECT ok(
  (SELECT relrowsecurity AND relforcerowsecurity
   FROM pg_class
   WHERE oid = 'public.beneficiaries'::regclass)
  AND NOT has_table_privilege(
    'anon', 'public.beneficiaries',
    'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'
  )
  AND NOT has_table_privilege(
    'authenticated', 'public.beneficiaries',
    'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'
  )
  AND NOT has_table_privilege(
    'service_role', 'public.beneficiaries',
    'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'
  )
  AND NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'beneficiaries'
  ),
  'beneficiary runtime access remains closed with RLS and no grants or policies'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.beneficiaries'::regclass
      AND conname = 'beneficiaries_postal_code_canonical_check'
      AND contype = 'c'
  ),
  'central profile CEP has a database format constraint'
);

INSERT INTO auth.users (id)
VALUES ('faca1d00-0000-4000-8000-000000000081'); -- gitleaks:allow: synthetic actor UUID for pgTAP only
SELECT set_config(
  'request.jwt.claim.sub',
  'faca1d00-0000-4000-8000-000000000081',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
INSERT INTO public.units (id, organization_id, name)
SELECT
  'faca1d00-0000-4000-8000-000000000082'::uuid,
  id,
  'Unidade sintética M03 audit'
FROM public.organizations
WHERE singleton_key = true; -- gitleaks:allow: synthetic target UUID for pgTAP only
INSERT INTO public.beneficiaries (
  id, full_name, origin_unit_id, created_by, cpf, phone
)
VALUES (
  'faca1d00-0000-4000-8000-000000000083'::uuid,
  'Pessoa sintética M03',
  'faca1d00-0000-4000-8000-000000000082'::uuid,
  'faca1d00-0000-4000-8000-000000000081'::uuid,
  NULL,
  NULL
); -- gitleaks:allow: synthetic target UUIDs for pgTAP only

SELECT set_config(
  'request.jwt.claims',
  '{"sub":"faca1d00-0000-4000-8000-000000000081","aal":"aal1"}',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
SELECT throws_ok(
  $$UPDATE public.beneficiaries
    SET full_name = 'Nome sintético negado'
    WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid$$,
  '42501', NULL,
  'the audit trigger rejects a profile update below AAL2'
);
SELECT is(
  (SELECT full_name FROM public.beneficiaries
   WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  'Pessoa sintética M03',
  'an AAL1 rejection leaves the central profile unchanged'
);

SELECT set_config(
  'request.jwt.claims',
  '{"sub":"faca1d00-0000-4000-8000-000000000081","aal":"aal2"}',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
SELECT throws_ok(
  $$UPDATE public.beneficiaries
    SET postal_code = '12345-678'
    WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid$$,
  '23514', NULL,
  'the database rejects a formatted CEP instead of canonical eight digits'
);
UPDATE public.beneficiaries
SET full_name = 'Nome sintético atualizado',
    rg = 'RG-SINTETICO-001',
    cpf = '52998224725',
    birth_date = '2000-01-02',
    sus_card_number = '123456789012345',
    address = 'Rua sintética 1',
    neighborhood = 'Bairro sintético',
    postal_code = '12345678',
    phone = '5511999999999'
WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid;
SELECT is(
  (SELECT profile_version FROM public.beneficiaries
   WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  2,
  'a successful central profile update increments the concurrency token once'
);
WITH stale_update AS (
  UPDATE public.beneficiaries
  SET full_name = 'Nome sintético obsoleto'
  WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid
    AND profile_version = 1
  RETURNING id
)
SELECT count(*)::integer AS stale_update_count FROM stale_update \gset
SELECT is(
  :'stale_update_count'::integer,
  0,
  'a stale profile version cannot overwrite a newer profile'
);
SELECT is(
  (SELECT full_name FROM public.beneficiaries
   WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  'Nome sintético atualizado',
  'a stale update leaves the current profile unchanged'
);
UPDATE public.beneficiaries
SET profile_version = 99, social_name = 'Nome social sintético'
WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid;
SELECT is(
  (SELECT profile_version FROM public.beneficiaries
   WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  2,
  'a direct version change without profile edits is ignored'
);
SELECT is(
  (SELECT count(*)::integer
   FROM private.sigs_security_audit_events
   WHERE event_code = 'beneficiary.identity.updated'
     AND target_type = 'beneficiary'
     AND target_id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  1,
  'one successful profile update writes one private audit event'
);
SELECT ok(
  (SELECT actor_id = 'faca1d00-0000-4000-8000-000000000081'::uuid
      AND unit_id = 'faca1d00-0000-4000-8000-000000000082'::uuid
      AND target_id = 'faca1d00-0000-4000-8000-000000000083'::uuid
      AND target_type = 'beneficiary'
      AND result = 'success'
      AND changed_fields = ARRAY[
        'full_name', 'rg', 'cpf', 'birth_date', 'sus_card_number',
        'address', 'neighborhood', 'postal_code', 'phone'
      ]::text[]
    FROM private.sigs_security_audit_events
    WHERE event_code = 'beneficiary.identity.updated'
      AND target_id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  'the event records actor, unit, beneficiary and changed field names only'
);
SELECT ok(
  (SELECT audit_before IS NULL AND audit_after IS NULL
   FROM private.sigs_security_audit_events
   WHERE event_code = 'beneficiary.identity.updated'
     AND target_id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  'profile audit events contain no before/after PII snapshots'
);
SELECT throws_ok(
  $$INSERT INTO private.sigs_security_audit_events (
       event_code, target_type, target_id, unit_id, changed_fields, result
     ) VALUES (
       'beneficiary.identity.updated', 'beneficiary',
       'faca1d00-0000-4000-8000-000000000083',
       'faca1d00-0000-4000-8000-000000000082',
       ARRAY['cpf-value-should-not-be-stored'], 'success'
     )$$,
  '23514', NULL,
  'the audit table rejects values and fields outside the allowlist'
);
SELECT throws_ok(
  $$INSERT INTO private.sigs_security_audit_events (
       event_code, target_type, target_id, unit_id, changed_fields,
       audit_before, result
     ) VALUES (
       'beneficiary.identity.updated', 'beneficiary',
       'faca1d00-0000-4000-8000-000000000083',
       'faca1d00-0000-4000-8000-000000000082',
       ARRAY['cpf'], '{"cpf":"52998224725"}'::jsonb, 'success'
     )$$,
  '23514', NULL,
  'the audit table rejects profile before/after PII snapshots'
);
ALTER TABLE private.sigs_security_audit_events
  ADD CONSTRAINT pgtap_force_beneficiary_audit_insert_failure
  CHECK (event_code <> 'beneficiary.identity.updated') NOT VALID;
SELECT throws_ok(
  $$UPDATE public.beneficiaries
    SET full_name = 'Nome sintético que deve ser revertido'
    WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid$$,
  '23514', NULL,
  'an audit insert failure aborts the beneficiary profile update'
);
ALTER TABLE private.sigs_security_audit_events
  DROP CONSTRAINT pgtap_force_beneficiary_audit_insert_failure;
SELECT is(
  (SELECT full_name FROM public.beneficiaries
   WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  'Nome sintético atualizado',
  'failed audit insertion rolls back the beneficiary field change'
);
SELECT is(
  (SELECT count(*)::integer
   FROM private.sigs_security_audit_events
   WHERE event_code = 'beneficiary.identity.updated'
     AND target_id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  1,
  'failed audit insertion leaves no additional audit event'
);
SELECT set_config(
  'request.jwt.claims',
  '{"sub":"faca1d00-0000-4000-8000-000000000081","aal":"aal1"}',
  true
); -- gitleaks:allow: synthetic actor UUID for pgTAP only
UPDATE public.beneficiaries
SET social_name = 'Nome social sintético'
WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid;
SELECT is(
  (SELECT social_name FROM public.beneficiaries
   WHERE id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  'Nome social sintético',
  'an unrelated field update is not rejected by the profile audit gate'
);
SELECT is(
  (SELECT count(*)::integer
   FROM private.sigs_security_audit_events
   WHERE event_code = 'beneficiary.identity.updated'
     AND target_id = 'faca1d00-0000-4000-8000-000000000083'::uuid),
  1,
  'non-F01–F08 profile fields do not appear in this audit stream'
);

SELECT * FROM finish();
ROLLBACK;
