import assert from "node:assert/strict";
import test from "node:test";
import {
  identifyService,
  parseExitCode,
  parseHealth,
  summarizeInput,
} from "./summarize-supabase-containers.mjs";

test("identifies only allowlisted Supabase services", () => {
  assert.equal(identifyService("supabase_db_project"), "supabase_db");
  assert.equal(
    identifyService("SUPABASE_EDGE_RUNTIME_project"),
    "supabase_edge_runtime",
  );
  assert.equal(identifyService("other_db_project"), null);
  assert.equal(identifyService("supabase_unknown_project"), null);
  assert.equal(identifyService("supabase_db_project;echo-secret"), null);
});

test("summarizes state, exit code, and health while omitting raw fields", () => {
  const input = [
    "supabase_db_project|exited|Exited (17) 2 seconds ago",
    "supabase_auth_project|running|Up 3 seconds (healthy)",
    "external-service|exited|Exited (9) 1 second ago",
    "supabase_kong_project|running|Up 3 seconds",
  ].join("\n");
  const summary = summarizeInput(input);

  assert.deepEqual(summary.services, [
    {
      name: "supabase_auth",
      state: "running",
      exitCode: null,
      health: "healthy",
    },
    { name: "supabase_db", state: "exited", exitCode: 17, health: null },
    { name: "supabase_kong", state: "running", exitCode: null, health: null },
  ]);
  assert.equal(JSON.stringify(summary).includes("external-service"), false);
  assert.equal(JSON.stringify(summary).includes("2 seconds ago"), false);
});

test("never includes command, environment, URL, or arbitrary status text", () => {
  const raw = [
    "supabase_db_project|exited|Exited (1) SECRET_VALUE_URL=https://private.invalid",
    "supabase_auth_project|running|Up (healthy) command=do-not-print",
  ].join("\n");
  const summary = JSON.stringify(summarizeInput(raw));

  for (const value of [
    "SECRET_VALUE",
    "https://",
    "private.invalid",
    "command=",
    "do-not-print",
  ]) {
    assert.equal(summary.includes(value), false);
  }
});

test("uses fixed values for unknown state and rejects invalid exit codes", () => {
  const summary = summarizeInput(
    "supabase_db_project|surprise|Exited (999) not-a-status\n",
  );
  assert.deepEqual(summary.services, [
    { name: "supabase_db", state: "unknown", exitCode: null, health: null },
  ]);
  assert.equal(parseExitCode("exited", "Exited (256) too high"), null);
  assert.equal(parseHealth("running (starting)"), "starting");
});

test("bounds oversized input and excessive line counts", () => {
  const oversized = summarizeInput("x".repeat(256 * 1024 + 1));
  assert.equal(oversized.snapshotStatus, "input_too_large");

  const many = Array.from(
    { length: 258 },
    (_, index) => `supabase_db_project_${index}|running|Up 1 second`,
  ).join("\n");
  const limited = summarizeInput(many);
  assert.equal(limited.services.length, 256);
  assert.equal(limited.omittedLines, 2);
});
