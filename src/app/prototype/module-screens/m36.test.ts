// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m36 } from "../../../lib/prototype/modules/m36";
import { M36PrototypeScreen } from "./m36";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M36PrototypeScreen, { module: m36 })));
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

describe("protótipo M36 — seleção de solicitação fictícia", () => {
  it("abre o detalhe da solicitação selecionada sem expor dados pessoais", () => {
    clickButton("Solicitações demonstrativas");
    clickButton("DEMO-002");

    expect(container.textContent).toContain("DEMO-002 · exemplo fictício");
    expect(container.textContent).toContain("Serviços gerais");
    expect(container.textContent).toContain("nenhum currículo, identidade");
    expect(
      container.querySelector('tbody button[aria-pressed="true"]')?.textContent,
    ).toBe("DEMO-002");
  });

  it("não mostra detalhe quando o filtro exclui o exemplo selecionado", () => {
    clickButton("Solicitações demonstrativas");
    clickButton("DEMO-002");
    const search = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    if (!search) throw new Error("Campo de filtro não encontrado");

    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(search, "Administração");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).not.toContain("DEMO-002 · exemplo fictício");
    expect(container.textContent).toContain("DEMO-001");

    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(search, "");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).not.toContain("DEMO-002 · exemplo fictício");
  });

  it("limpa a busca e restaura exemplos sem manter seleção", () => {
    clickButton("Solicitações demonstrativas");
    const search = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    if (!search) throw new Error("Campo de filtro não encontrado");
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "Administração");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    clickButton("Limpar busca");
    expect(search.value).toBe("");
    expect(container.textContent).toContain("DEMO-001");
    expect(container.textContent).toContain("DEMO-002");
    expect(container.textContent).not.toContain("DEMO-001 · exemplo fictício");
  });
});
