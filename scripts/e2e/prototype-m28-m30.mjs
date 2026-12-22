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

  await page.goto(`${base}/prototype/m28`, { waitUntil: "networkidle" });
  await page
    .getByPlaceholder("Buscar nesta demonstração")
    .fill("sem correspondência sintética");
  await page
    .getByText("Nenhuma área demonstrativa corresponde aos filtros.", {
      exact: true,
    })
    .waitFor();
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  const areas = page.getByRole("region", {
    name: "Áreas financeiras demonstrativas",
  });
  assert.equal(await areas.getByRole("article").count(), 5);
  await page
    .getByRole("button", {
      name: "Despesas — solicitações e comprovantes",
      exact: true,
    })
    .click();
  await areas
    .getByRole("heading", { name: "Despesa — exemplo sem valor", exact: true })
    .waitFor();
  assert.equal(await areas.getByRole("article").count(), 1);
  assert.equal(
    await page
      .getByRole("heading", {
        name: "Recebimento — exemplo sem valor",
        exact: true,
      })
      .count(),
    0,
  );
  await page
    .getByRole("button", {
      name: "Ver controles de Despesa — exemplo sem valor",
      exact: true,
    })
    .click();
  await page
    .getByText("Solicitação, aprovação e documento fiscal", { exact: true })
    .waitFor();
  await page
    .getByText("Nenhum lançamento, pagamento ou saldo é criado", {
      exact: false,
    })
    .waitFor();

  await page.goto(`${base}/prototype/m29`, { waitUntil: "networkidle" });
  await page
    .getByLabel("Buscar metadados fictícios")
    .fill("Termo administrativo");
  await page
    .getByRole("button", { name: "Ver metadados", exact: true })
    .click();
  await page
    .getByRole("complementary", { name: "Metadados do exemplo selecionado" })
    .getByText("Termo administrativo — exemplo", { exact: true })
    .waitFor();

  await page.goto(`${base}/prototype/m30`, { waitUntil: "networkidle" });
  await page
    .getByLabel("Filtrar categoria demonstrativa")
    .selectOption("privacy");
  await page
    .getByRole("rowheader", { name: "Privacidade — exemplo", exact: true })
    .waitFor();
  assert.equal(
    await page
      .getByRole("rowheader", { name: "Continuidade operacional", exact: true })
      .count(),
    0,
  );
  assert.deepEqual(apiRequests, [], "Os protótipos não podem chamar API");
  assert.deepEqual(pageErrors, [], "As rotas não podem emitir erro de página");
  process.stdout.write(
    "PASS M28 busca, navegação e detalhes; M29 metadados sintéticos; M30 filtro de categoria; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
