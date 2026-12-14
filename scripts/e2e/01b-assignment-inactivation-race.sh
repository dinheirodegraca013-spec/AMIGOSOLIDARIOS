#!/usr/bin/env bash
set -euo pipefail

# Two-session local regression for the unit assignment lifecycle triggers.
# Never accepts a database URL: the test is pinned to Supabase's local loopback port.
readonly DB_HOST=127.0.0.1
readonly DB_PORT=${SIGS_LOCAL_DB_PORT:-26170}
readonly DB_NAME=postgres
readonly DB_USER=postgres
readonly DB_PASSWORD=${SIGS_LOCAL_DB_PASSWORD:-postgres}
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
  for pid in "${insert_pid:-}" "${inactivate_pid:-}"; do
    if [[ -n "$pid" ]]; then
      kill "$pid" >/dev/null 2>&1 || true
      wait "$pid" >/dev/null 2>&1 || true
    fi
  done
  if [[ "${fixtures_created:-0}" == 1 ]]; then
    psql_local -q <<SQL >/dev/null 2>&1 || true
DELETE FROM public.user_unit_assignments WHERE auth_user_id IN ('$target_user'::uuid, '$actor_a'::uuid, '$actor_b'::uuid);
DELETE FROM public.units WHERE id IN ('$unit_insert_first'::uuid, '$unit_inactivate_first'::uuid);
DELETE FROM auth.users WHERE id IN ('$target_user'::uuid, '$actor_a'::uuid, '$actor_b'::uuid);
SQL
    remaining=$(psql_local -Atqc \
      "SELECT (SELECT count(*) FROM public.units WHERE id IN ('$unit_insert_first'::uuid, '$unit_inactivate_first'::uuid)) + (SELECT count(*) FROM public.user_unit_assignments WHERE auth_user_id IN ('$target_user'::uuid, '$actor_a'::uuid, '$actor_b'::uuid)) + (SELECT count(*) FROM auth.users WHERE id IN ('$target_user'::uuid, '$actor_a'::uuid, '$actor_b'::uuid))") || remaining=1
    if [[ "$remaining" != 0 ]]; then
      printf 'Synthetic fixture cleanup failed (%s rows remain).\n' "$remaining" >&2
      exit_code=1
    fi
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

