-- Local-only 01F draft. This is a closed storage shape, not an active audit
-- service. D00-03/14/15/16/18 still govern purpose, retention, access,
-- authority, approval, and test acceptance. Do not grant API access here.

CREATE TABLE private.sigs_security_audit_events (
  event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  event_code text NOT NULL,
  target_type text,
  target_id uuid,
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  result text NOT NULL,
  CONSTRAINT sigs_security_audit_event_code_check
    CHECK (
      length(event_code) <= 128
      AND event_code ~ '^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){1,4}$'
    ),
  CONSTRAINT sigs_security_audit_target_type_check
    CHECK (target_type IS NULL OR target_type ~ '^[a-z][a-z0-9_]{0,47}$'),
  CONSTRAINT sigs_security_audit_target_pair_check
    CHECK ((target_type IS NULL) = (target_id IS NULL)),
  CONSTRAINT sigs_security_audit_result_check
    CHECK (result IN ('success', 'denied', 'failure'))
);

COMMENT ON TABLE private.sigs_security_audit_events IS
  'Closed local 01F draft; stores only an Auth actor ID when available (NULL for unauthenticated events), a format-checked event code whose allowlist is pending, an optional target pair, database instant, and result. No payload, free text, network metadata, credentials, or business content. Retention and use are not approved.';

ALTER TABLE private.sigs_security_audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.sigs_security_audit_events FORCE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE private.sigs_security_audit_events
  FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION private.sigs_security_audit_capture_server_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
BEGIN
  NEW.event_id := gen_random_uuid();
  NEW.occurred_at := clock_timestamp();
  NEW.actor_id := auth.uid();
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.sigs_security_audit_reject_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
BEGIN
  RAISE EXCEPTION USING
    ERRCODE = '23514',
    MESSAGE = 'security audit events are append-only';
END;
$function$;

CREATE TRIGGER sigs_security_audit_capture_server_fields
  BEFORE INSERT ON private.sigs_security_audit_events
  FOR EACH ROW
  EXECUTE FUNCTION private.sigs_security_audit_capture_server_fields();

CREATE TRIGGER sigs_security_audit_reject_row_mutation
  BEFORE UPDATE OR DELETE ON private.sigs_security_audit_events
  FOR EACH ROW
  EXECUTE FUNCTION private.sigs_security_audit_reject_mutation();

CREATE TRIGGER sigs_security_audit_reject_truncate
  BEFORE TRUNCATE ON private.sigs_security_audit_events
  FOR EACH STATEMENT
  EXECUTE FUNCTION private.sigs_security_audit_reject_mutation();

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_security_audit_capture_server_fields()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_security_audit_reject_mutation()
  FROM PUBLIC, anon, authenticated, service_role;
