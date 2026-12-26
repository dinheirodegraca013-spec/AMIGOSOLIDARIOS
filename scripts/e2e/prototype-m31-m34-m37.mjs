import assert from "node:assert/strict";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "@playwright/test";
import { startPrototypeE2EServer } from "./prototype-server.mjs";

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
const server = startPrototypeE2EServer(port);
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

  await page.goto(`${base}/prototype/m35`, { waitUntil: "networkidle" });
  const governanceSections = [
    ["Fontes e finalidades", "Fontes candidatas sem conexão"],
    ["Revisão humana", "Nenhuma saída foi gerada"],
    ["Governança e riscos", "Usos proibidos"],
    ["Painel demonstrativo", "Nenhum relatório ou processamento existe"],
  ];
  for (const [section, expected] of governanceSections) {
    await page.getByRole("button", { name: section, exact: true }).click();
    await page.getByText(expected, { exact: false }).waitFor();
  }
  await page.locator("#m35-report-search").fill("sem indicador sintético");
  await page
    .getByText("Nenhum exemplo fictício corresponde à busca.", {
      exact: true,
    })
    .waitFor();
  await page.getByRole("button", { name: "Limpar busca", exact: true }).click();
  await page.getByText("3 de 3 exemplos", { exact: false }).waitFor();

  await page.goto(`${base}/prototype/m36`, { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Solicitações demonstrativas", exact: true })
    .click();
  const m36Search = page.locator("#m36-request-search");
  await m36Search.fill("DEMO-002");
  await page.getByRole("row").filter({ hasText: "DEMO-002" }).waitFor();
  assert.equal(
    await page.getByRole("row").filter({ hasText: "DEMO-001" }).count(),
    0,
    "A busca M36 deve ocultar os exemplos sem correspondência",
  );
  const csvDownloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Exportar exemplos CSV", exact: true })
    .click();
  const csvDownload = await csvDownloadPromise;
  assert.equal(
    csvDownload.suggestedFilename(),
    "sigs-m36-exemplos-sinteticos.csv",
  );
  await page
    .getByText("1 exemplo sintético exportado neste dispositivo", {
      exact: false,
    })
    .waitFor();
  await page.getByRole("button", { name: "Limpar busca", exact: true }).click();
  await page.getByRole("row").filter({ hasText: "DEMO-001" }).waitFor();

  await page
    .getByRole("button", {
      name: "Rascunho curricular (proposta)",
      exact: true,
    })
    .click();
  const m36Draft = [
    ["education", "Escolaridade sintética"],
    ["training", "Formação demonstrativa"],
    ["interest", "Interesse fictício"],
    ["experience", "Experiência de teste"],
    ["availability", "Disponibilidade sintética"],
    ["courses", "Curso demonstrativo"],
  ];
  for (const [field, value] of m36Draft) {
    const input = page.locator(`#m36-draft-${field}`);
    await input.fill(value);
    await page.getByText(value, { exact: true }).waitFor();
  }
  await page
    .getByRole("button", { name: "Limpar rascunho fictício", exact: true })
    .click();
  for (const [field] of m36Draft) {
    assert.equal(await page.locator(`#m36-draft-${field}`).inputValue(), "");
  }
  await page.getByText("Não preenchido", { exact: true }).first().waitFor();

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
    "PASS M31 filtro; M32/M33 prévias locais; M34 busca; M35 navegação e limpeza; M36 CSV sintético e rascunho; M37 detalhe F08 sintético; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
