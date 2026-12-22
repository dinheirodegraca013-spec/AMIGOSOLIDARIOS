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
  it("mantém rótulos ligados aos controles do design system", () => {
    for (const id of ["m21-search", "m21-category"]) {
      const control = container.querySelector<HTMLElement>(`#${id}`);
      expect(control).not.toBeNull();
      expect(container.querySelector(`label[for="${id}"]`)).not.toBeNull();
    }
  });

  it("distingue pelo nome acessível a prévia de cada item", () => {
    const buttons = [...container.querySelectorAll("button")].filter(
      (button) => button.textContent?.trim() === "Ver prévia",
    );
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
      "Ver prévia de Sabonete líquido — exemplo fictício",
      "Ver prévia de Fralda geriátrica — exemplo fictício",
      "Ver prévia de Kit alimentar — exemplo fictício",
    ]);
  });

  it("move o foco para a nova seção ao abrir a prévia de um item", () => {
    const button = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Ver prévia de Sabonete líquido — exemplo fictício"]',
    );
    if (!button) throw new Error("Ação de prévia do item não encontrada");
    act(() => button.focus());
    act(() => button.click());

    const heading = [...container.querySelectorAll("h3")].find((candidate) =>
      candidate.textContent?.includes("Montar prévia, sem confirmar"),
    );
    expect(heading?.getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(heading);
  });

  it("recusa quantidade fracionária na prévia de estoque unitário", () => {
    const tab = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Prévia de movimentação"),
    );
    if (!tab) throw new Error("Aba de movimentação não encontrada");
    act(() => tab.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    const item = container.querySelector<HTMLSelectElement>("#m21-item-select");
    const type =
      container.querySelector<HTMLSelectElement>("#m21-movement-type");
    const quantity = container.querySelector<HTMLInputElement>("#m21-quantity");
    const form = container.querySelector("form");
    if (!item || !type || !quantity || !form) {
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
      setInputValue?.call(quantity, "2.5");
      quantity.dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() => form.dispatchEvent(new Event("submit", { bubbles: true })));

    expect(container.textContent).toContain(
      "quantidade inteira maior que zero",
    );
    expect(container.textContent).not.toContain("Prévia local:");
    expect(fetch).not.toHaveBeenCalled();
  });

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

  it("remove uma prévia quando um dos campos usados nela muda", () => {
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
    expect(container.textContent).toContain("de 2 unidade(s)");

    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(quantity, "3");
      quantity.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).not.toContain("Prévia local:");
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

  it("reinicia filtros, aba e contagem local em um único comando", () => {
    const inventoryTab = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.includes("Contagem física"),
    );
    if (!inventoryTab) throw new Error("Aba de contagem física não encontrada");
    act(() =>
      inventoryTab.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    const count = container.querySelector<HTMLInputElement>(
      'input[aria-label="Contagem fictícia — Sabonete líquido — exemplo fictício"]',
    );
    if (!count) throw new Error("Campo de contagem fictícia não encontrado");
    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(count, "9");
      count.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(container.textContent).toContain("Diferença de exemplo: -3");

    const reset = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Reiniciar demonstração"),
    );
    if (!reset) throw new Error("Botão de reinício não encontrado");
    act(() => reset.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(
      [...container.querySelectorAll("button")]
        .find((button) => button.textContent?.includes("Itens e locais"))
        ?.getAttribute("aria-current"),
    ).toBe("page");
    expect(container.textContent).not.toContain("Diferença de exemplo: -3");
    expect(fetch).not.toHaveBeenCalled();
  });
});
