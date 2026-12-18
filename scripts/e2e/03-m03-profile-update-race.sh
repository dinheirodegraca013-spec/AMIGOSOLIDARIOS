#!/usr/bin/env bash
set -euo pipefail

# Two-session regression for optimistic M03 profile updates.
# This script is pinned to a local Supabase database; it never accepts a DB URL.
readonly DB_HOST=127.0.0.1
readonly DB_PORT=${SIGS_LOCAL_DB_PORT:-26170}
readonly DB_NAME=postgres
readonly DB_USER=postgres
readonly DB_PASSWORD=${SIGS_LOCAL_DB_PASSWORD:?SIGS_LOCAL_DB_PASSWORD must be provided by the local Supabase test runner}
readonly DB_ARGS=(-h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -X -q -v ON_ERROR_STOP=1)
readonly TEMP_DIR=$(mktemp -d)

psql_local() {
  PGPASSWORD="$DB_PASSWORD" psql "${DB_ARGS[@]}" "$@"
}

random_uuid() {
  cat /proc/sys/kernel/random/uuid
}

wait_for_activity() {
  local app_name=$1
  local predicate=$2
  local deadline=$((SECONDS + 45))
  local matches=0

  while (( SECONDS < deadline )); do
    matches=$(psql_local -Atqc \
      "SELECT count(*) FROM pg_stat_activity WHERE application_name = '$app_name' AND $predicate")
    if [[ "$matches" == "1" ]]; then
      return 0
    fi
    sleep 0.1
  done

  printf 'Timed out waiting for PostgreSQL session %s (%s).\n' "$app_name" "$predicate" >&2
  return 1
}

wait_for_success() {
  local pid=$1
  local output_file=$2
  local description=$3
  if wait "$pid"; then
    return 0
  else
    local exit_code=$?
    cat "$output_file" >&2
    printf 'PostgreSQL session %s failed (exit %s).\n' "$description" "$exit_code" >&2
    return "$exit_code"
  fi
}

cleanup() {
  local exit_code=$?
  for pid in "${winner_pid:-}" "${stale_pid:-}"; do
    if [[ -n "$pid" ]]; then
      kill "$pid" >/dev/null 2>&1 || true
      wait "$pid" >/dev/null 2>&1 || true
    fi
  done
  if [[ "${fixtures_committed:-0}" == 1 ]]; then
    # These fixture rows were committed before the competing sessions start.
    # Keep the append-only audit events; their UUID-only references are the
    # immutable evidence produced by this synthetic local regression.
    psql_local -q <<SQL >/dev/null 2>&1 || true
DELETE FROM public.beneficiaries WHERE id = '$beneficiary_id'::uuid;
DELETE FROM public.units WHERE id = '$unit_id'::uuid;
DELETE FROM auth.users WHERE id IN ('$actor_a'::uuid, '$actor_b'::uuid);
SQL
    remaining=$(psql_local -Atqc \
      "SELECT (SELECT count(*) FROM public.beneficiaries WHERE id = '$beneficiary_id'::uuid) + (SELECT count(*) FROM public.units WHERE id = '$unit_id'::uuid) + (SELECT count(*) FROM auth.users WHERE id IN ('$actor_a'::uuid, '$actor_b'::uuid))") || remaining=1
    if [[ "$remaining" != 0 ]]; then
      printf 'Synthetic fixture cleanup failed (%s rows remain).\n' "$remaining" >&2
      exit_code=1
    fi
    retained_audit=$(psql_local -Atqc \
      "SELECT count(*) FROM private.sigs_security_audit_events WHERE target_id IN ('$unit_id'::uuid, '$beneficiary_id'::uuid)") || retained_audit=0
    printf 'Synthetic business fixtures removed; append-only audit entries retained (%s).\n' "$retained_audit"
  fi
  rm -rf -- "$TEMP_DIR"
  exit "$exit_code"
}
trap cleanup EXIT INT TERM

if [[ "$DB_HOST" != 127.0.0.1 || ( "$DB_PORT" != 26170 && "$DB_PORT" != 54322 ) ]]; then
  printf 'Refusing database target outside approved local Supabase ports.\n' >&2
  exit 2
fi
if ! command -v psql >/dev/null 2>&1; then
  printf 'The PostgreSQL client (psql) is required for this local regression.\n' >&2
  exit 2
fi

