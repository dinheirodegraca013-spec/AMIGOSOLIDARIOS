-- Local-only 01F candidate. Describes unit metadata updates without granting
-- application access or assigning this permission to any role or user.

INSERT INTO public.permissions (code, description)
VALUES (
  'institution.units.metadata.update',
  'Unhomologated M01 candidate: update unit name and code only at institutional scope; no user or unit assignment changes; approval and field allowlists remain pending.'
), (
  'institution.units.status.update',
  'Unhomologated M01 candidate: change unit status between active and inactive only at institutional scope; no user or unit assignment changes; approval remains pending.'
);

CREATE FUNCTION private.sigs_security_audit_log_unit_updated()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  authenticated_actor_id uuid := auth.uid();
BEGIN
  IF authenticated_actor_id IS NULL THEN
    RAISE EXCEPTION 'Authenticated actor required for unit update audit.'
      USING ERRCODE = '23502';
  END IF;

  INSERT INTO private.sigs_security_audit_events (
    actor_id,
    event_code,
    target_type,
    target_id,
    result
  )
  VALUES (
    authenticated_actor_id,
    'institution.unit.updated',
    'unit',
    NEW.id,
    'success'
  );

  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION private.sigs_security_audit_log_unit_updated() IS
  'Closed local 01F candidate trigger. Requires an authenticated actor and emits one fixed event with only the actor and unit ID; no payload. Not an operational audit service.';

CREATE TRIGGER units_security_audit_after_update
  AFTER UPDATE ON public.units
  FOR EACH ROW
  EXECUTE FUNCTION private.sigs_security_audit_log_unit_updated();

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_security_audit_log_unit_updated()
  FROM PUBLIC, anon, authenticated, service_role;
