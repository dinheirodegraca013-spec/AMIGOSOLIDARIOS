-- Local-only 01F integration draft. The event is fixed and contains no unit
-- name/code or other payload. D00-03/14/15/16/18 still govern operational
-- use, retention, authorization, event taxonomy, and institutional approval.

CREATE FUNCTION private.sigs_security_audit_log_unit_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO private.sigs_security_audit_events (
    actor_id,
    event_code,
    target_type,
    target_id,
    result
  )
  VALUES (
    auth.uid(),
    'institution.unit.created',
    'unit',
    NEW.id,
    'success'
  );

  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION private.sigs_security_audit_log_unit_created() IS
  'Closed local 01F candidate trigger. Emits one fixed event with only the Auth actor and new unit ID; no payload. Not an operational audit service.';

CREATE TRIGGER units_security_audit_after_insert
  AFTER INSERT ON public.units
  FOR EACH ROW
  EXECUTE FUNCTION private.sigs_security_audit_log_unit_created();

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_security_audit_log_unit_created()
  FROM PUBLIC, anon, authenticated, service_role;
