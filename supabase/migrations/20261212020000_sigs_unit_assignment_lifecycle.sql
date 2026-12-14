-- Enforce assignment authorship and period transitions in the database.
-- RLS and Data API grants remain unchanged and closed.

CREATE FUNCTION public.prepare_unit_assignment_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  unit_status text;
  actor_id uuid := auth.uid();
BEGIN
  IF actor_id IS NULL THEN
    RAISE EXCEPTION 'an authenticated actor is required to create an assignment'
      USING ERRCODE = '42501';
  END IF;

  SELECT unit.status
    INTO unit_status
    FROM public.units AS unit
    WHERE unit.id = NEW.unit_id
    FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'the assignment unit does not exist'
      USING ERRCODE = '23503';
  END IF;

  IF unit_status <> 'active' THEN
    RAISE EXCEPTION 'assignments can only be created for active units'
      USING ERRCODE = '23514';
  END IF;

  NEW.assignment_id := gen_random_uuid();
  NEW.assigned_at := clock_timestamp();
  NEW.assigned_by := actor_id;
  NEW.ended_at := NULL;
  NEW.ended_by := NULL;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER user_unit_assignments_prepare_insert
BEFORE INSERT ON public.user_unit_assignments
FOR EACH ROW
EXECUTE FUNCTION public.prepare_unit_assignment_insert();

CREATE FUNCTION public.enforce_unit_assignment_period_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor_id uuid := auth.uid();
BEGIN
  IF NEW.assignment_id IS DISTINCT FROM OLD.assignment_id
     OR NEW.auth_user_id IS DISTINCT FROM OLD.auth_user_id
     OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
     OR NEW.assigned_at IS DISTINCT FROM OLD.assigned_at
     OR NEW.assigned_by IS DISTINCT FROM OLD.assigned_by THEN
    RAISE EXCEPTION 'assignment identity and authorship are immutable'
      USING ERRCODE = '23514';
  END IF;

  IF OLD.ended_at IS NOT NULL OR OLD.ended_by IS NOT NULL THEN
    IF NEW.ended_at IS DISTINCT FROM OLD.ended_at
       OR NEW.ended_by IS DISTINCT FROM OLD.ended_by THEN
      RAISE EXCEPTION 'an ended assignment period is immutable'
        USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.ended_at IS NOT NULL OR NEW.ended_by IS NOT NULL THEN
    IF actor_id IS NULL THEN
      RAISE EXCEPTION 'an authenticated actor is required to end an assignment'
        USING ERRCODE = '42501';
    END IF;
    NEW.ended_at := clock_timestamp();
    NEW.ended_by := actor_id;
  ELSE
    NEW.ended_at := NULL;
    NEW.ended_by := NULL;
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER user_unit_assignments_enforce_period_update
BEFORE UPDATE ON public.user_unit_assignments
FOR EACH ROW
EXECUTE FUNCTION public.enforce_unit_assignment_period_update();

CREATE FUNCTION public.end_unit_assignments_on_inactivation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor_id uuid := auth.uid();
BEGIN
  IF NEW.status = 'inactive' AND OLD.status IS DISTINCT FROM NEW.status THEN
    IF actor_id IS NULL AND EXISTS (
      SELECT 1
      FROM public.user_unit_assignments AS assignment
      WHERE assignment.unit_id = NEW.id
        AND assignment.ended_at IS NULL
    ) THEN
      RAISE EXCEPTION 'an authenticated actor is required to inactivate a unit with active assignments'
        USING ERRCODE = '42501';
    END IF;

    UPDATE public.user_unit_assignments AS assignment
       SET ended_at = clock_timestamp(),
           ended_by = actor_id
     WHERE assignment.unit_id = NEW.id
       AND assignment.ended_at IS NULL;
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER units_end_assignments_on_inactivation
AFTER UPDATE OF status ON public.units
FOR EACH ROW
EXECUTE FUNCTION public.end_unit_assignments_on_inactivation();

REVOKE EXECUTE ON FUNCTION public.prepare_unit_assignment_insert()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.enforce_unit_assignment_period_update()
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.end_unit_assignments_on_inactivation()
  FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON FUNCTION public.prepare_unit_assignment_insert() IS
  'Derives assignment identity, start time, and author from the authenticated actor; only active units accept assignments.';
COMMENT ON FUNCTION public.enforce_unit_assignment_period_update() IS
  'Prevents assignment identity or authorship changes and permits only one-way, actor-attributed ending.';
COMMENT ON FUNCTION public.end_unit_assignments_on_inactivation() IS
  'Atomically closes all active assignment periods when a unit is inactivated.';
