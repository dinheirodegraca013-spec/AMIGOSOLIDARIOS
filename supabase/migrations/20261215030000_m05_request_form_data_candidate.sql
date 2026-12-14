-- Local-only extension: persist only currently visible, non-restricted form
-- fields with each request. Form data access remains closed by existing RLS.

CREATE FUNCTION private.sigs_valid_request_form_data(p_form_id text, p_data jsonb)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
SET search_path = ''
AS $function$
DECLARE item record;
BEGIN
  IF jsonb_typeof(p_data) IS DISTINCT FROM 'object' THEN RETURN false; END IF;
  IF (SELECT count(*) FROM jsonb_object_keys(p_data)) > 6 THEN RETURN false; END IF;
  FOR item IN SELECT key, value FROM jsonb_each(p_data) LOOP
    IF jsonb_typeof(item.value) IS DISTINCT FROM 'string'
      OR length(item.value #>> '{}') NOT BETWEEN 1 AND 500
      OR item.value #>> '{}' <> btrim(item.value #>> '{}')
      OR item.value #>> '{}' !~ '[^[:space:]]' THEN RETURN false;
    END IF;
    IF NOT (
      (p_form_id IN ('F01','F02','F03','F04','F05','F06','F07') AND item.key IN ('address','neighborhood','birthDate','phone'))
      OR (p_form_id IN ('F02','F04','F05','F06','F07') AND item.key = 'postalCode')
      OR (p_form_id IN ('F04','F05','F06','F07') AND item.key = 'professional')
    ) THEN RETURN false; END IF;
    IF item.key = 'birthDate' AND item.value #>> '{}' !~ '^\d{4}-\d{2}-\d{2}$' THEN
      RETURN false;
    END IF;
  END LOOP;
  RETURN true;
END
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_valid_request_form_data(text,jsonb)
  FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION private.sigs_request_create(
  p_unit_id uuid, p_beneficiary_id uuid, p_form_id text, p_form_version integer,
  p_referral text, p_equipment_requested text, p_form_data jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE actor uuid := auth.uid(); request_id uuid; unit_active boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  IF p_form_id NOT IN ('F01','F02','F03','F04','F05','F06','F07','F08')
     OR p_form_version IS DISTINCT FROM 1
     OR (p_referral IS NOT NULL AND (p_referral = '' OR p_referral <> btrim(p_referral) OR p_referral !~ '[^[:space:]]'))
     OR (p_form_id = 'F08') IS DISTINCT FROM (p_equipment_requested IS NOT NULL)
     OR (p_equipment_requested IS NOT NULL AND (p_equipment_requested = '' OR p_equipment_requested <> btrim(p_equipment_requested) OR p_equipment_requested !~ '[^[:space:]]'))
     OR NOT private.sigs_valid_request_form_data(p_form_id, p_form_data) THEN
    RAISE EXCEPTION 'Invalid request form payload.' USING ERRCODE = '23514';
  END IF;
  SELECT status = 'active' INTO unit_active FROM public.units WHERE id = p_unit_id FOR SHARE;
  IF unit_active IS DISTINCT FROM true THEN RAISE EXCEPTION 'Active request unit required.' USING ERRCODE = '42501'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.beneficiaries WHERE id = p_beneficiary_id AND origin_unit_id = p_unit_id) THEN
    RAISE EXCEPTION 'Same-unit beneficiary required.' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.requests (
    unit_id, beneficiary_id, form_id, form_version, referral,
    equipment_requested, form_data, status, created_by
  ) VALUES (
    p_unit_id, p_beneficiary_id, p_form_id, p_form_version, p_referral,
    p_equipment_requested, p_form_data, 'open', actor
  ) RETURNING id INTO request_id;
  INSERT INTO public.request_events (
    request_id, unit_id, event_type, previous_status, next_status, actor_id
  ) VALUES (request_id, p_unit_id, 'created', NULL, 'open', actor);
  RETURN request_id;
END
$function$;

CREATE OR REPLACE FUNCTION public.sigs_request_create(
  p_unit_id uuid, p_beneficiary_id uuid, p_form_id text, p_form_version integer,
  p_referral text, p_equipment_requested text, p_form_data jsonb
)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT private.sigs_request_create(
    p_unit_id, p_beneficiary_id, p_form_id, p_form_version, p_referral,
    p_equipment_requested, p_form_data
  )
$function$;

ALTER TABLE public.requests
  ADD COLUMN form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD CONSTRAINT requests_form_data_valid_check
    CHECK (private.sigs_valid_request_form_data(form_id, form_data));

-- Keep the existing six-argument API shape working for candidate SQL tests;
-- the new API path supplies form_data through the seven-argument wrapper.
CREATE OR REPLACE FUNCTION private.sigs_request_create(
  p_unit_id uuid, p_beneficiary_id uuid, p_form_id text, p_form_version integer,
  p_referral text, p_equipment_requested text
)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT private.sigs_request_create(
    p_unit_id, p_beneficiary_id, p_form_id, p_form_version, p_referral,
    p_equipment_requested, '{}'::jsonb
  )
$function$;

CREATE OR REPLACE FUNCTION public.sigs_request_create(
  p_unit_id uuid, p_beneficiary_id uuid, p_form_id text, p_form_version integer,
  p_referral text, p_equipment_requested text
)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT private.sigs_request_create(
    p_unit_id, p_beneficiary_id, p_form_id, p_form_version, p_referral,
    p_equipment_requested, '{}'::jsonb
  )
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_request_create(uuid,uuid,text,integer,text,text)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION public.sigs_request_create(uuid,uuid,text,integer,text,text)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_request_create(uuid,uuid,text,integer,text,text,jsonb)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION public.sigs_request_create(uuid,uuid,text,integer,text,text,jsonb)
  FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON COLUMN public.requests.form_data IS
  'Local-only candidate form fields; allowlisted by form and inaccessible until institutional approval.';

