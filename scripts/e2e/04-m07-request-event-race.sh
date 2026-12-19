#!/usr/bin/env bash
set -euo pipefail

# Two-session regression for M07's initial request-event serialization.
# This script accepts no database URL and is restricted to local Supabase ports.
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

cleanup() {
  local exit_code=$?
  for pid in "${first_pid:-}" "${duplicate_pid:-}"; do
    if [[ -n "$pid" ]]; then
      kill "$pid" >/dev/null 2>&1 || true
      wait "$pid" >/dev/null 2>&1 || true
    fi
  done
  # request_events is append-only. The winning synthetic request/event is
  # intentionally retained for the lifetime of this disposable local CI DB;
  # CI stops the isolated Supabase stack immediately after this script.
  rm -rf -- "$TEMP_DIR"
  exit "$exit_code"
}
trap cleanup EXIT INT TERM

if [[ "$DB_HOST" != 127.0.0.1 || ( "$DB_PORT" != 26170 && "$DB_PORT" != 54322 ) ]]; then
  printf 'Refusing database target outside approved local Supabase loopback ports.\n' >&2
  exit 2
fi
if ! command -v psql >/dev/null 2>&1; then
  printf 'The PostgreSQL client (psql) is required for this local regression.\n' >&2
  exit 2
fi

actor=$(random_uuid)
unit_id=$(random_uuid)
beneficiary_id=$(random_uuid)
request_id=$(random_uuid)
run_id=${request_id//-/}
first_app="sigs04_m07_first_${run_id}"
duplicate_app="sigs04_m07_duplicate_${run_id}"

schema_ready=$(psql_local -Atqc "SELECT to_regclass('public.requests') IS NOT NULL
  AND to_regclass('public.request_events') IS NOT NULL
  AND to_regprocedure('private.sigs_guard_request_event_write()') IS NOT NULL
  AND EXISTS (SELECT 1 FROM supabase_migrations.schema_migrations WHERE version = '20261217110000')")
if [[ "$schema_ready" != t ]]; then
  printf 'The expected local M07 trigger migration is not applied.\n' >&2
  exit 2
fi

# Build only synthetic, unit-scoped fixtures. The isolated CI database is
# disposable; the append-only winning event is removed with the stack shutdown.
psql_local <<SQL >/dev/null
BEGIN;
INSERT INTO auth.users(id) VALUES ('$actor'::uuid);
SELECT set_config('request.jwt.claim.sub', '$actor', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor","aal":"aal2"}', true);
INSERT INTO public.units(id, organization_id, name)
SELECT '$unit_id'::uuid, id, 'M07 event race synthetic $run_id'
FROM public.organizations WHERE singleton_key = true;
INSERT INTO public.user_unit_assignments(auth_user_id, unit_id)
VALUES ('$actor'::uuid, '$unit_id'::uuid);
INSERT INTO public.beneficiaries(id, full_name, origin_unit_id, created_by)
VALUES ('$beneficiary_id'::uuid, 'M07 event race synthetic', '$unit_id'::uuid, '$actor'::uuid);
INSERT INTO public.user_roles(
  auth_user_id, role_code, scope_type, unit_id, unit_assignment_id, assigned_by,
  is_approved, approved_at, approved_by
)
SELECT '$actor'::uuid, 'MANAGER', 'unit', '$unit_id'::uuid, assignment.assignment_id,
  '$actor'::uuid, true, transaction_timestamp(), '$actor'::uuid
FROM public.user_unit_assignments AS assignment
WHERE assignment.auth_user_id = '$actor'::uuid AND assignment.unit_id = '$unit_id'::uuid;
INSERT INTO public.role_permissions(
  role_code, permission_code, scope_type, unit_id, is_approved, approved_at, approved_by
)
VALUES
  ('MANAGER', 'requests.records.manage', 'unit', '$unit_id'::uuid, true, transaction_timestamp(), '$actor'::uuid),
  ('MANAGER', 'beneficiary.identity.read', 'unit', '$unit_id'::uuid, true, transaction_timestamp(), '$actor'::uuid);
INSERT INTO public.requests(id, unit_id, beneficiary_id, form_id, form_version, status, created_by)
VALUES ('$request_id'::uuid, '$unit_id'::uuid, '$beneficiary_id'::uuid, 'F01', 1, 'open', '$actor'::uuid);
COMMIT;
SQL

# Session A inserts the initial event and holds the request-row lock until its
# transaction commits. Session B then attempts the same event and must wait.
PGPASSWORD="$DB_PASSWORD" PGAPPNAME="$first_app" psql "${DB_ARGS[@]}" \
  >"$TEMP_DIR/first.out" 2>&1 <<SQL &
BEGIN;
SELECT set_config('request.jwt.claim.sub', '$actor', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor","aal":"aal2"}', true);
INSERT INTO public.request_events(request_id, unit_id, event_type, previous_status, next_status, actor_id)
VALUES ('$request_id'::uuid, '$unit_id'::uuid, 'created', NULL, 'open', '$actor'::uuid);
SELECT pg_sleep(6);
COMMIT;
SQL
first_pid=$!
wait_for_activity "$first_app" "wait_event = 'PgSleep'"

PGPASSWORD="$DB_PASSWORD" PGAPPNAME="$duplicate_app" psql "${DB_ARGS[@]}" \
  >"$TEMP_DIR/duplicate.out" 2>&1 <<SQL &
BEGIN;
SELECT set_config('request.jwt.claim.sub', '$actor', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor","aal":"aal2"}', true);
INSERT INTO public.request_events(request_id, unit_id, event_type, previous_status, next_status, actor_id)
VALUES ('$request_id'::uuid, '$unit_id'::uuid, 'created', NULL, 'open', '$actor'::uuid);
COMMIT;
SQL
duplicate_pid=$!
wait_for_activity "$duplicate_app" "wait_event_type = 'Lock'"
if ! wait "$first_pid"; then
  cat "$TEMP_DIR/first.out" >&2
  printf 'First M07 event transaction failed.\n' >&2
  exit 1
fi
first_pid=
wait "$duplicate_pid" || duplicate_status=$?
duplicate_pid=

if [[ "${duplicate_status:-0}" == 0 ]] || ! grep -Fq 'Only the initial created event for the actor request is accepted.' "$TEMP_DIR/duplicate.out"; then
  cat "$TEMP_DIR/duplicate.out" >&2
  printf 'Concurrent duplicate M07 event was not rejected by the expected guard.\n' >&2
  exit 1
fi

events=$(psql_local -Atqc "SELECT count(*) FROM public.request_events WHERE request_id = '$request_id'::uuid")
if [[ "$events" != 1 ]]; then
  printf 'Expected exactly one initial M07 event; found %s.\n' "$events" >&2
  exit 1
fi

printf 'M07 two-session race passed: first initial event committed, concurrent duplicate rejected, exactly one immutable event remains in the disposable local database.\n'
