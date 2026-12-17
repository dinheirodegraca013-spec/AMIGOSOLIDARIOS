-- Repeat the closed M07 request contract at the SECURITY DEFINER trigger boundary.
-- API table privileges and RPC execution remain revoked pending homologation.
CREATE FUNCTION private.sigs_assert_request_manager(p_actor_id uuid, p_unit_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE scope_valid boolean; permission_valid boolean;
BEGIN
  IF p_actor_id IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  SELECT true INTO scope_valid
  FROM public.units AS unit
  JOIN public.user_unit_assignments AS assignment
    ON assignment.unit_id = unit.id AND assignment.auth_user_id = p_actor_id
   AND assignment.assigned_at <= statement_timestamp()
   AND (assignment.ended_at IS NULL OR assignment.ended_at > statement_timestamp())
  WHERE unit.id = p_unit_id AND unit.status = 'active'
  FOR SHARE OF unit, assignment;
  IF scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'An active unit and assignment are required.' USING ERRCODE = '42501';
  END IF;
  SELECT true INTO permission_valid
  FROM public.user_roles AS user_role
  JOIN public.user_unit_assignments AS role_assignment
    ON role_assignment.assignment_id = user_role.unit_assignment_id
   AND role_assignment.auth_user_id = user_role.auth_user_id AND role_assignment.unit_id = user_role.unit_id
   AND role_assignment.assigned_at <= statement_timestamp()
   AND (role_assignment.ended_at IS NULL OR role_assignment.ended_at > statement_timestamp())
  JOIN public.role_permissions AS role_permission
    ON role_permission.role_code = user_role.role_code
   AND role_permission.scope_type = 'unit' AND role_permission.unit_id = p_unit_id
   AND role_permission.permission_code = 'requests.records.manage'
   AND role_permission.is_approved AND role_permission.approved_at <= statement_timestamp()
   AND role_permission.approved_by IS NOT NULL
  WHERE user_role.auth_user_id = p_actor_id AND user_role.scope_type = 'unit'
    AND user_role.unit_id = p_unit_id AND user_role.is_approved
    AND user_role.approved_at <= statement_timestamp() AND user_role.approved_by IS NOT NULL
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
  FOR SHARE OF user_role, role_assignment, role_permission;
  IF permission_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved unit-scoped request management and beneficiary identity permissions are required.'
      USING ERRCODE = '42501';
  END IF;
  permission_valid := false;
  SELECT true INTO permission_valid
  FROM public.user_roles AS user_role
  JOIN public.user_unit_assignments AS role_assignment
    ON role_assignment.assignment_id = user_role.unit_assignment_id
   AND role_assignment.auth_user_id = user_role.auth_user_id AND role_assignment.unit_id = user_role.unit_id
   AND role_assignment.assigned_at <= statement_timestamp()
   AND (role_assignment.ended_at IS NULL OR role_assignment.ended_at > statement_timestamp())
  JOIN public.role_permissions AS role_permission
    ON role_permission.role_code = user_role.role_code
   AND role_permission.scope_type = 'unit' AND role_permission.unit_id = p_unit_id
   AND role_permission.permission_code = 'beneficiary.identity.read'
   AND role_permission.is_approved AND role_permission.approved_at <= statement_timestamp()
   AND role_permission.approved_by IS NOT NULL
  WHERE user_role.auth_user_id = p_actor_id AND user_role.scope_type = 'unit'
    AND user_role.unit_id = p_unit_id AND user_role.is_approved
    AND user_role.approved_at <= statement_timestamp() AND user_role.approved_by IS NOT NULL
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
  FOR SHARE OF user_role, role_assignment, role_permission;
  IF permission_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved unit-scoped request management and beneficiary identity permissions are required.'
      USING ERRCODE = '42501';
  END IF;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_validate_request_unit_scope()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid();
BEGIN
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'Request updates and deletion require a separately approved workflow.' USING ERRCODE = '42501';
  END IF;
  PERFORM private.sigs_assert_request_manager(actor, NEW.unit_id);
  IF NEW.status IS DISTINCT FROM 'open' OR NEW.closed_at IS NOT NULL THEN
    RAISE EXCEPTION 'New requests must start open.' USING ERRCODE = '23514';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.beneficiaries AS beneficiary
    WHERE beneficiary.id = NEW.beneficiary_id AND beneficiary.origin_unit_id = NEW.unit_id
  ) THEN
    RAISE EXCEPTION 'Request beneficiary must belong to the request unit.' USING ERRCODE = '23514';
  END IF;
  NEW.created_by := actor; NEW.created_at := transaction_timestamp();
  RETURN NEW;
END $function$;

DROP TRIGGER requests_unit_scope_guard ON public.requests;
CREATE TRIGGER requests_guard_write
  BEFORE INSERT OR UPDATE OR DELETE ON public.requests
  FOR EACH ROW EXECUTE FUNCTION private.sigs_validate_request_unit_scope();

CREATE FUNCTION private.sigs_guard_request_event_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid();
BEGIN
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'Request event history is append-only.' USING ERRCODE = '42501';
  END IF;
  PERFORM private.sigs_assert_request_manager(actor, NEW.unit_id);
  -- Serialize first-event creation per request before inspecting its history.
  PERFORM 1 FROM public.requests AS request
  WHERE request.id = NEW.request_id AND request.unit_id = NEW.unit_id
    AND request.created_by = actor AND request.status = 'open'
  FOR UPDATE;
  IF NEW.event_type IS DISTINCT FROM 'created' OR NEW.previous_status IS NOT NULL
     OR NEW.next_status IS DISTINCT FROM 'open' OR NOT EXISTS (
       SELECT 1 FROM public.requests AS request
       WHERE request.id = NEW.request_id AND request.unit_id = NEW.unit_id
         AND request.created_by = actor AND request.status = 'open'
         AND NOT EXISTS (SELECT 1 FROM public.request_events AS prior_event WHERE prior_event.request_id = request.id)
     ) THEN
    RAISE EXCEPTION 'Only the initial created event for the actor request is accepted.' USING ERRCODE = '23514';
  END IF;
  NEW.actor_id := actor; NEW.occurred_at := transaction_timestamp();
  RETURN NEW;
END $function$;

CREATE FUNCTION private.sigs_block_request_event_mutation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN
  RAISE EXCEPTION 'Request event history is append-only.' USING ERRCODE = '42501';
END $function$;

CREATE TRIGGER request_events_guard_insert
  BEFORE INSERT ON public.request_events
  FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_request_event_write();
CREATE TRIGGER request_events_block_mutation
  BEFORE UPDATE OR DELETE ON public.request_events
  FOR EACH ROW EXECUTE FUNCTION private.sigs_block_request_event_mutation();

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_assert_request_manager(uuid, uuid),
  private.sigs_validate_request_unit_scope(), private.sigs_guard_request_event_write(),
  private.sigs_block_request_event_mutation() FROM PUBLIC, anon, authenticated, service_role;
