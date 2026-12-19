-- M03 local schema draft only. This migration defines a minimal candidate
-- identity record; it does not authorize collection or operational use.
-- D00-03, D00-15, and D00-16 remain open. No real beneficiary data, API
-- privileges, or RLS policies are added by this draft.

CREATE TABLE public.beneficiaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  social_name text,
  origin_unit_id uuid NOT NULL
    REFERENCES public.units (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  created_by uuid NOT NULL
    REFERENCES auth.users (id)
    ON UPDATE RESTRICT
    ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT beneficiaries_full_name_nonblank_check
    CHECK (
      full_name = btrim(full_name)
      AND full_name ~ '[^[:space:]]'
      AND full_name !~ '^[[:space:]]|[[:space:]]$'
    ),
  CONSTRAINT beneficiaries_social_name_nonblank_check
    CHECK (
      social_name IS NULL
      OR (
        social_name = btrim(social_name)
        AND social_name ~ '[^[:space:]]'
        AND social_name !~ '^[[:space:]]|[[:space:]]$'
      )
    )
);

COMMENT ON TABLE public.beneficiaries IS
  'M03 minimal local schema draft; no real data collection or operational access is authorized until institutional approval.';
COMMENT ON COLUMN public.beneficiaries.origin_unit_id IS
  'Candidate source unit; interactive writes must derive it from a validated active unit context, never client input.';
COMMENT ON COLUMN public.beneficiaries.created_by IS
  'Candidate provenance actor; interactive writes must derive it from a verified Auth session.';
COMMENT ON COLUMN public.beneficiaries.created_at IS
  'Database-assigned creation timestamp; client-provided timestamps are not accepted by application flows.';

ALTER TABLE public.beneficiaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beneficiaries FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE public.beneficiaries
  FROM PUBLIC, anon, authenticated, service_role;
