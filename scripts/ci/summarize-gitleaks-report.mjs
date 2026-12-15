#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { TextDecoder } from "node:util";

function safeFilePath(value) {
  if (
    typeof value !== "string" ||
    value.length > 500 ||
    Array.from(value).some((character) => {
      const codePoint = character.codePointAt(0);
      return codePoint !== undefined && (codePoint < 32 || codePoint === 127);
    }) ||
    path.posix.isAbsolute(value) ||
    path.win32.isAbsolute(value) ||
    value.split(/[\\/]/u).includes("..")
  ) {
    return "[path-withheld]";
  }
  return value;
}

function safeRuleId(value) {
  return typeof value === "string" && /^[A-Za-z0-9_.-]{1,100}$/u.test(value)
    ? value
    : "unknown";
}

function sanitizeFinding(finding) {
  const startLine = Number.isSafeInteger(finding?.StartLine)
    ? finding.StartLine
    : null;
  const commit =
    typeof finding?.Commit === "string" &&
    /^[A-Fa-f0-9]{40}$/u.test(finding.Commit)
      ? finding.Commit.toLowerCase()
      : null;

  return {
    ruleId: safeRuleId(finding?.RuleID),
    file: safeFilePath(finding?.File),
    startLine: startLine && startLine > 0 ? startLine : null,
    commit,
  };
}

function invalidSummary(exitCode) {
  return {
    schemaVersion: 1,
    exitCode: Number.isInteger(exitCode) ? exitCode : null,
    reportValid: false,
    findingCount: null,
    findings: [],
  };
}

function summarize(bytes, exitCode) {
  let parsed;
  try {
    parsed = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
  } catch {
    return invalidSummary(exitCode);
  }
  if (!Array.isArray(parsed)) return invalidSummary(exitCode);

  return {
    schemaVersion: 1,
    exitCode: Number.isInteger(exitCode) ? exitCode : null,
    reportValid: true,
    findingCount: parsed.length,
    findings: parsed.map(sanitizeFinding),
  };
}

async function main(args) {
  const [reportPath, rawExitCode] = args;
  if (!reportPath || rawExitCode === undefined || args.length !== 2) {
    process.stderr.write(
      "Uso: node summarize-gitleaks-report.mjs <report-path> <exit-code>\n",
    );
    process.exitCode = 2;
    return;
  }

  const exitCode = /^\d{1,3}$/u.test(rawExitCode) ? Number(rawExitCode) : null;
  let bytes;
  try {
    bytes = await readFile(reportPath);
  } catch {
    process.stdout.write(`${JSON.stringify(invalidSummary(exitCode))}\n`);
    process.exitCode = 2;
    return;
  }

  const result = summarize(bytes, exitCode);
  process.stdout.write(`${JSON.stringify(result)}\n`);
  if (!result.reportValid) process.exitCode = 2;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await main(process.argv.slice(2));
}

export { summarize };
