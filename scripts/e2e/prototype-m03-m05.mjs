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
    if (server.exitCode !== null) {
      throw new Error(`Servidor local terminou: ${server.exitCode}`);
    }
    try {
      response = await fetch(`${base}/prototype/m03`);
      if (response.ok) break;
    } catch {
      // O servidor ainda está compilando.
    }
    await delay(500);
  }
  assert.equal(response?.status, 200);

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const apiRequests = [];
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto(`${base}/prototype/m03`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Novo rascunho fictício" }).click();
  await page.getByLabel("Referência fictícia").fill("FICTÍCIO-004");
  await page.getByRole("button", { name: "Criar rascunho nesta tela" }).click();
  await page
    .getByText("Ficha FICTÍCIO-004 criada somente nesta tela.")
    .waitFor();
  await page
    .getByRole("button", { name: "Selecionar cadastro FICTÍCIO-004" })
    .waitFor();

  await page.goto(`${base}/prototype/m04`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Nova simulação" }).click();
  await page.getByLabel("Origem inicial").selectOption("Evento comunitário");
  await page.getByLabel("Origem da visita").selectOption("Escolas");
  await page
    .getByLabel("Origem da solicitação")
    .selectOption("Procura espontânea");
  await page
    .getByLabel("Origem do encaminhamento recebido")
    .selectOption("Unidades de saúde");
  await page.getByRole("button", { name: "Registrar exemplo local" }).click();
  await page
    .getByText("Origem inicial: Evento comunitário", { exact: true })
    .waitFor();
  await page
    .getByText("Origem da visita: Escolas", { exact: true })
    .waitFor();
  await page
    .getByText("Origem da solicitação: Procura espontânea", { exact: true })
    .waitFor();
  await page
    .getByText("Origem do encaminhamento recebido: Unidades de saúde", {
      exact: true,
    })
    .waitFor();
  await page.getByRole("button", { name: "Nova simulação" }).click();
  assert.equal(
    await page
      .getByText("Origem inicial: Evento comunitário", { exact: true })
      .count(),
    0,
    "Abrir nova simulação deve limpar o registro anterior",
  );

  await page.goto(`${base}/prototype/m05`, { waitUntil: "networkidle" });
  await page
    .getByRole("button", { name: "Pessoa demonstrativa A DEMO-A" })
    .click();
  await page.getByRole("button", { name: /F01.*Falar com Santiago/ }).click();
  await page
    .getByRole("button", { name: "Gerar protocolo demonstrativo" })
    .click();
  await page
    .getByText("Protocolo DEMO-0001 criado apenas nesta sessão.", {
      exact: false,
    })
    .waitFor();
  await page.getByText("DEMO-0001", { exact: true }).waitFor();

  await page.goto(`${base}/prototype/m06`, { waitUntil: "networkidle" });
  const queueResults = page.getByText(
    "Exibindo 1 de 3 registros demonstrativos.",
    { exact: true },
  );
  await page.getByLabel("Pesquisar demonstração").fill("M06-DEMO-002");
  await page
    .getByLabel("Profissional demonstrativo")
    .selectOption("STAFF-DEMO-002");
  await queueResults.waitFor();
  await page
    .getByText("M06-DEMO-002 · sem pessoa real", { exact: true })
    .waitFor();
  assert.equal(
    await page
      .getByText("M06-DEMO-001 · sem pessoa real", { exact: true })
      .count(),
    0,
    "A combinação de busca e profissional deve excluir os outros registros",
  );
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await page
    .getByText("Exibindo 3 de 3 registros demonstrativos.", { exact: true })
    .waitFor();
  assert.equal(
    await page.locator("article").count(),
    3,
    "Limpar filtros deve restaurar todos os registros fictícios",
  );

  assert.deepEqual(apiRequests, [], "Os protótipos não podem chamar API");
  assert.deepEqual(pageErrors, [], "As rotas não podem emitir erro de página");
  process.stdout.write(
    "PASS M03 rascunho; M04 origem simulada/limpeza; M05 protocolo; M06 filtros/limpeza; zero API; zero page errors\n",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) server.kill();
}
