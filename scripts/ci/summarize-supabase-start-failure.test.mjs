import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { summarize } from "./summarize-supabase-start-failure.mjs";

const script = fileURLToPath(
  new URL("./summarize-supabase-start-failure.mjs", import.meta.url),
);

test("classifies startup errors but never copies raw secrets, ANSI, or Unicode text", () => {
  const raw = [
    "Cannot connect to the Docker daemon at unix:///var/run/docker.sock",
    "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.signature",
    "DATABASE_URL=postgres://admin:super-secret@example.invalid:5432/postgres",
    "ação: 🚀 \u001b[31mfailed to start container\u001b[0m",
  ].join("\r\n");
  const result = summarize(Buffer.from(raw, "utf8"), 1);

  assert.deepEqual(result.categories, [
    "docker_daemon_unavailable",
    "container_start_failure",
  ]);
  assert.equal(result.utf8Valid, true);
  const output = JSON.stringify(result);
  for (const secret of [
    "Bearer",
    "eyJhbGci",
    "super-secret",
    "postgres://",
    "🚀",
    "\\u001b",
    "docker.sock",
  ]) {
    assert.equal(output.includes(secret), false, `diagnostic leaked ${secret}`);
  }
});

test("classifies a valid but clipped failure log without emitting the clipped content", () => {
  const clipped = `${"secret-value ".repeat(900)}\nCannot connect to the Docker daemon\ncredential-tail-abc123`;
  const result = summarize(Buffer.from(clipped.slice(0, -9), "utf8"), 1);

  assert.deepEqual(result.categories, ["docker_daemon_unavailable"]);
  assert.equal(JSON.stringify(result).includes("secret-value"), false);
  assert.equal(JSON.stringify(result).includes("credential-tail"), false);
});

test("marks invalid or byte-truncated UTF-8 without echoing bytes", () => {
  const result = summarize(
    Buffer.from([0x66, 0x61, 0x69, 0x6c, 0x65, 0x64, 0x20, 0xf0, 0x9f]),
    1,
  );

  assert.deepEqual(result.categories, ["invalid_utf8_log"]);
  assert.equal(result.utf8Valid, false);
  assert.doesNotMatch(JSON.stringify(result), /failed|f0|9f/i);
});

test("classifies an unrecognized failure only as unclassified", () => {
  const result = summarize(
    Buffer.from(
      "unfamiliar diagnostic: personal data and arbitrary text",
      "utf8",
    ),
    3,
    "available",
  );

  assert.deepEqual(result.categories, ["unclassified"]);
  assert.equal(result.dockerDaemon, "available");
  assert.equal(JSON.stringify(result).includes("personal data"), false);
});

test("classifies common frozen-lock, health, resource, and Docker API failures without echoing logs", () => {
  const cases = [
    [
      "supabase_lock_missing",
      "supabase/supabase.lock not found; run supabase start to create it",
    ],
    [
      "supabase_lock_stale",
      "supabase/supabase.lock is stale for: auth (revision changed)",
    ],
    ["container_health_check", "service health check failed after timeout"],
    [
      "docker_resource_exhaustion",
      "container exited with code 137 after out of memory",
    ],
    [
      "docker_api_version_mismatch",
      "client version is too old; minimum supported API version is 1.44",
    ],
    ["image_registry_rate_limit", "toomanyrequests: rate limit exceeded"],
    [
      "stack_lease_timeout",
      "timed out waiting for project lease after 60 seconds",
    ],
  ];

  for (const [category, log] of cases) {
    const result = summarize(
      Buffer.from(
        `${log}\nAuthorization: Bearer never-print-this-secret`,
        "utf8",
      ),
      1,
      "available",
    );
    assert.ok(
      result.categories.includes(category),
      `expected ${category}, received ${result.categories.join(",")}`,
    );
    assert.equal(JSON.stringify(result).includes(log), false);
    assert.equal(
      JSON.stringify(result).includes("never-print-this-secret"),
      false,
    );
  }
});

test("reports an unavailable Docker daemon from an allowlisted state only", () => {
  const result = summarize(
    Buffer.from(
      "arbitrary private runner output: bearer=never-print-this",
      "utf8",
    ),
    125,
    "unavailable",
  );

  assert.deepEqual(result.categories, ["docker_daemon_unavailable"]);
  assert.equal(result.dockerDaemon, "unavailable");
  assert.equal(JSON.stringify(result).includes("never-print-this"), false);
  assert.equal(JSON.stringify(result).includes("runner output"), false);
});

test("rejects arbitrary daemon-state text instead of echoing it", () => {
  const result = summarize(
    Buffer.from("unknown failure"),
    1,
    "available bearer=secret",
  );

  assert.equal(result.dockerDaemon, "unknown");
  assert.deepEqual(result.categories, ["unclassified"]);
  assert.equal(JSON.stringify(result).includes("secret"), false);
});

test("CLI emits only the structured summary", async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "sigs-ci-diagnostic-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const logPath = path.join(dir, "supabase-start.log");
  await writeFile(
    logPath,
    "failed to pull image: private/image:secret-tag\n",
    "utf8",
  );
  const result = spawnSync(
    process.execPath,
    [script, logPath, "1", "available"],
    {
      encoding: "utf8",
    },
  );

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).categories, ["image_pull"]);
  assert.equal(JSON.parse(result.stdout).dockerDaemon, "available");
  assert.equal(result.stdout.includes("private/image"), false);
  assert.equal(result.stdout.includes("secret-tag"), false);
});
