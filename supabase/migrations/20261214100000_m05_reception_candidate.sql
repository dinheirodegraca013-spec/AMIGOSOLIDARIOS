-- Exploratory, local-only M05 visit candidate. Institutional exception rules
-- (forgotten checkout, withdrawal, interruption, no-service and time correction)
-- remain unapproved, so this schema implements only explicit check-in/out.
INSERT INTO public.permissions (code, description) VALUES
  ('reception.visits.read', 'Unhomologated M05 unit-scoped visit read capability; grants no access.'),
  ('reception.visits.manage', 'Unhomologated M05 unit-scoped visit management capability; grants no access.');

CREATE TABLE public.reception_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.units(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  beneficiary_id uuid NOT NULL REFERENCES public.beneficiaries(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  checked_in_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  checked_out_at timestamptz,
  version integer NOT NULL DEFAULT 1,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  updated_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT reception_visits_version_check CHECK (version > 0),
  CONSTRAINT reception_visits_exit_after_entry_check CHECK (checked_out_at IS NULL OR checked_out_at >= checked_in_at),
  CONSTRAINT reception_visits_id_unit_unique UNIQUE (id, unit_id)
);
CREATE INDEX reception_visits_unit_open_idx ON public.reception_visits(unit_id, checked_in_at, id) WHERE checked_out_at IS NULL;

CREATE TABLE public.reception_visit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  visit_id uuid NOT NULL,
  unit_id uuid NOT NULL REFERENCES public.units(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (event_type IN ('check_in','check_out')),
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  occurred_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  FOREIGN KEY (visit_id, unit_id) REFERENCES public.reception_visits(id, unit_id) ON UPDATE RESTRICT ON DELETE RESTRICT
);
CREATE INDEX reception_visit_events_visit_time_idx ON public.reception_visit_events(visit_id, occurred_at, id);

CREATE FUNCTION private.sigs_guard_reception_visit_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); active_unit boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Visit deletion is prohibited.' USING ERRCODE = '42501'; END IF;
  PERFORM private.sigs_assert_reception_visit_manager(NEW.unit_id);
  SELECT u.status = 'active' INTO active_unit FROM public.units u WHERE u.id = NEW.unit_id FOR SHARE;
  IF active_unit IS DISTINCT FROM true OR NOT EXISTS (
    SELECT 1 FROM public.beneficiaries b WHERE b.id = NEW.beneficiary_id AND b.origin_unit_id = NEW.unit_id
  ) THEN RAISE EXCEPTION 'Active unit and same-unit beneficiary required.' USING ERRCODE = '23514'; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.checked_out_at IS NOT NULL OR NEW.version <> 1 THEN RAISE EXCEPTION 'A visit starts at check-in.' USING ERRCODE = '23514'; END IF;
    NEW.id := gen_random_uuid(); NEW.checked_in_at := transaction_timestamp(); NEW.created_at := NEW.checked_in_at;
    NEW.updated_at := NEW.checked_in_at; NEW.created_by := actor; NEW.updated_by := actor;
    RETURN NEW;
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
    OR NEW.beneficiary_id IS DISTINCT FROM OLD.beneficiary_id OR NEW.checked_in_at IS DISTINCT FROM OLD.checked_in_at
    OR NEW.created_by IS DISTINCT FROM OLD.created_by OR NEW.created_at IS DISTINCT FROM OLD.created_at
    OR OLD.checked_out_at IS NOT NULL OR NEW.version <> OLD.version + 1 THEN
    RAISE EXCEPTION 'Only one check-out is permitted; visit identity and check-in are immutable.' USING ERRCODE = '23514';
  END IF;
  NEW.checked_out_at := transaction_timestamp(); NEW.updated_at := NEW.checked_out_at; NEW.updated_by := actor;
  RETURN NEW;
END $function$;

CREATE FUNCTION private.sigs_guard_reception_visit_event()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN
  IF TG_OP <> 'INSERT' OR auth.uid() IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'Events are append-only and require an AAL2 actor.' USING ERRCODE = '42501';
  END IF;
  PERFORM private.sigs_assert_reception_visit_manager(NEW.unit_id);
  NEW.actor_id := auth.uid(); NEW.occurred_at := transaction_timestamp(); RETURN NEW;
END $function$;

CREATE FUNCTION private.sigs_block_reception_visit_event_mutation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN RAISE EXCEPTION 'Visit history is append-only.' USING ERRCODE = '42501'; END $function$;

