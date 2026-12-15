-- Local-only M03 optimistic concurrency candidate.
-- Keeps concurrent profile edits from silently overwriting each other.
-- No grants, RLS policies, or callable RPC privileges are added.

ALTER TABLE public.beneficiaries
  ADD COLUMN profile_version integer NOT NULL DEFAULT 1,
  ADD CONSTRAINT beneficiaries_profile_version_positive_check
    CHECK (profile_version > 0);

CREATE FUNCTION private.sigs_beneficiary_profile_version_before_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
DECLARE
  old_profile jsonb := to_jsonb(OLD);
  new_profile jsonb := to_jsonb(NEW);
  field_name text;
BEGIN
  FOREACH field_name IN ARRAY ARRAY[
    'full_name', 'rg', 'cpf', 'birth_date', 'sus_card_number',
    'address', 'neighborhood', 'postal_code', 'phone'
  ]::text[] LOOP
    IF old_profile -> field_name IS DISTINCT FROM new_profile -> field_name THEN
      NEW.profile_version := OLD.profile_version + 1;
      RETURN NEW;
    END IF;
  END LOOP;

  -- Ignore direct attempts to reset or forge the concurrency token.
  NEW.profile_version := OLD.profile_version;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER beneficiaries_profile_version_before_update
  BEFORE UPDATE ON public.beneficiaries
  FOR EACH ROW
  EXECUTE FUNCTION private.sigs_beneficiary_profile_version_before_update();

COMMENT ON COLUMN public.beneficiaries.profile_version IS
  'Local-only concurrency token for candidate M03 profile writes. Incremented only when an allowlisted profile field changes; not an authorization grant.';
COMMENT ON FUNCTION private.sigs_beneficiary_profile_version_before_update() IS
  'Local-only M03 candidate trigger that atomically increments profile_version on an allowlisted profile change and rejects client-forged version values.';

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_beneficiary_profile_version_before_update()
  FROM PUBLIC, anon, authenticated, service_role;
