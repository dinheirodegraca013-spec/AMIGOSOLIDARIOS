// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m01 } from "../../../lib/prototype/modules/m01";
import { M01PrototypeScreen } from "./m01";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M01PrototypeScreen, { module: m01 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function clickButton(label: string) {
  const button = [...container.querySelectorAll("button")].find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Botão não encontrado: ${label}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

function openDetailsFor(rowLabel: string) {
  const row = [...container.querySelectorAll("tbody tr")].find((candidate) =>
    candidate.textContent?.includes(rowLabel),
  );
  const button = row?.querySelector("button");
  if (!button) throw new Error(`Registro não encontrado: ${rowLabel}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

describe("protótipo M01 — ciclo de vínculo da unidade", () => {
  it("encerra vínculo ao inativar e exige vínculo novo ao reativar", () => {
    openDetailsFor("Unidade fictícia A");
    clickButton("Simular inativação");
    expect(container.textContent).toContain("Inativa — simulação local");
    expect(container.textContent).toContain("vínculo ativo foi encerrado");

    clickButton("Contas e vínculos");
    expect(container.textContent).toContain("Encerrado — simulação local");

    clickButton("Instituição e unidades");
    openDetailsFor("Unidade fictícia A");
    clickButton("Simular reativação");
    expect(container.textContent).toContain("Ativa — simulação local");
    expect(container.textContent).toContain(
      "vínculo anterior continua encerrado",
    );

    clickButton("Contas e vínculos");
    expect(container.textContent).toContain("Encerrado — simulação local");

    clickButton("Instituição e unidades");
    openDetailsFor("Unidade fictícia A");
    clickButton("Simular novo vínculo");
    clickButton("Contas e vínculos");
    expect(container.textContent).toContain("Novo vínculo — simulação local");
    expect(container.textContent).toContain("nenhum registro institucional");
  });
});
