import assert from "node:assert/strict";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "@playwright/test";
import { startPrototypeE2EServer } from "./prototype-server.mjs";

async function reservePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("Porta indisponível");
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  return address.port;
}
const port = await reservePort();
const base = `http://127.0.0.1:${port}`;
const server = startPrototypeE2EServer(port);
let browser;

try {
  let response;
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null)
      throw new Error(`Servidor local terminou: ${server.exitCode}`);
    try {
      response = await fetch(`${base}/prototype/m19`);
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

  await page.goto(`${base}/prototype/m19`, { waitUntil: "networkidle" });
  await page
    .getByLabel("Situação demonstrativa")
    .selectOption("Retorno pendente");
  assert.equal(
    await page.getByRole("row").count(),
    2,
    "M19 deve mostrar cabeçalho e um exemplo filtrado",
  );

  await page.goto(`${base}/prototype/m20`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Ocultar etapas" }).click();
  await page.locator("#m20-candidate-flow").waitFor({ state: "detached" });
  await page.getByRole("button", { name: "Mostrar etapas" }).waitFor();

  assert.deepEqual(apiRequests, [], "Protótipos não devem chamar API");
  assert.deepEqual(pageErrors, [], "Rotas não devem emitir erros de página");
  process.stdout.write(
    "PASS M19 filtro demonstrativo; M20 ocultar etapas; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
