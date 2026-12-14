-- M01 local candidate: department catalog and explicit department membership history.
-- No seed data, policies, grants, or client write path are provided.

ALTER TABLE public.user_unit_assignments
  ADD CONSTRAINT user_unit_assignments_period_scope_unique
  UNIQUE (assignment_id, auth_user_id, unit_id);

CREATE TABLE public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.units(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  version integer NOT NULL DEFAULT 1,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  updated_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT departments_unit_identity_unique UNIQUE (id, unit_id),
  CONSTRAINT departments_name_nonblank_check CHECK (
    name = btrim(name) AND name ~ '[^[:space:]]' AND name !~ '^[[:space:]]|[[:space:]]$'
  ),
  CONSTRAINT departments_status_check CHECK (status IN ('active', 'inactive')),
  CONSTRAINT departments_version_positive_check CHECK (version > 0)
);

CREATE TABLE public.department_versions (
  department_id uuid NOT NULL,
  unit_id uuid NOT NULL REFERENCES public.units(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  previous_version integer,
  version integer NOT NULL,
  name text NOT NULL,
  status text NOT NULL,
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  changed_at timestamptz NOT NULL,
  CONSTRAINT department_versions_pkey PRIMARY KEY (department_id, version),
  CONSTRAINT department_versions_department_scope_fkey FOREIGN KEY (department_id, unit_id)
    REFERENCES public.departments(id, unit_id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT department_versions_previous_version_check CHECK (
    (version = 1 AND previous_version IS NULL) OR (version > 1 AND previous_version = version - 1)
  ),
  CONSTRAINT department_versions_version_positive_check CHECK (version > 0),
  CONSTRAINT department_versions_name_nonblank_check CHECK (
    name = btrim(name) AND name ~ '[^[:space:]]' AND name !~ '^[[:space:]]|[[:space:]]$'
  ),
  CONSTRAINT department_versions_status_check CHECK (status IN ('active', 'inactive'))
);

CREATE TABLE public.user_department_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  unit_id uuid NOT NULL,
  department_id uuid NOT NULL,
  unit_assignment_id uuid NOT NULL,
  valid_from timestamptz NOT NULL DEFAULT transaction_timestamp(),
  valid_until timestamptz,
  assigned_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  ended_by uuid REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT user_department_assignments_unit_fkey FOREIGN KEY (unit_id)
    REFERENCES public.units(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT user_department_assignments_department_scope_fkey FOREIGN KEY (department_id, unit_id)
    REFERENCES public.departments(id, unit_id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT user_department_assignments_unit_period_scope_fkey FOREIGN KEY (unit_assignment_id, auth_user_id, unit_id)
    REFERENCES public.user_unit_assignments(assignment_id, auth_user_id, unit_id)
    ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT user_department_assignments_end_pair_check CHECK (
    (valid_until IS NULL AND ended_by IS NULL) OR (valid_until IS NOT NULL AND ended_by IS NOT NULL)
  ),
  CONSTRAINT user_department_assignments_end_after_start_check CHECK (valid_until IS NULL OR valid_until >= valid_from)
);

CREATE INDEX departments_unit_status_idx ON public.departments (unit_id, status);
CREATE INDEX department_versions_unit_id_idx ON public.department_versions (unit_id);
CREATE INDEX user_department_assignments_unit_id_idx ON public.user_department_assignments (unit_id);
CREATE INDEX user_department_assignments_department_scope_idx ON public.user_department_assignments (department_id, unit_id);
CREATE INDEX user_department_assignments_unit_period_scope_idx ON public.user_department_assignments (unit_assignment_id, auth_user_id, unit_id);
CREATE UNIQUE INDEX user_department_assignments_one_active_period_unique
  ON public.user_department_assignments (unit_assignment_id, department_id)
  WHERE valid_until IS NULL;

COMMENT ON TABLE public.departments IS
  'Local M01 department candidate. Unit-scoped draft labels with versioned history; no seed or operational access.';
COMMENT ON TABLE public.department_versions IS
  'Append-only department snapshots with unit scope, actor, and database timestamp.';
COMMENT ON TABLE public.user_department_assignments IS
  'Explicit department memberships tied to one exact user-unit assignment period; no seed or API write access.';

CREATE FUNCTION private.sigs_guard_department_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE
  actor_id uuid := auth.uid();
  parent_status text;
BEGIN
  IF actor_id IS NULL THEN
    RAISE EXCEPTION 'Authenticated actor required for department changes.' USING ERRCODE = '42501';
  END IF;
  IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
    RAISE EXCEPTION 'Physical department deletion is prohibited.' USING ERRCODE = '42501';
  END IF;
  SELECT status INTO parent_status FROM public.units WHERE id = NEW.unit_id FOR UPDATE;
  IF parent_status IS DISTINCT FROM 'active' THEN
    RAISE EXCEPTION 'Department changes require an active unit.' USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.version := 1;
    NEW.created_by := actor_id;
    NEW.updated_by := actor_id;
    NEW.created_at := transaction_timestamp();
    NEW.updated_at := NEW.created_at;
    RETURN NEW;
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
     OR NEW.created_by IS DISTINCT FROM OLD.created_by OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Department identity, scope, and creation provenance are immutable.' USING ERRCODE = '42501';
  END IF;
  NEW.version := OLD.version + 1;
  NEW.updated_by := actor_id;
  NEW.updated_at := transaction_timestamp();
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.sigs_record_department_version()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN
  INSERT INTO public.department_versions
    (department_id, unit_id, previous_version, version, name, status, actor_id, changed_at)
  VALUES (NEW.id, NEW.unit_id, CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE OLD.version END,
    NEW.version, NEW.name, NEW.status, NEW.updated_by, NEW.updated_at);
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.sigs_block_department_version_mutation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN
  RAISE EXCEPTION 'Department history is append-only.' USING ERRCODE = '42501';
END;
$function$;

CREATE FUNCTION private.sigs_guard_department_assignment_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE
  actor_id uuid := auth.uid();
  unit_period_active boolean;
  department_active boolean;
BEGIN
  IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
    RAISE EXCEPTION 'Department assignment history cannot be deleted.' USING ERRCODE = '42501';
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF actor_id IS NULL THEN
      RAISE EXCEPTION 'Authenticated actor required for department assignment.' USING ERRCODE = '42501';
    END IF;
    SELECT (assignment.ended_at IS NULL AND unit.status = 'active') INTO unit_period_active
      FROM public.user_unit_assignments assignment
      JOIN public.units unit ON unit.id = assignment.unit_id
      WHERE assignment.assignment_id = NEW.unit_assignment_id
        AND assignment.auth_user_id = NEW.auth_user_id AND assignment.unit_id = NEW.unit_id
      FOR UPDATE OF assignment, unit;
    SELECT department.status = 'active' AND unit.status = 'active' INTO department_active
      FROM public.departments department JOIN public.units unit ON unit.id = department.unit_id
      WHERE department.id = NEW.department_id AND department.unit_id = NEW.unit_id
      FOR UPDATE OF department, unit;
    IF unit_period_active IS DISTINCT FROM true OR department_active IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Assignment requires an active exact unit period and department.' USING ERRCODE = '23514';
    END IF;
    NEW.id := gen_random_uuid();
    NEW.valid_from := transaction_timestamp();
    NEW.valid_until := NULL;
    NEW.assigned_by := actor_id;
    NEW.ended_by := NULL;
    RETURN NEW;
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.auth_user_id IS DISTINCT FROM OLD.auth_user_id
     OR NEW.unit_id IS DISTINCT FROM OLD.unit_id OR NEW.department_id IS DISTINCT FROM OLD.department_id
     OR NEW.unit_assignment_id IS DISTINCT FROM OLD.unit_assignment_id
     OR NEW.valid_from IS DISTINCT FROM OLD.valid_from OR NEW.assigned_by IS DISTINCT FROM OLD.assigned_by THEN
    RAISE EXCEPTION 'Department assignment identity and authorship are immutable.' USING ERRCODE = '23514';
  END IF;
  IF OLD.valid_until IS NOT NULL OR OLD.ended_by IS NOT NULL THEN
    IF NEW.valid_until IS DISTINCT FROM OLD.valid_until OR NEW.ended_by IS DISTINCT FROM OLD.ended_by THEN
      RAISE EXCEPTION 'An ended department assignment is immutable.' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
  END IF;
  IF NEW.valid_until IS NOT NULL OR NEW.ended_by IS NOT NULL THEN
    IF actor_id IS NULL THEN
      RAISE EXCEPTION 'Authenticated actor required to end department assignment.' USING ERRCODE = '42501';
    END IF;
    NEW.valid_until := transaction_timestamp();
    NEW.ended_by := actor_id;
  ELSE
    NEW.valid_until := NULL;
    NEW.ended_by := NULL;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.sigs_end_department_assignments_on_inactivation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor_id uuid := auth.uid();
BEGIN
  IF NEW.status = 'inactive' AND OLD.status IS DISTINCT FROM NEW.status THEN
    IF actor_id IS NULL AND EXISTS (
      SELECT 1 FROM public.user_department_assignments WHERE department_id = NEW.id AND valid_until IS NULL
    ) THEN
      RAISE EXCEPTION 'Authenticated actor required to inactivate a department with active assignments.' USING ERRCODE = '42501';
    END IF;
    UPDATE public.user_department_assignments SET valid_until = transaction_timestamp(), ended_by = actor_id
      WHERE department_id = NEW.id AND valid_until IS NULL;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE FUNCTION private.sigs_end_department_assignments_on_unit_inactivation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor_id uuid := auth.uid();
BEGIN
  IF NEW.status = 'inactive' AND OLD.status IS DISTINCT FROM NEW.status THEN
    IF actor_id IS NULL AND EXISTS (
      SELECT 1 FROM public.user_department_assignments WHERE unit_id = NEW.id AND valid_until IS NULL
    ) THEN
      RAISE EXCEPTION 'Authenticated actor required to inactivate a unit with active department assignments.' USING ERRCODE = '42501';
    END IF;
    UPDATE public.user_department_assignments SET valid_until = transaction_timestamp(), ended_by = actor_id
      WHERE unit_id = NEW.id AND valid_until IS NULL;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER departments_guard_write BEFORE INSERT OR UPDATE OR DELETE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_department_write();
CREATE TRIGGER departments_block_truncate BEFORE TRUNCATE ON public.departments
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_guard_department_write();
CREATE TRIGGER departments_record_version AFTER INSERT OR UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION private.sigs_record_department_version();
CREATE TRIGGER department_versions_block_mutation BEFORE UPDATE OR DELETE ON public.department_versions
  FOR EACH ROW EXECUTE FUNCTION private.sigs_block_department_version_mutation();
CREATE TRIGGER department_versions_block_truncate BEFORE TRUNCATE ON public.department_versions
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_department_version_mutation();
CREATE TRIGGER user_department_assignments_guard_write BEFORE INSERT OR UPDATE OR DELETE ON public.user_department_assignments
  FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_department_assignment_write();
CREATE TRIGGER user_department_assignments_block_truncate BEFORE TRUNCATE ON public.user_department_assignments
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_guard_department_assignment_write();
CREATE TRIGGER departments_end_assignments_on_inactivation AFTER UPDATE OF status ON public.departments
  FOR EACH ROW EXECUTE FUNCTION private.sigs_end_department_assignments_on_inactivation();
CREATE TRIGGER units_end_department_assignments_on_inactivation AFTER UPDATE OF status ON public.units
  FOR EACH ROW EXECUTE FUNCTION private.sigs_end_department_assignments_on_unit_inactivation();

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments FORCE ROW LEVEL SECURITY;
ALTER TABLE public.department_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_versions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.user_department_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_department_assignments FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE public.departments, public.department_versions, public.user_department_assignments
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_guard_department_write(),
  private.sigs_record_department_version(), private.sigs_block_department_version_mutation(),
  private.sigs_guard_department_assignment_write(), private.sigs_end_department_assignments_on_inactivation(),
  private.sigs_end_department_assignments_on_unit_inactivation()
  FROM PUBLIC, anon, authenticated, service_role;