actor_a=$(random_uuid)
actor_b=$(random_uuid)
unit_id=$(random_uuid)
beneficiary_id=$(random_uuid)
run_id=${beneficiary_id//-/}
winner_app="sigs03_profile_winner_${run_id}"
stale_app="sigs03_profile_stale_${run_id}"

schema_ready=$(psql_local -Atqc \
  "SELECT to_regclass('public.beneficiaries') IS NOT NULL AND to_regclass('private.sigs_security_audit_events') IS NOT NULL AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'beneficiaries' AND column_name = 'profile_version') AND to_regprocedure('private.sigs_security_audit_log_beneficiary_profile_updated()') IS NOT NULL")
if [[ "$schema_ready" != t ]]; then
  printf 'The expected local M03 profile-version and audit migrations are not applied.\n' >&2
  exit 2
fi

fixtures_committed=0
psql_local <<SQL >/dev/null
BEGIN;
INSERT INTO auth.users (id) VALUES ('$actor_a'::uuid), ('$actor_b'::uuid);
SELECT set_config('request.jwt.claim.sub', '$actor_a', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor_a","aal":"aal2"}', true);
INSERT INTO public.units (id, organization_id, name)
SELECT '$unit_id'::uuid, id, 'M03 concurrent profile test $run_id'
FROM public.organizations WHERE singleton_key = true;
INSERT INTO public.beneficiaries (
  id, full_name, origin_unit_id, created_by, cpf, phone
) VALUES (
  '$beneficiary_id'::uuid, 'M03 race synthetic baseline', '$unit_id'::uuid,
  '$actor_a'::uuid, NULL, NULL
);
COMMIT;
SQL
fixtures_committed=1

# Session A obtains the beneficiary row lock, writes profile_version 2, and
# keeps the transaction open. Session B then evaluates the same expected v1
# predicate while waiting; PostgreSQL must recheck it after A commits.
PGPASSWORD="$DB_PASSWORD" PGAPPNAME="$winner_app" psql "${DB_ARGS[@]}" -At \
  >"$TEMP_DIR/winner.out" 2>&1 <<SQL &
BEGIN;
SELECT set_config('request.jwt.claim.sub', '$actor_a', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor_a","aal":"aal2"}', true);
WITH updated AS (
  UPDATE public.beneficiaries
  SET full_name = 'M03 race winner synthetic'
  WHERE id = '$beneficiary_id'::uuid AND profile_version = 1
  RETURNING profile_version
)
SELECT COALESCE((SELECT profile_version::text FROM updated), 'stale');
SELECT pg_sleep(6);
COMMIT;
SQL
winner_pid=$!
wait_for_activity "$winner_app" "wait_event = 'PgSleep'"

PGPASSWORD="$DB_PASSWORD" PGAPPNAME="$stale_app" psql "${DB_ARGS[@]}" -At \
  >"$TEMP_DIR/stale.out" 2>&1 <<SQL &
BEGIN;
SELECT set_config('request.jwt.claim.sub', '$actor_b', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor_b","aal":"aal2"}', true);
WITH updated AS (
  UPDATE public.beneficiaries
  SET full_name = 'M03 stale loser synthetic'
  WHERE id = '$beneficiary_id'::uuid AND profile_version = 1
  RETURNING profile_version
)
SELECT COALESCE((SELECT profile_version::text FROM updated), 'stale');
COMMIT;
SQL
stale_pid=$!
wait_for_activity "$stale_app" "wait_event_type = 'Lock'"
wait_for_success "$winner_pid" "$TEMP_DIR/winner.out" "winner"
winner_pid=
wait_for_success "$stale_pid" "$TEMP_DIR/stale.out" "stale"
stale_pid=

if ! grep -Fxq '2' "$TEMP_DIR/winner.out" || ! grep -Fxq 'stale' "$TEMP_DIR/stale.out"; then
  printf 'Unexpected concurrent update outcomes (winner=%s, stale=%s).\n' \
    "$(tr '\n' ' ' <"$TEMP_DIR/winner.out")" \
    "$(tr '\n' ' ' <"$TEMP_DIR/stale.out")" >&2
  exit 1
fi

invariants=$(psql_local -Atqc "
SELECT
  (SELECT profile_version = 2 AND full_name = 'M03 race winner synthetic'
   FROM public.beneficiaries WHERE id = '$beneficiary_id'::uuid)
  AND (SELECT count(*) = 1
       FROM private.sigs_security_audit_events
       WHERE event_code = 'beneficiary.identity.updated'
         AND target_id = '$beneficiary_id'::uuid
         AND actor_id = '$actor_a'::uuid
         AND changed_fields = ARRAY['full_name']::text[]
         AND audit_before IS NULL AND audit_after IS NULL)
  AND (SELECT count(*) = 1
       FROM private.sigs_security_audit_events
       WHERE event_code = 'institution.unit.created'
         AND target_type = 'unit' AND target_id = '$unit_id'::uuid
         AND actor_id = '$actor_a'::uuid AND result = 'success')
")
if [[ "$invariants" != t ]]; then
  printf 'M03 race invariant failed (profile_version=%s, exactly_one_minimal_audit=%s).\n' \
    "$(psql_local -Atqc "SELECT profile_version FROM public.beneficiaries WHERE id = '$beneficiary_id'::uuid")" \
    "$invariants" >&2
  exit 1
fi

printf 'M03 two-session profile update race passed: one v1 update committed, stale update changed no row, one minimal audit event recorded.\n'
