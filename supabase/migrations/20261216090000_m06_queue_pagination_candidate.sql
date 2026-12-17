-- M06 keyset pagination candidate. This adds no API-role access; the
-- existing read-scope assertion remains required by both wrappers.
CREATE INDEX IF NOT EXISTS queue_passages_department_arrival_cursor_idx
  ON public.queue_passages (unit_id, department_id, arrived_at, id)
  WHERE status IN ('waiting', 'called', 'in_service');

CREATE FUNCTION private.sigs_queue_list_page(
  p_unit_id uuid,
  p_department_id uuid,
  p_after_arrived_at timestamptz,
  p_after_id uuid
)
RETURNS TABLE (
  id uuid, case_id uuid, beneficiary_id uuid, beneficiary_name text,
  service_id uuid, service_name text, service_active boolean,
  service_department_active boolean, status text, version integer, arrived_at timestamptz
)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid();
BEGIN
  IF (p_after_arrived_at IS NULL) <> (p_after_id IS NULL) THEN
    RAISE EXCEPTION 'Queue cursor timestamp and ID must be supplied together.'
      USING ERRCODE = '22023';
  END IF;

  PERFORM private.sigs_assert_queue_read_scope(actor, p_unit_id, p_department_id);
  RETURN QUERY
    SELECT passage.id, passage.case_id, queue_case.beneficiary_id, beneficiary.full_name,
      passage.service_id, service.name, service.status = 'active',
      EXISTS (
        SELECT 1 FROM public.service_departments AS association
        WHERE association.unit_id = passage.unit_id AND association.department_id = passage.department_id
          AND association.service_id = passage.service_id AND association.ended_at IS NULL
      ),
      passage.status, passage.version, passage.arrived_at
    FROM public.queue_passages AS passage
    JOIN public.queue_cases AS queue_case
      ON queue_case.id = passage.case_id AND queue_case.unit_id = passage.unit_id
      AND queue_case.department_id = passage.department_id
    JOIN public.beneficiaries AS beneficiary
      ON beneficiary.id = queue_case.beneficiary_id AND beneficiary.origin_unit_id = passage.unit_id
    JOIN public.services AS service
      ON service.id = passage.service_id AND service.unit_id = passage.unit_id
    WHERE passage.unit_id = p_unit_id AND passage.department_id = p_department_id
      AND passage.status IN ('waiting', 'called', 'in_service')
      AND (
        p_after_arrived_at IS NULL
        OR (passage.arrived_at, passage.id) > (p_after_arrived_at, p_after_id)
      )
    ORDER BY passage.arrived_at, passage.id
    LIMIT 51;
END $function$;

CREATE FUNCTION public.sigs_queue_list_page(
  p_unit_id uuid,
  p_department_id uuid,
  p_after_arrived_at timestamptz,
  p_after_id uuid
)
RETURNS TABLE (
  id uuid, case_id uuid, beneficiary_id uuid, beneficiary_name text,
  service_id uuid, service_name text, service_active boolean,
  service_department_active boolean, status text, version integer, arrived_at timestamptz
)
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $function$
  SELECT * FROM private.sigs_queue_list_page(
    p_unit_id, p_department_id, p_after_arrived_at, p_after_id
  )
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION
  private.sigs_queue_list_page(uuid, uuid, timestamptz, uuid),
  public.sigs_queue_list_page(uuid, uuid, timestamptz, uuid)
  FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON FUNCTION public.sigs_queue_list_page(uuid, uuid, timestamptz, uuid)
  IS 'Closed M06 keyset pagination candidate; API-role execution remains revoked pending institutional approval.';
