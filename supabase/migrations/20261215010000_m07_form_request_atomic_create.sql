-- Local M07 form-linked request submission candidate. API/table/RPC access
-- remains revoked until institutional approval; no mappings or policies.
ALTER TABLE public.requests
  ALTER COLUMN description DROP NOT NULL,
  ADD COLUMN form_id text NOT NULL,
  ADD COLUMN form_version integer NOT NULL,
  ADD COLUMN referral text,
  ADD COLUMN equipment_requested text,
  ADD CONSTRAINT requests_form_id_check CHECK (form_id IN ('F01','F02','F03','F04','F05','F06','F07','F08')),
  ADD CONSTRAINT requests_form_version_check CHECK (form_version = 1),
  ADD CONSTRAINT requests_referral_nonblank_check CHECK (referral IS NULL OR (referral = btrim(referral) AND referral ~ '[^[:space:]]')),
  ADD CONSTRAINT requests_equipment_form_check CHECK ((form_id = 'F08') = (equipment_requested IS NOT NULL)),
  ADD CONSTRAINT requests_equipment_nonblank_check CHECK (equipment_requested IS NULL OR (equipment_requested = btrim(equipment_requested) AND equipment_requested ~ '[^[:space:]]'));

ALTER TABLE public.request_events DROP CONSTRAINT request_events_status_pair_check;
ALTER TABLE public.request_events ADD CONSTRAINT request_events_status_pair_check CHECK (
  (event_type = 'created' AND previous_status IS NULL AND next_status = 'open')
  OR (event_type = 'status_changed' AND previous_status IS NOT NULL AND next_status IS NOT NULL)
  OR (event_type = 'commented' AND previous_status IS NULL AND next_status IS NULL)
);

CREATE FUNCTION private.sigs_request_create(
  p_unit_id uuid,
  p_beneficiary_id uuid,
  p_form_id text,
  p_form_version integer,
  p_referral text,
  p_equipment_requested text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  actor uuid := auth.uid();
  request_id uuid;
  unit_active boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  IF p_form_id NOT IN ('F01','F02','F03','F04','F05','F06','F07','F08')
     OR p_form_version IS DISTINCT FROM 1
     OR (p_referral IS NOT NULL AND (p_referral = '' OR p_referral <> btrim(p_referral) OR p_referral !~ '[^[:space:]]'))
     OR (p_form_id = 'F08') IS DISTINCT FROM (p_equipment_requested IS NOT NULL)
     OR (p_equipment_requested IS NOT NULL AND (p_equipment_requested = '' OR p_equipment_requested <> btrim(p_equipment_requested) OR p_equipment_requested !~ '[^[:space:]]')) THEN
    RAISE EXCEPTION 'Invalid request form payload.' USING ERRCODE = '23514';
  END IF;
  SELECT status = 'active' INTO unit_active FROM public.units WHERE id = p_unit_id FOR SHARE;
  IF unit_active IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Active request unit required.' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.beneficiaries
    WHERE id = p_beneficiary_id AND origin_unit_id = p_unit_id
  ) THEN
    RAISE EXCEPTION 'Same-unit beneficiary required.' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.requests (
    unit_id, beneficiary_id, form_id, form_version, referral,
    equipment_requested, status, created_by
  ) VALUES (
    p_unit_id, p_beneficiary_id, p_form_id, p_form_version, p_referral,
    p_equipment_requested, 'open', actor
  ) RETURNING id INTO request_id;
  INSERT INTO public.request_events (
    request_id, unit_id, event_type, previous_status, next_status, actor_id
  ) VALUES (request_id, p_unit_id, 'created', NULL, 'open', actor);
  RETURN request_id;
END
$function$;

CREATE FUNCTION public.sigs_request_create(
  p_unit_id uuid,
  p_beneficiary_id uuid,
  p_form_id text,
  p_form_version integer,
  p_referral text,
  p_equipment_requested text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN private.sigs_request_create(
    p_unit_id, p_beneficiary_id, p_form_id, p_form_version, p_referral, p_equipment_requested
  );
END
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_request_create(uuid, uuid, text, integer, text, text)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION public.sigs_request_create(uuid, uuid, text, integer, text, text)
  FROM PUBLIC, anon, authenticated, service_role;
COMMENT ON FUNCTION private.sigs_request_create(uuid, uuid, text, integer, text, text) IS
  'Atomic local M07 request + initial event; inaccessible to API roles pending approval.';
