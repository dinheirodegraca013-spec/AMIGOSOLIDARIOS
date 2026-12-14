-- Exploratory local M03 candidate: shared basic beneficiary fields requested
-- for F01-F08. This extends the single central public.beneficiaries identity;
-- it deliberately does not create a per-form beneficiary table.
--
-- No field in this migration authorizes collection or operational access.
-- D00-03, D00-04, D00-15, and D00-16 plus institutional LGPD review may
-- restrict or veto any field. In particular, birth date is blocked for
-- minors until D00-04 is resolved. The submitted indication is request data,
-- not a beneficiary profile attribute (RN084); no indication column is added.
-- No RLS policy, API privilege, grant, or seed data is added.

ALTER TABLE public.beneficiaries
  ADD COLUMN birth_date date,
  ADD COLUMN rg text,
  ADD COLUMN cpf text,
  ADD COLUMN sus_card_number text,
  ADD COLUMN address text,
  ADD COLUMN neighborhood text,
  ADD COLUMN postal_code text,
  ADD COLUMN phone text;

CREATE OR REPLACE FUNCTION private.is_valid_cpf_candidate(value text)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
STRICT
PARALLEL SAFE
SET search_path = ''
AS $$
DECLARE
  total integer;
  first_digit integer;
  second_digit integer;
  position integer;
BEGIN
  IF value !~ '^[0-9]{11}$' OR value ~ '^([0-9])\1{10}$' THEN
    RETURN false;
  END IF;

  total := 0;
  FOR position IN 1..9 LOOP
    total := total + substring(value FROM position FOR 1)::integer * (11 - position);
  END LOOP;
  first_digit := (total * 10) % 11;
  IF first_digit = 10 THEN first_digit := 0; END IF;

  total := 0;
  FOR position IN 1..10 LOOP
    total := total + substring(value FROM position FOR 1)::integer * (12 - position);
  END LOOP;
  second_digit := (total * 10) % 11;
  IF second_digit = 10 THEN second_digit := 0; END IF;

  RETURN substring(value FROM 10 FOR 1)::integer = first_digit
    AND substring(value FROM 11 FOR 1)::integer = second_digit;
END;
$$;

ALTER TABLE public.beneficiaries
  ADD CONSTRAINT beneficiaries_rg_nonblank_check
    CHECK (rg IS NULL OR (
      rg = btrim(rg)
      AND rg ~ '[^[:space:]]'
      AND rg !~ '^[[:space:]]|[[:space:]]$'
    )),
  ADD CONSTRAINT beneficiaries_cpf_nonblank_check
    CHECK (cpf IS NULL OR private.is_valid_cpf_candidate(cpf)),
  ADD CONSTRAINT beneficiaries_sus_card_number_nonblank_check
    CHECK (sus_card_number IS NULL OR (
      sus_card_number = btrim(sus_card_number)
      AND sus_card_number ~ '[^[:space:]]'
      AND sus_card_number !~ '^[[:space:]]|[[:space:]]$'
    )),
  ADD CONSTRAINT beneficiaries_address_nonblank_check
    CHECK (address IS NULL OR (
      address = btrim(address)
      AND address ~ '[^[:space:]]'
      AND address !~ '^[[:space:]]|[[:space:]]$'
    )),
  ADD CONSTRAINT beneficiaries_neighborhood_nonblank_check
    CHECK (neighborhood IS NULL OR (
      neighborhood = btrim(neighborhood)
      AND neighborhood ~ '[^[:space:]]'
      AND neighborhood !~ '^[[:space:]]|[[:space:]]$'
    )),
  ADD CONSTRAINT beneficiaries_postal_code_nonblank_check
    CHECK (postal_code IS NULL OR (
      postal_code = btrim(postal_code)
      AND postal_code ~ '[^[:space:]]'
      AND postal_code !~ '^[[:space:]]|[[:space:]]$'
    )),
  ADD CONSTRAINT beneficiaries_phone_nonblank_check
    CHECK (phone IS NULL OR (
      phone ~ '^[0-9]{8,15}$'
    ));

COMMENT ON TABLE public.beneficiaries IS
  'M03 central identity draft; F01-F08 share this record. Added profile fields remain candidates only. D00-03/04/15/16 and institutional LGPD review may restrict or veto collection; no real data or operational access is authorized.';
COMMENT ON COLUMN public.beneficiaries.birth_date IS
  'Candidate personal data field for shared F01-F08 identity. Collect only if necessary and approved under D00-03/16; D00-04 blocks data about minors until safeguards and purpose are approved. Prefer an age range when sufficient.';
COMMENT ON COLUMN public.beneficiaries.rg IS
  'Candidate external identifier; collection, validation, retention and field-level access remain subject to D00-03/16 and institutional LGPD review. No uniqueness or search rule is inferred.';
COMMENT ON COLUMN public.beneficiaries.cpf IS
  'Candidate restricted personal identifier; when an approved path exists, storage is digits-only with 11 digits, valid check digits, and repeated-digit values rejected. D00-03/16 and institutional LGPD review may veto collection. No uniqueness, search or authorization is inferred.';
COMMENT ON COLUMN public.beneficiaries.sus_card_number IS
  'Candidate health identifier; collection is blocked until an approved health purpose, retention and professional/field access are defined under D00-03/06/16 and LGPD review. No uniqueness or search rule is inferred.';
COMMENT ON COLUMN public.beneficiaries.address IS
  'Candidate personal address field; collect only approved minimum components for a specific purpose under D00-03/16. A visit address must be modeled separately with its own purpose and access.';
COMMENT ON COLUMN public.beneficiaries.neighborhood IS
  'Candidate personal location field; collection, necessity, retention and access remain subject to D00-03/16 and institutional LGPD review.';
COMMENT ON COLUMN public.beneficiaries.postal_code IS
  'Candidate personal address component; collect only when necessary and approved under D00-03/16. Format and normalization remain undecided.';
COMMENT ON COLUMN public.beneficiaries.phone IS
  'Candidate personal contact field; approved writes must store 8–15 digits only. A stored number does not imply preference, consent, or authorization to contact. Purpose-specific access and retention remain subject to D00-03/16.';

-- Keep all access closed even if future database defaults change.
REVOKE ALL PRIVILEGES ON TABLE public.beneficiaries
  FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON FUNCTION private.is_valid_cpf_candidate(text) IS
  'Pure candidate validation for canonical CPF format and check digits. Does not collect, authorize, or expose CPF data.';
REVOKE ALL PRIVILEGES ON FUNCTION private.is_valid_cpf_candidate(text)
  FROM PUBLIC, anon, authenticated, service_role;
