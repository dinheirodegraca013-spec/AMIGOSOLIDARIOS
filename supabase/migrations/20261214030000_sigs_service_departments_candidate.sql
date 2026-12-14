-- Local M02 candidate: explicit service-to-department association periods.
-- No seed associations, role mappings, policies, or API privileges are granted.

ALTER TABLE public.services
  ADD CONSTRAINT services_unit_identity_unique UNIQUE (id, unit_id);

INSERT INTO public.permissions (code, description)
VALUES (
  'config.services.departments.manage',
  'Unhomologated M02 candidate: manage service-to-department associations explicitly; no role assignment or access is granted.'
);

CREATE TABLE public.service_departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL,
  service_id uuid NOT NULL,
  department_id uuid NOT NULL,
  version integer NOT NULL DEFAULT 1,
  assigned_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  assigned_by uuid NOT NULL REFERENCES auth.users (id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  ended_at timestamptz,
  ended_by uuid REFERENCES auth.users (id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT service_departments_unit_fkey FOREIGN KEY (unit_id)
    REFERENCES public.units (id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT service_departments_service_scope_fkey FOREIGN KEY (service_id, unit_id)
    REFERENCES public.services (id, unit_id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT service_departments_department_scope_fkey FOREIGN KEY (department_id, unit_id)
    REFERENCES public.departments (id, unit_id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT service_departments_version_positive_check CHECK (version > 0),
  CONSTRAINT service_departments_end_pair_check CHECK (
    (ended_at IS NULL AND ended_by IS NULL) OR (ended_at IS NOT NULL AND ended_by IS NOT NULL)
  ),
  CONSTRAINT service_departments_end_after_assignment_check CHECK (
    ended_at IS NULL OR ended_at >= assigned_at
  )
);

CREATE UNIQUE INDEX service_departments_one_active_tuple_unique
  ON public.service_departments (unit_id, service_id, department_id)
  WHERE ended_at IS NULL;
CREATE INDEX service_departments_service_active_idx
  ON public.service_departments (unit_id, service_id, department_id)
  WHERE ended_at IS NULL;

COMMENT ON TABLE public.service_departments IS
  'Local M02 service-to-department association candidate. Period history is retained; no seed or operational access is provided.';
COMMENT ON COLUMN public.service_departments.version IS
  'Starts at one and increments once when the active period is ended; use for compare-and-swap updates.';

CREATE FUNCTION private.sigs_guard_service_department_write()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor_id uuid := auth.uid();
  unit_active boolean;
  service_active boolean;
  department_active boolean;
BEGIN
  IF TG_OP IN ('DELETE', 'TRUNCATE') THEN
    RAISE EXCEPTION 'Service-department association history cannot be deleted.'
      USING ERRCODE = '42501';
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF actor_id IS NULL THEN
      RAISE EXCEPTION 'Authenticated actor required for service-department association.'
        USING ERRCODE = '42501';
    END IF;
    SELECT status = 'active' INTO unit_active
      FROM public.units WHERE id = NEW.unit_id FOR SHARE;
    SELECT status = 'active' INTO service_active
      FROM public.services WHERE id = NEW.service_id AND unit_id = NEW.unit_id FOR SHARE;
    SELECT status = 'active' INTO department_active
      FROM public.departments WHERE id = NEW.department_id AND unit_id = NEW.unit_id FOR SHARE;
    IF unit_active IS DISTINCT FROM true OR service_active IS DISTINCT FROM true
       OR department_active IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Association requires an active unit, service, and department in the same unit.'
        USING ERRCODE = '23514';
    END IF;
    NEW.id := gen_random_uuid();
    NEW.version := 1;
    NEW.assigned_at := transaction_timestamp();
    NEW.assigned_by := actor_id;
    NEW.ended_at := NULL;
    NEW.ended_by := NULL;
    RETURN NEW;
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
     OR NEW.service_id IS DISTINCT FROM OLD.service_id
     OR NEW.department_id IS DISTINCT FROM OLD.department_id
     OR NEW.assigned_at IS DISTINCT FROM OLD.assigned_at
     OR NEW.assigned_by IS DISTINCT FROM OLD.assigned_by THEN
    RAISE EXCEPTION 'Association identity, scope, and assignment provenance are immutable.'
      USING ERRCODE = '42501';
  END IF;
  IF OLD.ended_at IS NOT NULL OR OLD.ended_by IS NOT NULL THEN
    RAISE EXCEPTION 'An ended service-department association is immutable.'
      USING ERRCODE = '42501';
  END IF;
  IF NEW.ended_at IS NULL OR NEW.ended_by IS NULL THEN
    RAISE EXCEPTION 'An active association may only be ended.'
      USING ERRCODE = '23514';
  END IF;
  IF actor_id IS NULL THEN
    RAISE EXCEPTION 'Authenticated actor required to end service-department association.'
      USING ERRCODE = '42501';
  END IF;
  NEW.version := OLD.version + 1;
  NEW.ended_at := transaction_timestamp();
  NEW.ended_by := actor_id;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER service_departments_guard_write
  BEFORE INSERT OR UPDATE OR DELETE ON public.service_departments
  FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_service_department_write();
CREATE TRIGGER service_departments_block_truncate
  BEFORE TRUNCATE ON public.service_departments
  FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_guard_service_department_write();

ALTER TABLE public.service_departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_departments FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE public.service_departments
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_guard_service_department_write()
  FROM PUBLIC, anon, authenticated, service_role;
