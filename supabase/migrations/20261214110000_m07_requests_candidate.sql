-- M07 local candidate schema only. D00-09/14/16 are not homologated.
-- No policies, grants, mappings, assignments, or positive privileges are created.
INSERT INTO public.permissions (code, description) VALUES
  ('requests.records.read', 'Unhomologated M07 local read candidate; grants no access.'),
  ('requests.records.manage', 'Unhomologated M07 local management candidate; grants no access.')
ON CONFLICT (code) DO NOTHING;

CREATE TABLE public.requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.units(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  beneficiary_id uuid NOT NULL REFERENCES public.beneficiaries(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  description text NOT NULL,
  status text NOT NULL,
  result text,
  closed_at timestamptz,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT requests_identity_unit_unique UNIQUE (id, unit_id),
  CONSTRAINT requests_status_check CHECK (status IN (
    'open','triage','analysis','awaiting_documentation','awaiting_availability',
    'awaiting_third_parties','in_progress','partially_fulfilled','resolved',
    'denied','cancelled','reopened'
  )),
  CONSTRAINT requests_description_nonblank_check CHECK (
    description = btrim(description) AND description ~ '[^[:space:]]'
  ),
  CONSTRAINT requests_resolution_result_check CHECK (status <> 'resolved' OR (result IS NOT NULL AND btrim(result) <> '')),
  CONSTRAINT requests_closed_at_check CHECK ((status IN ('resolved','denied','cancelled')) = (closed_at IS NOT NULL))
);
CREATE INDEX requests_unit_created_idx ON public.requests(unit_id, created_at DESC, id);

CREATE TABLE public.request_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id uuid NOT NULL,
  unit_id uuid NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('created','status_changed','commented')),
  previous_status text,
  next_status text,
  comment text,
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  occurred_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT request_events_request_scope_fkey FOREIGN KEY (request_id, unit_id)
    REFERENCES public.requests(id, unit_id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT request_events_status_pair_check CHECK ((previous_status IS NULL) = (next_status IS NULL)),
  CONSTRAINT request_events_comment_nonblank_check CHECK (comment IS NULL OR (comment = btrim(comment) AND comment ~ '[^[:space:]]'))
);
CREATE INDEX request_events_request_time_idx ON public.request_events(request_id, occurred_at, id);

CREATE FUNCTION private.sigs_validate_request_unit_scope()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.beneficiaries b
    WHERE b.id = NEW.beneficiary_id AND b.origin_unit_id = NEW.unit_id
  ) THEN
    RAISE EXCEPTION 'Request beneficiary must belong to the request unit.'
      USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $function$;
CREATE TRIGGER requests_unit_scope_guard
  BEFORE INSERT OR UPDATE OF unit_id, beneficiary_id ON public.requests
  FOR EACH ROW EXECUTE FUNCTION private.sigs_validate_request_unit_scope();
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_validate_request_unit_scope()
  FROM PUBLIC, anon, authenticated, service_role;

ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requests FORCE ROW LEVEL SECURITY;
ALTER TABLE public.request_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.request_events FORCE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.requests, public.request_events FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON SEQUENCE public.request_events_id_seq FROM PUBLIC, anon, authenticated, service_role;

COMMENT ON TABLE public.requests IS 'M07 local candidate only; no operational use before institutional approval.';
COMMENT ON TABLE public.request_events IS 'Append-only intent for M07; access and write paths remain disabled pending homologation.';
