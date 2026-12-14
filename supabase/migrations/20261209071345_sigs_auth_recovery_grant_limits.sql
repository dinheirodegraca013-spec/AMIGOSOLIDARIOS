BEGIN;

-- Additive hardening for the already-applied recovery-grant helper.
-- Prevent concurrent writers from reintroducing duplicates before the unique index exists.
LOCK TABLE private.sigs_auth_recovery_grants IN SHARE ROW EXCLUSIVE MODE;

-- Expired rows cannot authorize recovery and must not outrank a usable grant.
DELETE FROM private.sigs_auth_recovery_grants WHERE expires_at <= now();

-- For valid duplicates, preserve a claimed grant first, then the latest expiry.
WITH ranked AS (
  SELECT id,
         row_number() OVER (
           PARTITION BY user_id, session_id
           ORDER BY (status = 'claimed') DESC, expires_at DESC, id
         ) AS position
  FROM private.sigs_auth_recovery_grants
)
DELETE FROM private.sigs_auth_recovery_grants AS grants
USING ranked
WHERE grants.id = ranked.id AND ranked.position > 1;

CREATE UNIQUE INDEX sigs_auth_recovery_grants_user_session_key
  ON private.sigs_auth_recovery_grants (user_id, session_id);

CREATE OR REPLACE FUNCTION private.sigs_recovery_prune_expired() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE insufficient_privilege USING MESSAGE = 'authenticated user required';
  END IF;
  DELETE FROM private.sigs_auth_recovery_grants
  WHERE user_id = auth.uid() AND expires_at <= now();
END;
$$;

CREATE OR REPLACE FUNCTION public.sigs_recovery_issue() RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  new_id uuid;
  existing_status text;
  existing_expiry timestamptz;
BEGIN
  IF auth.uid() IS NULL OR auth.jwt() ->> 'session_id' IS NULL THEN
    RAISE insufficient_privilege USING MESSAGE = 'authenticated session required';
  END IF;

  PERFORM private.sigs_recovery_prune_expired();

  INSERT INTO private.sigs_auth_recovery_grants (user_id, session_id)
  VALUES (auth.uid(), auth.jwt() ->> 'session_id')
  ON CONFLICT (user_id, session_id) DO NOTHING
  RETURNING id INTO new_id;

  IF new_id IS NOT NULL THEN
    RETURN new_id;
  END IF;

  SELECT id, status, expires_at
  INTO new_id, existing_status, existing_expiry
  FROM private.sigs_auth_recovery_grants
  WHERE user_id = auth.uid() AND session_id = auth.jwt() ->> 'session_id';

  IF existing_status = 'active' AND existing_expiry > now() THEN
    RETURN new_id;
  END IF;

  RAISE EXCEPTION 'recovery grant is already claimed'
    USING ERRCODE = '55000';
END;
$$;

COMMIT;
