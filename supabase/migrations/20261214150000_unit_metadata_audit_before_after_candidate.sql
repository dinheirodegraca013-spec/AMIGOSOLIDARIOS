-- Local-only 01F candidate. Keep unit metadata history limited to the three
-- explicitly authorized fields; this does not open audit-table access.

ALTER TABLE private.sigs_security_audit_events
  ADD COLUMN audit_before jsonb,
  ADD COLUMN audit_after jsonb,
  ADD CONSTRAINT sigs_security_audit_unit_update_snapshot_check
    CHECK (
      event_code <> 'institution.unit.updated'
      OR (
        audit_before IS NOT NULL
        AND audit_after IS NOT NULL
        AND jsonb_typeof(audit_before) = 'object'
        AND audit_before ?& ARRAY['name', 'code', 'status']
        AND audit_before - ARRAY['name', 'code', 'status'] = '{}'::jsonb
        AND jsonb_typeof(audit_before->'name') = 'string'
        AND jsonb_typeof(audit_before->'code') IN ('string', 'null')
        AND jsonb_typeof(audit_before->'status') = 'string'
        AND jsonb_typeof(audit_after) = 'object'
        AND audit_after ?& ARRAY['name', 'code', 'status']
        AND audit_after - ARRAY['name', 'code', 'status'] = '{}'::jsonb
        AND jsonb_typeof(audit_after->'name') = 'string'
        AND jsonb_typeof(audit_after->'code') IN ('string', 'null')
        AND jsonb_typeof(audit_after->'status') = 'string'
      )
    ) NOT VALID;

COMMENT ON TABLE private.sigs_security_audit_events IS
  'Closed local 01F draft; no general payload. Unit-update candidate events may contain before/after string values only for name, code, and status. Other event fields remain typed and minimal; no free text, network metadata, credentials, or other business content. Retention, access, and use are not approved.';
COMMENT ON COLUMN private.sigs_security_audit_events.audit_before IS
  'Local-only candidate snapshot for institution.unit.updated; exactly name, code, and status. No other payload is permitted.';
COMMENT ON COLUMN private.sigs_security_audit_events.audit_after IS
  'Local-only candidate snapshot for institution.unit.updated; exactly name, code, and status. No other payload is permitted.';

CREATE OR REPLACE FUNCTION private.sigs_security_audit_log_unit_updated()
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
    result,
    audit_before,
    audit_after
  )
  VALUES (
    authenticated_actor_id,
    'institution.unit.updated',
    'unit',
    NEW.id,
    'success',
    jsonb_build_object('name', OLD.name, 'code', OLD.code, 'status', OLD.status),
    jsonb_build_object('name', NEW.name, 'code', NEW.code, 'status', NEW.status)
  );

  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION private.sigs_security_audit_log_unit_updated() IS
  'Closed local 01F candidate trigger. Requires an authenticated actor and emits only actor, unit ID, fixed event/result, database time, and before/after values for name, code, and status. Not an operational audit service.';

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_security_audit_log_unit_updated()
  FROM PUBLIC, anon, authenticated, service_role;
