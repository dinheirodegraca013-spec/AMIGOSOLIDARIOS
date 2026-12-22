import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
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
try {
  let response;
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null)
      throw new Error(`Servidor local terminou: ${server.exitCode}`);
    try {
      response = await fetch(`${base}/prototype/m25`);
      if (response.ok) break;
    } catch {}
    await delay(500);
  }
  assert.equal(response?.status, 200);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const apiRequests = [];
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/"))
      apiRequests.push(request.url());
  });

  await page.goto(`${base}/prototype/m31`, { waitUntil: "networkidle" });
  await page
    .locator("#m31-category-filter")
    .selectOption("Reclamações (fictício)");
  await page
    .getByRole("heading", { name: "Reclamações (fictício)", exact: true })
    .waitFor();
  assert.equal(
    await page
      .getByRole("heading", { name: "Sugestões (fictício)", exact: true })
      .count(),
    0,
  );

  await page.goto(`${base}/prototype/m32`, { waitUntil: "networkidle" });
  await page.locator("#m32-purpose").selectOption({ index: 1 });
  await page.locator("#m32-channel").selectOption({ index: 1 });
  await page.locator("#m32-template").selectOption({ index: 1 });
  await page
    .getByRole("button", { name: "Gerar prévia local", exact: true })
    .click();
  await page
    .getByText("Prévia local · destinatário: nenhum", { exact: true })
    .waitFor();

  await page.goto(`${base}/prototype/m33`, { waitUntil: "networkidle" });
  await page.locator("#m33-scenario").selectOption({ index: 1 });
  await page
    .getByRole("button", { name: "Exibir prévia local", exact: true })
    .click();
  await page
    .getByText("Solicitação sem responsável (fictícia)", { exact: true })
    .waitFor();
  assert.equal(
    await page
      .getByRole("button", {
        name: "Limpar histórico desta sessão",
        exact: true,
      })
      .isEnabled(),
    true,
  );

  await page.goto(`${base}/prototype/m34`, { waitUntil: "networkidle" });
  await page
    .getByPlaceholder("Nome ou fonte do indicador")
    .fill("sem indicador sintético");
  await page
    .getByText("Nenhum indicador corresponde à busca.", { exact: true })
    .waitFor();

  await page.goto(`${base}/prototype/m37`, { waitUntil: "networkidle" });
  await page
    .getByPlaceholder("Ex.: cadeira de rodas")
    .fill("sem item sintético");
  await page
    .getByText("Nenhum item fictício corresponde aos filtros.", { exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Limpar filtros", exact: true })
    .click();
  const f08Example = page
    .getByRole("row")
    .filter({ hasText: "Cadeira de rodas (item fictício)" })
    .getByRole("button", {
      name: "F08 de exemplo — sem pessoa identificada",
      exact: true,
    });
  await f08Example.click();
  const selectedExample = page.locator("#m37-selected-record");
  await selectedExample
    .getByRole("heading", {
      name: "Detalhes do exemplo selecionado",
      exact: true,
    })
    .waitFor();
  assert.match(await selectedExample.textContent(), /cadeira de rodas/i);
  await selectedExample.getByRole("button", { name: /fechar/i }).click();
  assert.equal(
    await selectedExample.count(),
    0,
    "O detalhe sintético deve fechar",
  );
  assert.deepEqual(apiRequests, [], "Os protótipos não podem chamar API");
  assert.deepEqual(pageErrors, [], "As rotas não podem emitir erro de página");
  process.stdout.write(
    "PASS M31 filtro; M32/M33 prévias locais; M34/M37 filtro, detalhe F08 sintético e fechamento; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
