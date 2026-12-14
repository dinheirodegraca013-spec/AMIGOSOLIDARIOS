#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { TextDecoder } from "node:util";

const MAX_LOG_BYTES = 2 * 1024 * 1024;

const categories = [
  [
    "docker_daemon_unavailable",
    /cannot connect to the docker daemon|is the docker daemon running|error during connect/i,
  ],
  [
    "port_conflict",
    /port is already allocated|address already in use|bind:.*in use/i,
  ],
  ["disk_space", /no space left on device|not enough disk space/i],
  [
    "network_timeout",
    /context deadline exceeded|i\/o timeout|timed out|connection refused/i,
  ],
  [
    "image_pull",
    /failed to pull image|pull access denied|manifest unknown|unauthorized: authentication required/i,
  ],
  ["permission_denied", /permission denied|operation not permitted/i],
  [
    "container_start_failure",
    /container.*(failed|exited)|failed to start.*container|health check.*failed/i,
  ],
  [
    "configuration_error",
    /invalid configuration|config.*(invalid|parse error)|missing required.*(config|setting)/i,
  ],
];

function summarize(bytes, exitCode, dockerDaemon = "unknown") {
  let log;
  let utf8Valid = true;
  try {
    log = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    utf8Valid = false;
    log = "";
  }

  const inspectedText =
    bytes.length > MAX_LOG_BYTES
      ? `${log.slice(0, MAX_LOG_BYTES / 2)}\n${log.slice(-(MAX_LOG_BYTES / 2))}`
      : log;

  const matched = utf8Valid
    ? categories
        .filter(([, pattern]) => pattern.test(inspectedText))
        .map(([name]) => name)
    : [];
  if (
    dockerDaemon === "unavailable" &&
    !matched.includes("docker_daemon_unavailable")
  ) {
    matched.push("docker_daemon_unavailable");
  }

  return {
    schemaVersion: 1,
    exitCode: Number.isInteger(exitCode) ? exitCode : null,
    logBytes: bytes.length,
    logTruncatedForClassification: bytes.length > MAX_LOG_BYTES,
    utf8Valid,
    categories: !utf8Valid
      ? dockerDaemon === "unavailable"
        ? ["invalid_utf8_log", "docker_daemon_unavailable"]
        : ["invalid_utf8_log"]
      : matched.length
        ? matched
        : ["unclassified"],
    dockerDaemon: ["available", "unavailable"].includes(dockerDaemon)
      ? dockerDaemon
      : "unknown",
  };
}

async function main(args) {
  const [logPath, rawExitCode, rawDaemonState = "unknown"] = args;
  if (!logPath || rawExitCode === undefined || args.length > 3) {
    process.stderr.write(
      "Uso: node summarize-supabase-start-failure.mjs <log-path> <exit-code> [<docker-state>]\n",
    );
    process.exitCode = 2;
    return;
  }

  let bytes;
  try {
    bytes = await readFile(logPath);
  } catch {
    process.stdout.write(
      `${JSON.stringify({ schemaVersion: 1, exitCode: Number(rawExitCode) || null, logBytes: null, logTruncatedForClassification: false, utf8Valid: null, categories: ["log_unavailable"], dockerDaemon: ["available", "unavailable"].includes(rawDaemonState) ? rawDaemonState : "unknown" })}\n`,
    );
    return;
  }

  const parsedExitCode = /^\d{1,3}$/.test(rawExitCode)
    ? Number(rawExitCode)
    : null;
  process.stdout.write(
    `${JSON.stringify(summarize(bytes, parsedExitCode, rawDaemonState))}\n`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await main(process.argv.slice(2));
}

export { summarize };
