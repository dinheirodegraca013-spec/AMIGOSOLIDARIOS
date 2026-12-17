-- Repeat the approved queue scope at the SECURITY DEFINER trigger boundary.
-- Table privileges and RPC execution remain revoked pending homologation.
CREATE OR REPLACE FUNCTION private.sigs_assert_queue_actor_department_scope(
  p_actor_id uuid, p_unit_id uuid, p_department_id uuid
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE scope_valid boolean; permission_valid boolean;
BEGIN
  IF p_actor_id IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  SELECT true INTO scope_valid
  FROM public.units AS unit
  JOIN public.departments AS department ON department.unit_id = unit.id AND department.id = p_department_id
  JOIN public.user_department_assignments AS department_assignment
    ON department_assignment.unit_id = unit.id AND department_assignment.department_id = department.id
   AND department_assignment.auth_user_id = p_actor_id
   AND department_assignment.valid_from <= statement_timestamp()
   AND (department_assignment.valid_until IS NULL OR department_assignment.valid_until > statement_timestamp())
  JOIN public.user_unit_assignments AS department_unit_assignment
    ON department_unit_assignment.assignment_id = department_assignment.unit_assignment_id
   AND department_unit_assignment.auth_user_id = p_actor_id AND department_unit_assignment.unit_id = unit.id
   AND department_unit_assignment.assigned_at <= statement_timestamp()
   AND (department_unit_assignment.ended_at IS NULL OR department_unit_assignment.ended_at > statement_timestamp())
  WHERE unit.id = p_unit_id AND unit.status = 'active' AND department.status = 'active'
  FOR SHARE OF unit, department, department_assignment, department_unit_assignment;
  IF scope_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Active exact unit, department, and actor assignments are required.' USING ERRCODE = '42501';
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
   AND role_permission.permission_code = 'queue.entries.manage'
   AND role_permission.is_approved AND role_permission.approved_at <= statement_timestamp()
   AND role_permission.approved_by IS NOT NULL
  WHERE user_role.auth_user_id = p_actor_id AND user_role.scope_type = 'unit' AND user_role.unit_id = p_unit_id
    AND user_role.is_approved AND user_role.approved_at <= statement_timestamp() AND user_role.approved_by IS NOT NULL
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
  FOR SHARE OF user_role, role_assignment, role_permission;
  IF permission_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved unit-scoped queue and beneficiary identity permissions are required.' USING ERRCODE = '42501';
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
  WHERE user_role.auth_user_id = p_actor_id AND user_role.scope_type = 'unit' AND user_role.unit_id = p_unit_id
    AND user_role.is_approved AND user_role.approved_at <= statement_timestamp() AND user_role.approved_by IS NOT NULL
    AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
  FOR SHARE OF user_role, role_assignment, role_permission;
  IF permission_valid IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Approved unit-scoped queue and beneficiary identity permissions are required.' USING ERRCODE = '42501';
  END IF;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_guard_queue_case_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); active_unit boolean;
BEGIN
  IF TG_OP <> 'INSERT' THEN RAISE EXCEPTION 'Queue cases are immutable.' USING ERRCODE = '42501'; END IF;
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  PERFORM private.sigs_assert_queue_actor_department_scope(actor, NEW.unit_id, NEW.department_id);
  SELECT unit.status = 'active' INTO active_unit FROM public.units AS unit WHERE unit.id = NEW.unit_id FOR SHARE;
  IF active_unit IS DISTINCT FROM true OR NOT EXISTS (
    SELECT 1 FROM public.beneficiaries AS beneficiary
    WHERE beneficiary.id = NEW.beneficiary_id AND beneficiary.origin_unit_id = NEW.unit_id
  ) THEN RAISE EXCEPTION 'Active unit and same-unit beneficiary required.' USING ERRCODE = '23514'; END IF;
  NEW.created_by := actor; NEW.created_at := transaction_timestamp(); RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_guard_queue_passage_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); unit_active boolean; service_active boolean; association_active boolean;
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
  PERFORM private.sigs_assert_queue_actor_department_scope(actor, NEW.unit_id, NEW.department_id);
  SELECT unit.status = 'active', service.status = 'active' INTO unit_active, service_active
  FROM public.units AS unit JOIN public.services AS service ON service.unit_id = unit.id
  WHERE unit.id = NEW.unit_id AND service.id = NEW.service_id FOR SHARE OF unit, service;
  IF TG_OP = 'INSERT' THEN
    SELECT true INTO association_active FROM public.service_departments AS association
    WHERE association.unit_id = NEW.unit_id AND association.service_id = NEW.service_id
      AND association.department_id = NEW.department_id AND association.ended_at IS NULL
    FOR SHARE;
  END IF;
  IF unit_active IS DISTINCT FROM true OR service_active IS NULL
     OR (TG_OP = 'INSERT' AND service_active IS DISTINCT FROM true)
     OR (TG_OP = 'INSERT' AND association_active IS DISTINCT FROM true)
     OR NOT EXISTS (SELECT 1 FROM public.queue_cases AS case_row
       WHERE case_row.id = NEW.case_id AND case_row.unit_id = NEW.unit_id
         AND case_row.department_id = NEW.department_id) THEN
    RAISE EXCEPTION 'Queue passage requires an active unit and exact case scope; new passages require an active service association.' USING ERRCODE = '23514';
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
    IF NOT ((OLD.status = 'waiting' AND NEW.status IN ('called','transferred','withdrawn','cancelled'))
      OR (OLD.status = 'called' AND NEW.status IN ('called','in_service','transferred','withdrawn','cancelled','no_show'))
      OR (OLD.status = 'in_service' AND NEW.status IN ('completed','transferred'))) THEN
      RAISE EXCEPTION 'Invalid queue transition.' USING ERRCODE = '23514';
    END IF;
    NEW.updated_by := actor; NEW.updated_at := transaction_timestamp();
  END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION private.sigs_guard_queue_event_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); event_unit_id uuid; event_department_id uuid;
BEGIN
  IF TG_OP <> 'INSERT' OR actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'Events are append-only and require an AAL2 actor.' USING ERRCODE = '42501';
  END IF;
  SELECT passage.unit_id, passage.department_id INTO event_unit_id, event_department_id
  FROM public.queue_passages AS passage WHERE passage.id = NEW.passage_id FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Queue passage not found.' USING ERRCODE = 'P0002'; END IF;
  PERFORM private.sigs_assert_queue_actor_department_scope(actor, event_unit_id, event_department_id);
  NEW.actor_id := actor; NEW.occurred_at := transaction_timestamp(); RETURN NEW;
END $function$;