CREATE FUNCTION private.sigs_assert_reception_visit_manager(p_unit_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid();
BEGIN
  IF actor IS NULL OR (auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  PERFORM 1 FROM public.units AS unit
  JOIN public.user_unit_assignments AS assignment
    ON assignment.unit_id = unit.id AND assignment.auth_user_id = actor
   AND assignment.assigned_at <= statement_timestamp()
   AND (assignment.ended_at IS NULL OR assignment.ended_at > statement_timestamp())
  WHERE unit.id = p_unit_id AND unit.status = 'active'
  FOR SHARE OF unit, assignment;
  IF NOT FOUND THEN RAISE EXCEPTION 'An active unit assignment is required.' USING ERRCODE = '42501'; END IF;

  PERFORM 1 FROM public.user_roles AS user_role
  JOIN public.user_unit_assignments AS role_assignment
    ON role_assignment.assignment_id = user_role.unit_assignment_id
   AND role_assignment.auth_user_id = actor AND role_assignment.unit_id = p_unit_id
   AND role_assignment.assigned_at <= statement_timestamp()
   AND (role_assignment.ended_at IS NULL OR role_assignment.ended_at > statement_timestamp())
  JOIN public.role_permissions AS permission
    ON permission.role_code = user_role.role_code
   AND permission.scope_type = 'unit' AND permission.unit_id = p_unit_id
   AND permission.permission_code = 'reception.visits.manage'
   AND permission.is_approved AND permission.approved_at IS NOT NULL
   AND permission.approved_at <= statement_timestamp() AND permission.approved_by IS NOT NULL
  WHERE user_role.auth_user_id = actor AND user_role.scope_type = 'unit'
    AND user_role.unit_id = p_unit_id AND user_role.is_approved
    AND user_role.approved_at IS NOT NULL AND user_role.approved_at <= statement_timestamp()
    AND user_role.approved_by IS NOT NULL AND user_role.valid_from <= statement_timestamp()
    AND (user_role.valid_until IS NULL OR user_role.valid_until > statement_timestamp())
  LIMIT 1 FOR SHARE OF user_role, role_assignment, permission;
  IF NOT FOUND THEN RAISE EXCEPTION 'Approved unit-scoped reception visit permission is required.' USING ERRCODE = '42501'; END IF;
END $function$;

CREATE FUNCTION private.sigs_reception_visit_create(p_unit_id uuid, p_beneficiary_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE visit_id uuid; actor uuid := auth.uid();
BEGIN
  PERFORM private.sigs_assert_reception_visit_manager(p_unit_id);
  INSERT INTO public.reception_visits(unit_id, beneficiary_id, created_by, updated_by)
    VALUES (p_unit_id, p_beneficiary_id, actor, actor) RETURNING id INTO visit_id;
  INSERT INTO public.reception_visit_events(visit_id, unit_id, event_type, actor_id)
    VALUES (visit_id, p_unit_id, 'check_in', actor);
  RETURN visit_id;
END $function$;

CREATE FUNCTION private.sigs_reception_visit_checkout(p_visit_id uuid, p_unit_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE visit_row public.reception_visits%ROWTYPE; actor uuid := auth.uid();
BEGIN
  PERFORM private.sigs_assert_reception_visit_manager(p_unit_id);
  SELECT * INTO visit_row FROM public.reception_visits WHERE id = p_visit_id AND unit_id = p_unit_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Visit not found.' USING ERRCODE = 'P0002'; END IF;
  IF visit_row.checked_out_at IS NOT NULL THEN RAISE EXCEPTION 'Visit already checked out.' USING ERRCODE = '23514'; END IF;
  UPDATE public.reception_visits SET checked_out_at = transaction_timestamp(), version = version + 1
    WHERE id = p_visit_id AND unit_id = p_unit_id;
  INSERT INTO public.reception_visit_events(visit_id, unit_id, event_type, actor_id)
    VALUES (p_visit_id, p_unit_id, 'check_out', actor);
  RETURN p_visit_id;
END $function$;

CREATE TRIGGER reception_visits_guard_write BEFORE INSERT OR UPDATE OR DELETE ON public.reception_visits FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_reception_visit_write();
CREATE TRIGGER reception_visit_events_guard_insert BEFORE INSERT ON public.reception_visit_events FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_reception_visit_event();
CREATE TRIGGER reception_visit_events_block_mutation BEFORE UPDATE OR DELETE ON public.reception_visit_events FOR EACH ROW EXECUTE FUNCTION private.sigs_block_reception_visit_event_mutation();
CREATE TRIGGER reception_visits_block_truncate BEFORE TRUNCATE ON public.reception_visits FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_reception_visit_event_mutation();
CREATE TRIGGER reception_visit_events_block_truncate BEFORE TRUNCATE ON public.reception_visit_events FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_reception_visit_event_mutation();

ALTER TABLE public.reception_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reception_visits FORCE ROW LEVEL SECURITY;
ALTER TABLE public.reception_visit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reception_visit_events FORCE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.reception_visits, public.reception_visit_events FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON SEQUENCE public.reception_visit_events_id_seq FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_guard_reception_visit_write(), private.sigs_guard_reception_visit_event(), private.sigs_block_reception_visit_event_mutation(), private.sigs_assert_reception_visit_manager(uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_reception_visit_create(uuid,uuid), private.sigs_reception_visit_checkout(uuid,uuid) FROM PUBLIC, anon, authenticated, service_role;
COMMENT ON TABLE public.reception_visits IS 'Local-only M05 check-in/out candidate; unit scoped and inaccessible to API roles pending approval.';
COMMENT ON TABLE public.reception_visit_events IS 'Append-only local M05 check-in/out history; unapproved exception and correction types are intentionally absent.';
