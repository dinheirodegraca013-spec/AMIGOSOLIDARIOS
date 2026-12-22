import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";

async function reservePort() {
  const server = createServer();
  await new Promise((resolveListen, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolveListen);
  });
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("Porta local indisponível");
  await new Promise((resolveClose, reject) =>
    server.close((error) => (error ? reject(error) : resolveClose())),
  );
  return address.port;
}

const port = await reservePort();
const base = `http://127.0.0.1:${port}`;
const server = spawn(
  process.execPath,
  [
    resolve("node_modules/next/dist/bin/next"),
    "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
  ],
  {
    cwd: process.cwd(),
    env: {
      ...process.env,
      SIGS_E2E_TURBOPACK_ROOT: resolve(process.cwd(), ".."),
    },
    stdio: "ignore",
    windowsHide: true,
  },
);
let browser;
const violations = [];
try {
  let ready = false;
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null)
      throw new Error(`Servidor local terminou: ${server.exitCode}`);
    try {
      if ((await fetch(`${base}/prototype/m01`)).ok) {
        ready = true;
        break;
      }
    } catch {}
    await delay(500);
  }
  if (!ready) throw new Error("Servidor local não ficou pronto em 90 s");
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const apiRequests = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/"))
      apiRequests.push(request.url());
  });
  const routes = [
    { label: "AUTH /", path: "/" },
    { label: "UPDATE PASSWORD", path: "/update-password" },
    { label: "PROTOTYPE INDEX", path: "/prototype" },
    ...Array.from({ length: 37 }, (_, index) => {
      const number = index + 1;
      return {
        label: `M${String(number).padStart(2, "0")}`,
        path: `/prototype/m${String(number).padStart(2, "0")}`,
      };
    }),
  ];
  for (const { label, path } of routes) {
    const response = await page.goto(`${base}${path}`, {
      waitUntil: "networkidle",
    });
    if (!response?.ok())
      throw new Error(`${label}: HTTP ${response?.status() ?? "sem resposta"}`);
    const visibleUrl = new URL(page.url());
    if (visibleUrl.origin !== base)
      throw new Error(
        `${label}: destino fora do servidor local: ${visibleUrl}`,
      );
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    for (const violation of result.violations) {
      violations.push({
        route: label,
        visiblePath: visibleUrl.pathname,
        id: violation.id,
        impact: violation.impact,
        description: violation.description,
        targets: violation.nodes.map((node) => node.target),
      });
    }
  }
  if (apiRequests.length)
    throw new Error(`Protótipos fizeram ${apiRequests.length} chamadas de API`);
  process.stdout.write(
    `Scanned ${routes.length}/40 public URLs; ${violations.length} axe violations\n`,
  );
  for (const violation of violations)
    process.stdout.write(`${JSON.stringify(violation)}\n`);
  if (violations.length) process.exitCode = 1;
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
