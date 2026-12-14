-- Local-only 01F hardening. A unit insert cannot commit a success event
-- without the authenticated actor required by the audit contract.

CREATE OR REPLACE FUNCTION private.sigs_security_audit_log_unit_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  authenticated_actor_id uuid := auth.uid();
BEGIN
  IF authenticated_actor_id IS NULL THEN
    RAISE EXCEPTION 'Authenticated actor required for unit creation audit.'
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
    'institution.unit.created',
    'unit',
    NEW.id,
    'success'
  );

  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION private.sigs_security_audit_log_unit_created() IS
  'Closed local 01F candidate trigger. Requires an authenticated actor and emits one fixed event with the actor and new unit ID; no payload. Not an operational audit service.';

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_security_audit_log_unit_created()
  FROM PUBLIC, anon, authenticated, service_role;
