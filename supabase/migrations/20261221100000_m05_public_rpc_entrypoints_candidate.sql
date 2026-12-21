-- Public PostgREST entry points for the fail-closed M05 reception RPCs.
-- The wrappers remain non-executable by API roles until an authorized local
-- or institutional grant is applied. They preserve the private functions'
-- AAL2, active-unit, and approved-permission checks.
CREATE FUNCTION public.sigs_reception_visit_create(
  p_unit_id uuid,
  p_beneficiary_id uuid
)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT private.sigs_reception_visit_create(p_unit_id, p_beneficiary_id)
$function$;

CREATE FUNCTION public.sigs_reception_visit_checkout(
  p_visit_id uuid,
  p_unit_id uuid
)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT private.sigs_reception_visit_checkout(p_visit_id, p_unit_id)
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION
  public.sigs_reception_visit_create(uuid, uuid),
  public.sigs_reception_visit_checkout(uuid, uuid)
FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON FUNCTION public.sigs_reception_visit_create(uuid, uuid) IS
  'Fail-closed PostgREST entry point for the local M05 check-in candidate; API grants remain withheld.';
COMMENT ON FUNCTION public.sigs_reception_visit_checkout(uuid, uuid) IS
  'Fail-closed PostgREST entry point for the local M05 check-out candidate; API grants remain withheld.';

