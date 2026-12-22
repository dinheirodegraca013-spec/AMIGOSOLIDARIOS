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
      response = await fetch(`${base}/prototype/m13`);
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

  await page.goto(`${base}/prototype/m13`, { waitUntil: "networkidle" });
  const service = page.getByLabel("Serviço");
  await service.selectOption("F06");
  await page.getByText("Campos do F06", { exact: false }).waitFor();

  await page.goto(`${base}/prototype/m14`, { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Agenda fictícia", exact: true })
    .click();
  const agendaExamples = page.getByRole("list").locator("li");
  assert.equal(
    await agendaExamples.count(),
    3,
    "A agenda inicial deve exibir três exemplos",
  );
  await page
    .getByLabel("Filtrar exemplos por modalidade")
    .selectOption("Domiciliar");
  assert.equal(
    await agendaExamples.count(),
    1,
    "O filtro deve reduzir os cartões visíveis a um",
  );
  assert.equal(
    await page.getByRole("heading", { name: "Bloco demonstrativo 02" }).count(),
    1,
  );
  assert.equal(
    await page.getByRole("heading", { name: "Bloco demonstrativo 01" }).count(),
    0,
  );
  assert.equal(
    await page.getByRole("heading", { name: "Bloco demonstrativo 03" }).count(),
    0,
  );
  await page
    .getByText("1 exemplos fictícios visíveis.", { exact: false })
    .waitFor();
  await page
    .getByLabel("Filtrar exemplos por modalidade")
    .selectOption("Presencial");
  assert.equal(
    await agendaExamples.count(),
    2,
    "A modalidade presencial deve exibir dois cartões",
  );

  await page.goto(`${base}/prototype/m15`, { waitUntil: "networkidle" });
  const search = page.getByPlaceholder("Pesquisar exemplos");
  await search.fill("sem correspondência");
  await page
    .getByText("Nenhum exemplo corresponde à busca e aos filtros.")
    .waitFor();
  await page.getByRole("button", { name: "Limpar busca e filtros" }).click();
  await page
    .getByRole("list", { name: "Solicitações domiciliares fictícias" })
    .waitFor();

  assert.deepEqual(
    apiRequests,
    [],
    "As interações locais não podem chamar API",
  );
  assert.deepEqual(pageErrors, [], "Nenhuma rota pode emitir erro de página");
  process.stdout.write(
    "PASS M13 formulário local; M14 filtro local; M15 busca/limpeza; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