target_user=$(random_uuid)
actor_a=$(random_uuid)
actor_b=$(random_uuid)
unit_insert_first=$(random_uuid)
unit_inactivate_first=$(random_uuid)
run_id=${target_user//-/}
insert_app="sigs01b_insert_${run_id}"
inactivate_app="sigs01b_inactivate_${run_id}"

schema_ready=$(psql_local -Atqc "SELECT EXISTS (SELECT 1 FROM supabase_migrations.schema_migrations WHERE version = '20261212021000') AND to_regclass('public.units') IS NOT NULL AND to_regprocedure('private.prepare_unit_assignment_insert()') IS NOT NULL")
if [[ "$schema_ready" != t ]]; then
  printf 'The expected local SIGS 01B migrations are not applied.\n' >&2
  exit 2
fi
fixtures_created=1
psql_local <<SQL >/dev/null
BEGIN;
INSERT INTO auth.users (id)
VALUES ('$target_user'::uuid), ('$actor_a'::uuid), ('$actor_b'::uuid);
SELECT set_config('request.jwt.claim.sub', '$actor_a', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor_a"}', true);
INSERT INTO public.units (id, organization_id, name)
SELECT '$unit_insert_first'::uuid, id, '01B race insert first $run_id'
FROM public.organizations;
INSERT INTO public.units (id, organization_id, name)
SELECT '$unit_inactivate_first'::uuid, id, '01B race inactivation first $run_id'
FROM public.organizations;
COMMIT;
SQL

# Case 1: INSERT obtains the unit row lock first; inactivation must wait and
# then close the newly committed assignment with the inactivating actor.
PGPASSWORD="$DB_PASSWORD" PGAPPNAME="$insert_app" psql "${DB_ARGS[@]}" \
  >"$TEMP_DIR/insert-first.out" 2>&1 <<SQL &
BEGIN;
SELECT set_config('request.jwt.claim.sub', '$actor_a', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor_a"}', true);
INSERT INTO public.user_unit_assignments (auth_user_id, unit_id)
VALUES ('$target_user'::uuid, '$unit_insert_first'::uuid);
SELECT pg_sleep(20);
COMMIT;
SQL
insert_pid=$!
wait_for_activity "$insert_app" "wait_event = 'PgSleep'"

PGPASSWORD="$DB_PASSWORD" PGAPPNAME="$inactivate_app" psql "${DB_ARGS[@]}" \
  >"$TEMP_DIR/inactivate-after-insert.out" 2>&1 <<SQL &
BEGIN;
SELECT set_config('request.jwt.claim.sub', '$actor_b', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor_b"}', true);
UPDATE public.units SET status = 'inactive' WHERE id = '$unit_insert_first'::uuid;
COMMIT;
SQL
inactivate_pid=$!
wait_for_activity "$inactivate_app" "wait_event_type = 'Lock'"
wait_for_success "$insert_pid" "$TEMP_DIR/insert-first.out" "insert-first"
insert_pid=
wait_for_success "$inactivate_pid" "$TEMP_DIR/inactivate-after-insert.out" "inactivate-after-insert"
inactivate_pid=

status=$(psql_local -Atqc "SELECT status FROM public.units WHERE id = '$unit_insert_first'::uuid")
open_assignments=$(psql_local -Atqc "SELECT count(*) FROM public.user_unit_assignments WHERE auth_user_id = '$target_user'::uuid AND unit_id = '$unit_insert_first'::uuid AND ended_at IS NULL")
correct_ending_actor=$(psql_local -Atqc "SELECT count(*) FROM public.user_unit_assignments WHERE auth_user_id = '$target_user'::uuid AND unit_id = '$unit_insert_first'::uuid AND ended_by = '$actor_b'::uuid")
if [[ "$status" != inactive || "$open_assignments" != 0 || "$correct_ending_actor" != 1 ]]; then
  printf 'Insert-first race invariant failed (status=%s, open=%s, attributed=%s).\n' \
    "$status" "$open_assignments" "$correct_ending_actor" >&2
  exit 1
fi

# Case 2: inactivation owns the row lock first; a waiting INSERT must reject
# the now-inactive unit rather than create an open assignment.
PGPASSWORD="$DB_PASSWORD" PGAPPNAME="$inactivate_app" psql "${DB_ARGS[@]}" \
  >"$TEMP_DIR/inactivate-first.out" 2>&1 <<SQL &
BEGIN;
SELECT set_config('request.jwt.claim.sub', '$actor_b', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor_b"}', true);
UPDATE public.units SET status = 'inactive' WHERE id = '$unit_inactivate_first'::uuid;
SELECT pg_sleep(20);
COMMIT;
SQL
inactivate_pid=$!
wait_for_activity "$inactivate_app" "wait_event = 'PgSleep'"

PGPASSWORD="$DB_PASSWORD" PGAPPNAME="$insert_app" psql "${DB_ARGS[@]}" \
  >"$TEMP_DIR/insert-after-inactivation.out" 2>&1 <<SQL &
BEGIN;
SELECT set_config('request.jwt.claim.sub', '$actor_a', true);
SELECT set_config('request.jwt.claims', '{"sub":"$actor_a"}', true);
INSERT INTO public.user_unit_assignments (auth_user_id, unit_id)
VALUES ('$target_user'::uuid, '$unit_inactivate_first'::uuid);
COMMIT;
SQL
insert_pid=$!
wait_for_activity "$insert_app" "wait_event_type = 'Lock'"
wait_for_success "$inactivate_pid" "$TEMP_DIR/inactivate-first.out" "inactivate-first"
inactivate_pid=

set +e
wait "$insert_pid"
insert_status=$?
set -e
insert_pid=
if [[ "$insert_status" -eq 0 ]] || ! grep -Fq \
  "assignments can only be created for active units" "$TEMP_DIR/insert-after-inactivation.out"; then
  cat "$TEMP_DIR/insert-after-inactivation.out" >&2
  printf 'Expected the waiting assignment insert to reject the inactive unit.\n' >&2
  exit 1
fi

status=$(psql_local -Atqc "SELECT status FROM public.units WHERE id = '$unit_inactivate_first'::uuid")
assignments=$(psql_local -Atqc "SELECT count(*) FROM public.user_unit_assignments WHERE auth_user_id = '$target_user'::uuid AND unit_id = '$unit_inactivate_first'::uuid")
if [[ "$status" != inactive || "$assignments" != 0 ]]; then
  printf 'Inactivation-first race invariant failed (status=%s, assignments=%s).\n' \
    "$status" "$assignments" >&2
  exit 1
fi

printf '01B two-session assignment/inactivation race passed; synthetic rows are removed on exit.\n'
