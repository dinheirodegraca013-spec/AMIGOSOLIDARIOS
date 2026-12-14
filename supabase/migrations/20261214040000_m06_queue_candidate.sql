-- M06 local queue candidate. No API access, policies, grants, assignments or seeds.
INSERT INTO public.permissions (code, description) VALUES
  ('queue.entries.read', 'Unhomologated M06 local queue read candidate; grants no access.'),
  ('queue.entries.manage', 'Unhomologated M06 local queue management candidate; grants no access.')
ON CONFLICT (code) DO NOTHING;

CREATE TABLE public.queue_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.units(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  beneficiary_id uuid NOT NULL REFERENCES public.beneficiaries(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT transaction_timestamp()
);

CREATE TABLE public.queue_passages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.queue_cases(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  unit_id uuid NOT NULL REFERENCES public.units(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  service_id uuid NOT NULL REFERENCES public.services(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  predecessor_id uuid REFERENCES public.queue_passages(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'waiting',
  version integer NOT NULL DEFAULT 1,
  arrived_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  created_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  updated_by uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  updated_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT queue_passages_status_check CHECK (status IN ('waiting','called','in_service','transferred','completed','withdrawn','cancelled','no_show')),
  CONSTRAINT queue_passages_version_check CHECK (version > 0),
  CONSTRAINT queue_passages_predecessor_unique UNIQUE (predecessor_id),
  CONSTRAINT queue_passages_no_self_predecessor CHECK (predecessor_id IS NULL OR predecessor_id <> id)
);
CREATE INDEX queue_passages_unit_service_arrival_idx ON public.queue_passages(unit_id, service_id, arrived_at, id) WHERE status IN ('waiting','called','in_service');

CREATE TABLE public.queue_passage_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  passage_id uuid NOT NULL REFERENCES public.queue_passages(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (event_type IN ('created','called','recall','started','completed','transferred','withdrawn','cancelled','no_show')),
  destination_service_id uuid REFERENCES public.services(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT,
  occurred_at timestamptz NOT NULL DEFAULT transaction_timestamp(),
  CONSTRAINT queue_passage_events_transfer_service_check CHECK ((event_type = 'transferred') = (destination_service_id IS NOT NULL))
);
CREATE INDEX queue_passage_events_passage_time_idx ON public.queue_passage_events(passage_id, occurred_at, id);

CREATE FUNCTION private.sigs_guard_queue_case_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); active_unit boolean;
BEGIN
  IF TG_OP <> 'INSERT' THEN RAISE EXCEPTION 'Queue cases are immutable.' USING ERRCODE = '42501'; END IF;
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  SELECT u.status = 'active' INTO active_unit FROM public.units u WHERE u.id = NEW.unit_id FOR SHARE;
  IF active_unit IS DISTINCT FROM true OR NOT EXISTS (
    SELECT 1 FROM public.beneficiaries b WHERE b.id = NEW.beneficiary_id AND b.origin_unit_id = NEW.unit_id
  ) THEN RAISE EXCEPTION 'Active unit and same-unit beneficiary required.' USING ERRCODE = '23514'; END IF;
  NEW.created_by := actor; NEW.created_at := transaction_timestamp(); RETURN NEW;
END $function$;

CREATE FUNCTION private.sigs_guard_queue_passage_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE actor uuid := auth.uid(); unit_active boolean; service_active boolean; valid_transition boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501';
  END IF;
  SELECT u.status = 'active', s.status = 'active' INTO unit_active, service_active
    FROM public.units u JOIN public.services s ON s.unit_id = u.id
    WHERE u.id = NEW.unit_id AND s.id = NEW.service_id FOR SHARE OF u, s;
  IF unit_active IS DISTINCT FROM true OR service_active IS DISTINCT FROM true OR NOT EXISTS (
    SELECT 1 FROM public.queue_cases c WHERE c.id = NEW.case_id AND c.unit_id = NEW.unit_id
  ) THEN RAISE EXCEPTION 'Active, same-unit queue scope required.' USING ERRCODE = '23514'; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'waiting' OR NEW.version <> 1 THEN RAISE EXCEPTION 'A passage starts waiting at version one.' USING ERRCODE = '23514'; END IF;
    NEW.created_by := actor; NEW.updated_by := actor; NEW.arrived_at := transaction_timestamp(); NEW.updated_at := NEW.arrived_at;
  ELSE
    IF NEW.id IS DISTINCT FROM OLD.id OR NEW.case_id IS DISTINCT FROM OLD.case_id OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
       OR NEW.service_id IS DISTINCT FROM OLD.service_id OR NEW.predecessor_id IS DISTINCT FROM OLD.predecessor_id
       OR NEW.arrived_at IS DISTINCT FROM OLD.arrived_at OR NEW.created_by IS DISTINCT FROM OLD.created_by
       OR NEW.version <> OLD.version + 1 THEN RAISE EXCEPTION 'Passage identity is immutable and version must advance once.' USING ERRCODE = '40001'; END IF;
    valid_transition := (OLD.status = 'waiting' AND NEW.status IN ('called','transferred','withdrawn','cancelled'))
      OR (OLD.status = 'called' AND NEW.status IN ('called','in_service','transferred','withdrawn','cancelled','no_show'))
      OR (OLD.status = 'in_service' AND NEW.status IN ('completed','transferred'));
    IF NOT valid_transition THEN RAISE EXCEPTION 'Invalid queue transition.' USING ERRCODE = '23514'; END IF;
    NEW.updated_by := actor; NEW.updated_at := transaction_timestamp();
  END IF;
  RETURN NEW;
END $function$;

CREATE FUNCTION private.sigs_guard_queue_event_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN
  IF TG_OP <> 'INSERT' OR auth.uid() IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN
    RAISE EXCEPTION 'Events are append-only and require an AAL2 actor.' USING ERRCODE = '42501';
  END IF;
  NEW.actor_id := auth.uid(); NEW.occurred_at := transaction_timestamp(); RETURN NEW;
END $function$;

CREATE FUNCTION private.sigs_block_queue_history_mutation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
BEGIN RAISE EXCEPTION 'Queue history is append-only.' USING ERRCODE = '42501'; END $function$;

-- Atomic operations are prepared for later homologation, but EXECUTE remains
-- revoked for every API role until institutional permissions are approved.
CREATE FUNCTION private.sigs_queue_create(p_unit_id uuid, p_beneficiary_id uuid, p_service_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE case_id uuid; passage_id uuid; actor uuid := auth.uid();
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501'; END IF;
  INSERT INTO public.queue_cases(unit_id, beneficiary_id, created_by) VALUES (p_unit_id, p_beneficiary_id, actor) RETURNING id INTO case_id;
  INSERT INTO public.queue_passages(case_id, unit_id, service_id, status, created_by, updated_by)
    VALUES (case_id, p_unit_id, p_service_id, 'waiting', actor, actor) RETURNING id INTO passage_id;
  INSERT INTO public.queue_passage_events(passage_id, event_type, actor_id) VALUES (passage_id, 'created', actor);
  RETURN case_id;
END $function$;

CREATE FUNCTION private.sigs_queue_transition(
  p_passage_id uuid, p_expected_version integer, p_action text, p_destination_service_id uuid DEFAULT NULL
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE current_row public.queue_passages%ROWTYPE; next_status text; next_passage_id uuid; actor uuid := auth.uid(); destination_active boolean;
BEGIN
  IF actor IS NULL OR (SELECT auth.jwt() ->> 'aal') IS DISTINCT FROM 'aal2' THEN RAISE EXCEPTION 'AAL2 actor required.' USING ERRCODE = '42501'; END IF;
  SELECT * INTO current_row FROM public.queue_passages WHERE id = p_passage_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Queue passage not found.' USING ERRCODE = 'P0002'; END IF;
  IF current_row.version <> p_expected_version THEN RAISE EXCEPTION 'Queue passage version conflict.' USING ERRCODE = '40001', DETAIL = current_row.version::text; END IF;
  IF p_action = 'call' AND current_row.status = 'waiting' THEN next_status := 'called';
  ELSIF p_action = 'recall' AND current_row.status = 'called' THEN next_status := 'called';
  ELSIF p_action = 'start' AND current_row.status = 'called' THEN next_status := 'in_service';
  ELSIF p_action = 'complete' AND current_row.status = 'in_service' THEN next_status := 'completed';
  ELSIF p_action = 'withdraw' AND current_row.status IN ('waiting','called') THEN next_status := 'withdrawn';
  ELSIF p_action = 'cancel' AND current_row.status IN ('waiting','called') THEN next_status := 'cancelled';
  ELSIF p_action = 'no_show' AND current_row.status = 'called' THEN next_status := 'no_show';
  ELSIF p_action = 'transfer' AND current_row.status IN ('waiting','called','in_service') THEN
    SELECT s.status = 'active' AND s.unit_id = current_row.unit_id INTO destination_active
      FROM public.services s WHERE s.id = p_destination_service_id AND s.id <> current_row.service_id FOR SHARE;
    IF destination_active IS DISTINCT FROM true THEN RAISE EXCEPTION 'Active destination service in the same unit required.' USING ERRCODE = '23514'; END IF;
    next_status := 'transferred';
  ELSE RAISE EXCEPTION 'Invalid queue action for current state.' USING ERRCODE = '23514'; END IF;

  UPDATE public.queue_passages SET status = next_status, version = version + 1 WHERE id = p_passage_id;
  INSERT INTO public.queue_passage_events(passage_id, event_type, destination_service_id, actor_id)
    VALUES (p_passage_id,
      CASE p_action WHEN 'call' THEN 'called' WHEN 'recall' THEN 'recall' WHEN 'start' THEN 'started'
        WHEN 'complete' THEN 'completed' WHEN 'transfer' THEN 'transferred' WHEN 'withdraw' THEN 'withdrawn'
        WHEN 'cancel' THEN 'cancelled' ELSE 'no_show' END,
      CASE WHEN p_action = 'transfer' THEN p_destination_service_id END, actor);
  IF p_action = 'transfer' THEN
    INSERT INTO public.queue_passages(case_id, unit_id, service_id, predecessor_id, status, created_by, updated_by)
      VALUES (current_row.case_id, current_row.unit_id, p_destination_service_id, current_row.id, 'waiting', actor, actor)
      RETURNING id INTO next_passage_id;
    INSERT INTO public.queue_passage_events(passage_id, event_type, actor_id) VALUES (next_passage_id, 'created', actor);
    RETURN next_passage_id;
  END IF;
  RETURN p_passage_id;
END $function$;

CREATE TRIGGER queue_cases_guard_write BEFORE INSERT OR UPDATE OR DELETE ON public.queue_cases FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_queue_case_write();
CREATE TRIGGER queue_passages_guard_write BEFORE INSERT OR UPDATE OR DELETE ON public.queue_passages FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_queue_passage_write();
CREATE TRIGGER queue_events_guard_insert BEFORE INSERT ON public.queue_passage_events FOR EACH ROW EXECUTE FUNCTION private.sigs_guard_queue_event_write();
CREATE TRIGGER queue_events_block_mutation BEFORE UPDATE OR DELETE ON public.queue_passage_events FOR EACH ROW EXECUTE FUNCTION private.sigs_block_queue_history_mutation();
CREATE TRIGGER queue_cases_block_truncate BEFORE TRUNCATE ON public.queue_cases FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_queue_history_mutation();
CREATE TRIGGER queue_passages_block_truncate BEFORE TRUNCATE ON public.queue_passages FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_queue_history_mutation();
CREATE TRIGGER queue_events_block_truncate BEFORE TRUNCATE ON public.queue_passage_events FOR EACH STATEMENT EXECUTE FUNCTION private.sigs_block_queue_history_mutation();

ALTER TABLE public.queue_cases ENABLE ROW LEVEL SECURITY; ALTER TABLE public.queue_cases FORCE ROW LEVEL SECURITY;
ALTER TABLE public.queue_passages ENABLE ROW LEVEL SECURITY; ALTER TABLE public.queue_passages FORCE ROW LEVEL SECURITY;
ALTER TABLE public.queue_passage_events ENABLE ROW LEVEL SECURITY; ALTER TABLE public.queue_passage_events FORCE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.queue_cases, public.queue_passages, public.queue_passage_events FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON SEQUENCE public.queue_passage_events_id_seq FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_guard_queue_case_write(), private.sigs_guard_queue_passage_write(), private.sigs_guard_queue_event_write(), private.sigs_block_queue_history_mutation() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL PRIVILEGES ON FUNCTION private.sigs_queue_create(uuid, uuid, uuid), private.sigs_queue_transition(uuid, integer, text, uuid) FROM PUBLIC, anon, authenticated, service_role;
COMMENT ON TABLE public.queue_cases IS 'Local-only M06 queue candidate; contains no clinical narrative and grants no API access.';
COMMENT ON TABLE public.queue_passages IS 'Append-preserving queue visit passages for local M06 candidate; access remains closed.';
COMMENT ON TABLE public.queue_passage_events IS 'Append-only M06 action history; server actor and transaction timestamp.';
