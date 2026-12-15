// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m21 } from "../../../lib/prototype/modules/m21";
import { M21PrototypeScreen } from "./m21";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn());
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M21PrototypeScreen, { module: m21 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M21 — contagem física local", () => {
  it("gera apenas uma prévia local de movimentação, sem persistir", () => {
    const tab = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Prévia de movimentação"),
    );
    if (!tab) throw new Error("Aba de movimentação não encontrada");
    act(() => tab.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    const item = container.querySelector<HTMLSelectElement>("#m21-item-select");
    const type =
      container.querySelector<HTMLSelectElement>("#m21-movement-type");
    const quantity = container.querySelector<HTMLInputElement>("#m21-quantity");
    if (!item || !type || !quantity) {
      throw new Error("Campos de prévia de movimentação não encontrados");
    }

    act(() => {
      const setSelectValue = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;
      setSelectValue?.call(item, "DEMO-EST-001");
      item.dispatchEvent(new Event("change", { bubbles: true }));
      setSelectValue?.call(type, "Entrada — exemplo");
      type.dispatchEvent(new Event("change", { bubbles: true }));
      const setInputValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setInputValue?.call(quantity, "2");
      quantity.dispatchEvent(new Event("input", { bubbles: true }));
    });

    const form = container.querySelector("form");
    if (!form) throw new Error("Formulário de prévia não encontrado");
    act(() => form.dispatchEvent(new Event("submit", { bubbles: true })));

    expect(container.textContent).toContain(
      "Prévia local: entrada — exemplo de 2 unidade(s)",
    );
    expect(container.textContent).toContain(
      "Nenhum saldo ou histórico foi alterado",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("mostra divergência demonstrativa sem alterar o saldo ou chamar API", () => {
    const tab = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Contagem física"),
    );
    if (!tab) throw new Error("Aba de contagem física não encontrada");
    act(() => tab.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    const input = container.querySelector<HTMLInputElement>(
      'input[aria-label="Contagem fictícia — Sabonete líquido — exemplo fictício"]',
    );
    if (!input) throw new Error("Campo de contagem fictícia não encontrado");
    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(input, "11");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).toContain("Diferença de exemplo: -1");
    expect(container.textContent).toContain("Saldo fictício: 12");
    expect(container.textContent).toContain("Nenhum inventário foi fechado");
    expect(fetch).not.toHaveBeenCalled();
  });
});
