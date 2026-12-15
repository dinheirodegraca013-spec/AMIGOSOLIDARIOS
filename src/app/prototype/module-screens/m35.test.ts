// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m35 } from "../../../lib/prototype/modules/m35";
import { M35PrototypeScreen } from "./m35";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M35PrototypeScreen, { module: m35 })));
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
  return button;
}

describe("protótipo M35 — governança da IA gerencial", () => {
  it("explica a situação dos gates sem ativar geração ou conexão de dados", () => {
    clickButton("Governança e riscos");
    clickButton("Mostrar situação dos gates");

    expect(container.textContent).toContain("Nenhum gate foi aprovado");
    expect(container.textContent).toContain("continuam desativados");

    clickButton("Painel demonstrativo");
    const generate = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Gerar análise · desativado"),
    );
    const connect = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Conectar fonte · desativado"),
    );
    expect(generate?.disabled).toBe(true);
    expect(connect?.disabled).toBe(true);
    expect(container.textContent).toContain(
      "Nenhum modelo ou provedor configurado",
    );
  });
});
