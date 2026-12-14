#!/usr/bin/env bash
set -euo pipefail

: "${GITLEAKS_IMAGE:?Set GITLEAKS_IMAGE to the pinned Gitleaks image}"

temp_parent="${RUNNER_TEMP:-${TMPDIR:-/tmp}}"
temp_parent="${temp_parent%/}"
temp_root="$(mktemp -d "${temp_parent}/sigs-gitleaks-merge.XXXXXX")"
case "$temp_root" in
  "${temp_parent}"/sigs-gitleaks-merge.*) ;;
  *) echo "::error::Temporary regression directory is outside its expected parent."; exit 1 ;;
esac
cleanup() {
  rm -rf -- "$temp_root"
}
trap cleanup EXIT

repo="$temp_root/repo"
mkdir "$repo"
git -C "$repo" init --quiet --initial-branch=main
git -C "$repo" config user.name "Gitleaks CI regression"
git -C "$repo" config user.email "gitleaks-ci@example.invalid"

printf 'base\n' > "$repo/base.txt"
printf 'shared value\n' > "$repo/conflict.txt"
git -C "$repo" add base.txt conflict.txt
git -C "$repo" commit --quiet -m base
base_sha="$(git -C "$repo" rev-parse HEAD)"

git -C "$repo" switch --quiet -c secret-side
printf 'export BUNDLE_ENTERPRISE__CONTRIBSYS__COM=cafebabe:deadbeef\n' > "$repo/synthetic-secret.txt" # gitleaks:allow: fake detector regression fixture
printf 'side branch\n' > "$repo/conflict.txt"
git -C "$repo" add synthetic-secret.txt conflict.txt
git -C "$repo" commit --quiet -m 'synthetic secret on second parent'
side_sha="$(git -C "$repo" rev-parse HEAD)"

git -C "$repo" switch --quiet main
git -C "$repo" switch --quiet -c feature
printf 'feature\n' > "$repo/feature.txt"
printf 'feature branch\n' > "$repo/conflict.txt"
git -C "$repo" add feature.txt conflict.txt
git -C "$repo" commit --quiet -m feature
if git -C "$repo" merge --no-ff "$side_sha" -m 'merge secret side branch' > "$temp_root/merge.log" 2>&1; then
  echo "::error::The synthetic merge did not produce the expected conflict."
  exit 1
fi
printf 'export BUNDLE_ENTERPRISE__CONTRIBSYS__COM=cafebabe:feedface\n' > "$repo/merge-resolution.txt" # gitleaks:allow: fake detector regression fixture
printf 'resolved value\n' > "$repo/conflict.txt"
git -C "$repo" add conflict.txt merge-resolution.txt
git -C "$repo" commit --quiet --no-edit
head_sha="$(git -C "$repo" rev-parse HEAD)"

run_gitleaks() {
  local log_opts="$1"
  local report_path="$2"
  docker run --rm \
    --user "$(id -u):$(id -g)" \
    --network none \
    --cap-drop ALL \
    --security-opt no-new-privileges \
    --volume "$repo:/repo:ro" \
    --volume "$temp_root:/reports:rw" \
    --workdir /repo \
    "$GITLEAKS_IMAGE" \
    git --no-banner --no-color --redact --report-format json \
      --report-path "$report_path" --log-opts="$log_opts" /repo
}

summarize_report() {
  local report_path="$1"
  local scan_status="$2"
  node scripts/ci/summarize-gitleaks-report.mjs "$report_path" "$scan_status"
}

old_output="$temp_root/old-scan.log"
old_report="$temp_root/old-scan.json"
if run_gitleaks "--no-merges --first-parent ${base_sha}..${head_sha}" \
  "/reports/old-scan.json" > "$old_output" 2>&1; then
  old_status=0
else
  old_status=$?
fi
if [[ "$old_status" -ne 0 ]]; then
  summarize_report "$old_report" "$old_status" || true
  echo "::error::The old first-parent scan exited non-zero (exit=$old_status)."
  exit 1
fi
if ! grep --quiet --fixed-strings "no leaks found" "$old_output"; then
  summarize_report "$old_report" "$old_status" || true
  echo "::error::The old first-parent scan omitted its clean marker (exit=$old_status)."
  exit 1
fi

new_output="$temp_root/new-scan.log"
new_report="$temp_root/new-scan.json"
if run_gitleaks "--diff-merges=first-parent ${base_sha}..${head_sha}" \
  "/reports/new-scan.json" > "$new_output" 2>&1; then
  new_status=0
else
  new_status=$?
fi
if [[ "$new_status" -ne 1 ]] \
  || ! grep --quiet --extended-regexp "leaks found: [1-9][0-9]*" "$new_output" \
  || ! grep --quiet --fixed-strings "synthetic-secret.txt" "$temp_root/new-scan.json" \
  || ! grep --quiet --fixed-strings "merge-resolution.txt" "$temp_root/new-scan.json"; then
  summarize_report "$new_report" "$new_status" || true
  echo "::error::The full-range scan verification failed (exit=$new_status)."
  exit 1
fi

echo "Gitleaks merge-range regression passed: old scan missed; full-range scan detected second-parent and merge-resolution fixtures."

