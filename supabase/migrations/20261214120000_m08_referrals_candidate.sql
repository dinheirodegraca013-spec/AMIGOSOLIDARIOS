-- Local-only M08 candidate. Access remains closed pending D00-03/09/14/16.
-- request_id links only to the local M07 request candidate, never to M04 origins.
CREATE TABLE public.referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.units(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  beneficiary_id uuid NOT NULL REFERENCES public.beneficiaries(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  request_id uuid,
  origin_department_id uuid REFERENCES public.departments(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  destination_department_id uuid REFERENCES public.departments(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  external_destination text,
  responsible_user_id uuid REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  reason text,
  due_at timestamptz,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT referrals_request_scope_fkey FOREIGN KEY (request_id, unit_id)
    REFERENCES public.requests(id, unit_id) ON UPDATE RESTRICT ON DELETE RESTRICT
);
CREATE INDEX referrals_unit_created_idx ON public.referrals(unit_id, created_at DESC, id);
CREATE INDEX referrals_request_idx ON public.referrals(request_id) WHERE request_id IS NOT NULL;

-- Each return is its own event. No event is treated as proof of service delivered.
-- event_type remains unconstrained pending approved vocabulary and state model.
CREATE TABLE public.referral_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  referral_id uuid NOT NULL REFERENCES public.referrals(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  event_type text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  reason text,
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT
);
CREATE INDEX referral_events_referral_time_idx ON public.referral_events(referral_id, occurred_at, id);

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals FORCE ROW LEVEL SECURITY;
ALTER TABLE public.referral_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_events FORCE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.referrals, public.referral_events FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON SEQUENCE public.referral_events_id_seq FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION private.sigs_block_referral_history_mutation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN RAISE EXCEPTION 'Referral history is append-only.' USING ERRCODE = '42501'; END $function$;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_block_referral_history_mutation() FROM PUBLIC, anon, authenticated, service_role;
CREATE TRIGGER referral_events_block_mutation BEFORE UPDATE OR DELETE ON public.referral_events FOR EACH ROW EXECUTE FUNCTION private.sigs_block_referral_history_mutation();
CREATE TRIGGER referrals_block_truncate BEFORE TRUNCATE ON public.referrals FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_referral_history_mutation();
CREATE TRIGGER referral_events_block_truncate BEFORE TRUNCATE ON public.referral_events FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_referral_history_mutation();

COMMENT ON TABLE public.referrals IS 'Local-only M08 candidate; request_id references only the isolated M07 candidate; no policies or API privileges.';
COMMENT ON TABLE public.referral_events IS 'Local-only M08 append-only return history; does not attest to service delivery.';
