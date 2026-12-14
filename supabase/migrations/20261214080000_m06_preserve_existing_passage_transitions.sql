-- Existing M06 passages remain processable after their referenced service or
-- service-department association is ended. New entries and transfer targets
-- still require an active service and active association.

CREATE FUNCTION private.sigs_assert_queue_actor_department_scope(
  p_actor_id uuid, p_unit_id uuid, p_department_id uuid
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE scope_valid boolean;
BEGIN
  SELECT true INTO scope_valid
  FROM public.units AS unit
  JOIN public.departments AS department
    ON department.unit_id = unit.id AND department.id = p_department_id
  JOIN public.user_department_assignments AS department_assignment
    ON department_assignment.unit_id = unit.id
   AND department_assignment.department_id = department.id
   AND department_assignment.auth_user_id = p_actor_id
   AND department_assignment.valid_from <= statement_timestamp()
   AND (department_assignment.valid_until IS NULL OR department_assignment.valid_until > statement_timestamp())
  JOIN public.user_unit_assignments AS unit_assignment
    ON unit_assignment.assignment_id = department_assignment.unit_assignment_id
   AND unit_assignment.auth_user_id = department_assignment.auth_user_id
   AND unit_assignment.unit_id = unit.id
   AND unit_assignment.assigned_at <= statement_timestamp()
   AND (unit_assignment.ended_at IS NULL OR unit_assignment.ended_at > statement_timestamp())
  WHERE unit.id = p_unit_id AND unit.status = 'active' AND department.status = 'active'
  FOR SHARE OF unit, department, department_assignment, unit_assignment;

  IF scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Active exact unit, department, and actor assignments are required.'
      USING ERRCODE = '42501';
  END IF;

  IF (
    SELECT count(DISTINCT role_permission.permission_code)
    FROM public.user_roles AS user_role
    JOIN public.role_permissions AS role_permission
      ON role_permission.role_code = user_role.role_code
    WHERE user_role.auth_user_id = p_actor_id
      AND user_role.scope_type = 'unit' AND user_role.unit_id = p_unit_id
      AND user_role.valid_from <= statement_timestamp()
      AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
      AND role_permission.scope_type = 'unit' AND role_permission.unit_id = p_unit_id
      AND role_permission.is_approved
      AND role_permission.permission_code IN ('queue.entries.manage', 'beneficiary.identity.read')
  ) <> 2 THEN
    RAISE EXCEPTION 'Approved unit-scoped queue and beneficiary identity permissions are required.'
      USING ERRCODE = '42501';
  END IF;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_assert_queue_department_scope(
  p_actor_id uuid, p_unit_id uuid, p_department_id uuid, p_service_id uuid
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE service_scope_valid boolean;
BEGIN
  PERFORM private.sigs_assert_queue_actor_department_scope(p_actor_id, p_unit_id, p_department_id);

  SELECT true INTO service_scope_valid
  FROM public.services AS service
  JOIN public.service_departments AS service_department
    ON service_department.unit_id = service.unit_id
   AND service_department.service_id = service.id
   AND service_department.department_id = p_department_id
   AND service_department.ended_at IS NULL
  WHERE service.unit_id = p_unit_id AND service.id = p_service_id AND service.status = 'active'
  FOR SHARE OF service, service_department;

  IF service_scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Active service association in the exact unit and department is required.'
      USING ERRCODE = '42501';
  END IF;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_guard_queue_passage_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); unit_active boolean; service_active boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  IF TG_OP = 'UPDATE' AND (NEW.department_id IS DISTINCT FROM OLD.department_id
      OR NEW.unit_id IS DISTINCT FROM OLD.unit_id OR NEW.case_id IS DISTINCT FROM OLD.case_id
      OR NEW.service_id IS DISTINCT FROM OLD.service_id OR NEW.predecessor_id IS DISTINCT FROM OLD.predecessor_id
      OR NEW.arrived_at IS DISTINCT FROM OLD.arrived_at OR NEW.created_by IS DISTINCT FROM OLD.created_by) THEN
    RAISE EXCEPTION 'Passage identity, department scope and creation provenance are immutable.' USING ERRCODE = '40001';
  END IF;
  SELECT unit.status = 'active', service.status = 'active' INTO unit_active, service_active
    FROM public.units AS unit JOIN public.services AS service ON service.unit_id = unit.id
    WHERE unit.id = NEW.unit_id AND service.id = NEW.service_id FOR SHARE OF unit, service;
  IF unit_active IS DISTINCT FROM true OR service_active IS NULL
     OR (TG_OP = 'INSERT' AND service_active IS DISTINCT FROM true)
     OR NOT EXISTS (
       SELECT 1 FROM public.queue_cases AS case_row
       WHERE case_row.id = NEW.case_id AND case_row.unit_id = NEW.unit_id
         AND case_row.department_id = NEW.department_id
     ) THEN
    RAISE EXCEPTION 'Queue passage requires an active unit and exact case scope; new passages require an active service.'
      USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'waiting' OR NEW.version <> 1 THEN RAISE EXCEPTION 'A passage starts waiting at version one.' USING ERRCODE = '23514'; END IF;
    NEW.created_by := actor; NEW.updated_by := actor; NEW.arrived_at := transaction_timestamp(); NEW.updated_at := NEW.arrived_at;
  ELSE
    IF NEW.id IS DISTINCT FROM OLD.id OR NEW.case_id IS DISTINCT FROM OLD.case_id OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
       OR NEW.department_id IS DISTINCT FROM OLD.department_id OR NEW.service_id IS DISTINCT FROM OLD.service_id
       OR NEW.predecessor_id IS DISTINCT FROM OLD.predecessor_id OR NEW.arrived_at IS DISTINCT FROM OLD.arrived_at
       OR NEW.created_by IS DISTINCT FROM OLD.created_by OR NEW.version <> OLD.version + 1 THEN
      RAISE EXCEPTION 'Passage identity, department scope and creation provenance are immutable; version must advance once.' USING ERRCODE = '40001';
    END IF;
    IF NOT (
      (OLD.status = 'waiting' AND NEW.status IN ('called','transferred','withdrawn','cancelled'))
      OR (OLD.status = 'called' AND NEW.status IN ('called','in_service','transferred','withdrawn','cancelled','no_show'))
      OR (OLD.status = 'in_service' AND NEW.status IN ('completed','transferred'))
    ) THEN RAISE EXCEPTION 'Invalid queue transition.' USING ERRCODE = '23514'; END IF;
    NEW.updated_by := actor; NEW.updated_at := transaction_timestamp();
  END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_queue_transition(
  p_passage_id uuid, p_expected_version integer, p_action text, p_destination_service_id uuid DEFAULT NULL
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE current_row public.queue_passages%ROWTYPE; next_status text; next_passage_id uuid; actor uuid := auth.uid();
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501'; END IF;
  SELECT * INTO current_row FROM public.queue_passages WHERE id = p_passage_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Queue passage not found.' USING ERRCODE = 'P0002'; END IF;
  IF p_expected_version IS NULL OR current_row.version <> p_expected_version THEN
    RAISE EXCEPTION 'Queue passage version conflict.' USING ERRCODE = '40001', DETAIL = current_row.version::text;
  END IF;

  -- The existing passage's service is historical state. Authorization remains
  -- exact to its unit and department, but service lifecycle only constrains a
  -- newly selected transfer destination.
  PERFORM private.sigs_assert_queue_actor_department_scope(actor, current_row.unit_id, current_row.department_id);

  IF p_action = 'call' AND current_row.status = 'waiting' THEN next_status := 'called';
  ELSIF p_action = 'recall' AND current_row.status = 'called' THEN next_status := 'called';
  ELSIF p_action = 'start' AND current_row.status = 'called' THEN next_status := 'in_service';
  ELSIF p_action = 'complete' AND current_row.status = 'in_service' THEN next_status := 'completed';
  ELSIF p_action = 'withdraw' AND current_row.status IN ('waiting','called') THEN next_status := 'withdrawn';
  ELSIF p_action = 'cancel' AND current_row.status IN ('waiting','called') THEN next_status := 'cancelled';
  ELSIF p_action = 'no_show' AND current_row.status = 'called' THEN next_status := 'no_show';
  ELSIF p_action = 'transfer' AND current_row.status IN ('waiting','called','in_service') THEN
    IF p_destination_service_id IS NULL OR p_destination_service_id = current_row.service_id THEN
      RAISE EXCEPTION 'Transfer requires a different active service associated with the same department.' USING ERRCODE = '23514';
    END IF;
    PERFORM private.sigs_assert_queue_department_scope(actor, current_row.unit_id, current_row.department_id, p_destination_service_id);
    next_status := 'transferred';
  ELSE RAISE EXCEPTION 'Invalid queue action for current state.' USING ERRCODE = '23514'; END IF;

  UPDATE public.queue_passages SET status = next_status, version = version + 1 WHERE id = p_passage_id;
  INSERT INTO public.queue_passage_events(passage_id, event_type, destination_service_id, actor_id)
    VALUES (p_passage_id,
      CASE p_action WHEN 'call' THEN 'called' WHEN 'recall' THEN 'recall' WHEN 'start' THEN 'started'
        WHEN 'complete' THEN 'completed' WHEN 'transfer' THEN 'transferred' WHEN 'withdraw' THEN 'withdrawn'
        WHEN 'cancel' THEN 'cancelled' ELSE 'no_show' END,
      CASE WHEN p_action = 'transfer' THEN p_destination_service_id END, actor);
  IF p_action = 'transfer' THEN
    INSERT INTO public.queue_passages(case_id, unit_id, department_id, service_id, predecessor_id, status, created_by, updated_by)
      VALUES (current_row.case_id, current_row.unit_id, current_row.department_id, p_destination_service_id, current_row.id, 'waiting', actor, actor)
      RETURNING id INTO next_passage_id;
    INSERT INTO public.queue_passage_events(passage_id, event_type, actor_id) VALUES (next_passage_id, 'created', actor);
    RETURN next_passage_id;
  END IF;
  RETURN p_passage_id;
END $function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_assert_queue_actor_department_scope(uuid, uuid, uuid),
  private.sigs_assert_queue_department_scope(uuid, uuid, uuid, uuid),
  private.sigs_queue_create(uuid, uuid, uuid, uuid), private.sigs_queue_transition(uuid, integer, text, uuid)
  FROM PUBLIC, anon, authenticated, service_role;
