-- Local-only M03 profile update and minimal audit candidate.
-- Authored 2026-12-14T13:57:56Z; version follows the shared-field candidate
-- to keep a clean local migration reset dependency-safe.
-- Candidate updated 2026-12-14T14:15:38Z for profile gate, CEP validation,
-- and audit rollback tests.
-- No table grants, RLS policies, or callable RPC privileges are added.
-- D00-03/04/15/16/18 and institutional homologation remain required before use.

ALTER TABLE private.sigs_security_audit_events
  ADD COLUMN unit_id uuid,
  ADD COLUMN changed_fields text[],
  ADD CONSTRAINT sigs_security_audit_beneficiary_update_shape_check
    CHECK (
      event_code <> 'beneficiary.identity.updated'
      OR (
        target_type = 'beneficiary'
        AND target_id IS NOT NULL
        AND unit_id IS NOT NULL
        AND changed_fields IS NOT NULL
        AND cardinality(changed_fields) BETWEEN 1 AND 9
        AND audit_before IS NULL
        AND audit_after IS NULL
        AND changed_fields <@ ARRAY[
          'full_name',
          'rg',
          'cpf',
          'birth_date',
          'sus_card_number',
          'address',
          'neighborhood',
          'postal_code',
          'phone'
        ]::text[]
      )
    );

ALTER TABLE public.beneficiaries
  ADD CONSTRAINT beneficiaries_postal_code_canonical_check
    CHECK (postal_code IS NULL OR postal_code ~ '^[0-9]{8}$');

COMMENT ON COLUMN private.sigs_security_audit_events.unit_id IS
  'Local-only audit candidate scope. Populated only for beneficiary profile updates; never grants unit access.';
COMMENT ON COLUMN private.sigs_security_audit_events.changed_fields IS
  'Local-only beneficiary profile update audit data: allowlisted central field names only, never values or before/after snapshots.';

CREATE FUNCTION private.sigs_security_audit_log_beneficiary_profile_updated()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  authenticated_actor_id uuid := auth.uid();
  changed_field_names text[] := ARRAY[]::text[];
  field_name text;
  old_profile jsonb := to_jsonb(OLD);
  new_profile jsonb := to_jsonb(NEW);
BEGIN
  FOREACH field_name IN ARRAY ARRAY[
    'full_name',
    'rg',
    'cpf',
    'birth_date',
    'sus_card_number',
    'address',
    'neighborhood',
    'postal_code',
    'phone'
  ]::text[] LOOP
    IF old_profile -> field_name IS DISTINCT FROM new_profile -> field_name THEN
      changed_field_names := array_append(changed_field_names, field_name);
    END IF;
  END LOOP;

  IF cardinality(changed_field_names) = 0 THEN
    RETURN NEW;
  END IF;

  IF authenticated_actor_id IS NULL
     OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'An authenticated AAL2 actor is required for profile audit.'
      USING ERRCODE = '42501';
  END IF;

  INSERT INTO private.sigs_security_audit_events (
    actor_id,
    event_code,
    target_type,
    target_id,
    unit_id,
    changed_fields,
    result
  )
  VALUES (
    authenticated_actor_id,
    'beneficiary.identity.updated',
    'beneficiary',
    NEW.id,
    NEW.origin_unit_id,
    changed_field_names,
    'success'
  );

  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION private.sigs_security_audit_log_beneficiary_profile_updated() IS
  'Local-only closed candidate trigger. Requires Auth AAL2 and emits actor, unit, beneficiary UUID, and changed field names only. It never stores PII values or before/after snapshots.';

CREATE TRIGGER beneficiaries_security_audit_after_profile_update
  AFTER UPDATE ON public.beneficiaries
  FOR EACH ROW
  EXECUTE FUNCTION private.sigs_security_audit_log_beneficiary_profile_updated();

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_security_audit_log_beneficiary_profile_updated()
  FROM PUBLIC, anon, authenticated, service_role;
