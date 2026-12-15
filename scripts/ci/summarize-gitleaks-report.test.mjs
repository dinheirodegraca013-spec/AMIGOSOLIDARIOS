import assert from "node:assert/strict";
import test from "node:test";
import { summarize } from "./summarize-gitleaks-report.mjs";

test("keeps only safe finding metadata and never emits secret fields", () => {
  const report = JSON.stringify([
    {
      RuleID: "generic-api-key",
      File: "supabase/tests/example.test.sql",
      StartLine: 12,
      Commit: "a".repeat(40),
      Fingerprint: "private-fingerprint",
      Secret: "synthetic-secret-value",
      Match: "token=synthetic-secret-value",
    },
  ]);

  const result = summarize(Buffer.from(report, "utf8"), 1);
  assert.deepEqual(result, {
    schemaVersion: 1,
    exitCode: 1,
    reportValid: true,
    findingCount: 1,
    findings: [
      {
        ruleId: "generic-api-key",
        file: "supabase/tests/example.test.sql",
        startLine: 12,
        commit: "a".repeat(40),
      },
    ],
  });

  const output = JSON.stringify(result);
  for (const sensitive of [
    "synthetic-secret-value",
    "private-fingerprint",
    "token=",
    "Secret",
    "Match",
  ]) {
    assert.equal(output.includes(sensitive), false);
  }
});

test("withholds unsafe paths and malformed metadata", () => {
  const result = summarize(
    Buffer.from(
      JSON.stringify([
        {
          RuleID: "valid-rule",
          File: "../../private/name",
          StartLine: "secret-line",
          Commit: "not-a-commit",
          Secret: "must-not-appear",
        },
      ]),
      "utf8",
    ),
    1,
  );

  assert.deepEqual(result.findings, [
    {
      ruleId: "valid-rule",
      file: "[path-withheld]",
      startLine: null,
      commit: null,
    },
  ]);
  assert.equal(JSON.stringify(result).includes("must-not-appear"), false);
});

test("reports invalid JSON without echoing its contents", () => {
  const result = summarize(Buffer.from('{"Secret":"do-not-print"', "utf8"), 2);

  assert.deepEqual(result, {
    schemaVersion: 1,
    exitCode: 2,
    reportValid: false,
    findingCount: null,
    findings: [],
  });
  assert.equal(JSON.stringify(result).includes("do-not-print"), false);
});
