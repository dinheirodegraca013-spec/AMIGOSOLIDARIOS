#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const allowedServices = [
  "db",
  "auth",
  "rest",
  "realtime",
  "storage",
  "imgproxy",
  "kong",
  "studio",
  "inbucket",
  "vector",
  "analytics",
  "meta",
  "functions",
  "edge_runtime",
  "logflare",
];
const states = new Set([
  "created",
  "restarting",
  "running",
  "removing",
  "paused",
  "exited",
  "dead",
]);
const maxInputBytes = 256 * 1024;
const maxLines = 256;

function identifyService(containerName) {
  if (
    typeof containerName !== "string" ||
    containerName.length > 128 ||
    !/^[a-zA-Z0-9_.-]+$/.test(containerName)
  ) {
    return null;
  }

  const normalized = containerName.toLowerCase();
  for (const service of allowedServices) {
    const prefix = `supabase_${service}`;
    if (normalized === prefix || normalized.startsWith(`${prefix}_`)) {
      return `supabase_${service}`;
    }
  }
  return null;
}

function parseHealth(status) {
  if (typeof status !== "string" || status.length > 256) return null;
  const match = status.match(/\((healthy|unhealthy|starting)\)/i);
  return match ? match[1].toLowerCase() : null;
}

function parseExitCode(state, status) {
  if (state !== "exited" || typeof status !== "string" || status.length > 256) {
    return null;
  }
  const match = status.match(/^Exited \((\d{1,3})\)(?:\s|$)/i);
  if (!match) return null;
  const code = Number(match[1]);
  return code <= 255 ? code : null;
}

function summarize(lines) {
  const services = [];
  for (const line of lines.slice(0, maxLines)) {
    const fields = line.split("|");
    if (fields.length !== 3) continue;
    const [containerName, rawState, status] = fields;
    const name = identifyService(containerName);
    if (!name) continue;

    const normalizedState = rawState.toLowerCase();
    const state = states.has(normalizedState) ? normalizedState : "unknown";
    services.push({
      name,
      state,
      exitCode: parseExitCode(state, status),
      health: parseHealth(status),
    });
  }

  services.sort((left, right) =>
    left.name === right.name
      ? left.state.localeCompare(right.state)
      : left.name.localeCompare(right.name),
  );
  return {
    schemaVersion: 1,
    snapshotStatus: "captured",
    services,
    omittedLines: Math.max(0, lines.length - maxLines),
  };
}

function summarizeInput(input) {
  const bytes = Buffer.from(input, "utf8");
  if (bytes.length > maxInputBytes) {
    return {
      schemaVersion: 1,
      snapshotStatus: "input_too_large",
      services: [],
      omittedLines: null,
    };
  }
  return summarize(input.split(/\r?\n/).filter(Boolean));
}

function main() {
  const result = summarizeInput(readFileSync(0, "utf8"));
  process.stdout.write(`${JSON.stringify(result)}\n`);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}

export {
  identifyService,
  parseExitCode,
  parseHealth,
  summarize,
  summarizeInput,
};
