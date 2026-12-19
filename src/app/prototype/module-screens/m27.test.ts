// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m27 } from "../../../lib/prototype/modules/m27";
import { M27PrototypeScreen } from "./m27";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M27PrototypeScreen, { module: m27 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M27 — busca local de patrimônio", () => {
  it("mostra o catálogo de campos candidatos sem habilitar entrada de dados", () => {
    const toggle = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Consultar campos"),
    );
    if (!toggle) throw new Error("Ação de campos candidatos não encontrada");

    expect(container.textContent).not.toContain("Classe do bem");
    act(() => toggle.click());
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(container.textContent).toContain("Classe do bem");
    expect(container.textContent).toContain("Proposta pendente de homologação");
    expect(container.querySelector("input[name='assetClass']")).toBeNull();

    act(() => toggle.click());
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain("Classe do bem");
  });

  it("abre e fecha a ficha apenas para consulta demonstrativa", () => {
    const open = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Ver ficha demonstrativa"),
    );
    if (!open) throw new Error("Ação de ficha demonstrativa não encontrada");

    act(() => open.click());
    expect(open.getAttribute("aria-expanded")).toBe("true");
    expect(container.textContent).toContain(
      "Ficha visual de exemplo. Nenhuma alteração ou movimentação é registrada.",
    );

    act(() => open.click());
    expect(open.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain(
      "Ficha visual de exemplo. Nenhuma alteração ou movimentação é registrada.",
    );
  });

  it("filtra somente exemplos fictícios e comunica o resultado", () => {
    const search =
      container.querySelector<HTMLInputElement>("#m27-asset-filter");
    if (!search) throw new Error("Campo de busca demonstrativo não encontrado");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "visual B");
      search.dispatchEvent(new Event("input", { bubbles: true }));
      search.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain("Exemplo visual B");
    expect(container.textContent).not.toContain("Exemplo visual A");
    expect(container.querySelector("[role='status']")?.textContent).toContain(
      "1 de 2 exemplos visíveis",
    );
    expect(container.textContent).toContain("não consulta o inventário");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "inexistente");
      search.dispatchEvent(new Event("input", { bubbles: true }));
      search.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain(
      "Nenhum exemplo fictício corresponde ao filtro.",
    );
    expect(container.querySelector("[role='status']")?.textContent).toContain(
      "0 de 2 exemplos visíveis",
    );
  });

  it("limpa a busca e restaura todos os exemplos", () => {
    const search =
      container.querySelector<HTMLInputElement>("#m27-asset-filter");
    if (!search) throw new Error("Campo de busca demonstrativo não encontrado");
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "visual B");
      search.dispatchEvent(new Event("input", { bubbles: true }));
      search.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const clear = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Limpar busca"),
    );
    if (!clear) throw new Error("Ação de limpar busca não encontrada");
    act(() => clear.click());
    expect(search.value).toBe("");
    expect(container.textContent).toContain("Exemplo visual A");
    expect(container.textContent).toContain("Exemplo visual B");
    expect(
      container.querySelector("#m27-filter-results")?.textContent,
    ).toContain("2 de 2");
  });

  it("does not restore a ficha selected before filtering it out", () => {
    const open = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Ver ficha demonstrativa"),
    );
    if (!open) throw new Error("Ação de ficha demonstrativa não encontrada");
    act(() => open.click());
    expect(open.getAttribute("aria-expanded")).toBe("true");

    const search =
      container.querySelector<HTMLInputElement>("#m27-asset-filter");
    if (!search) throw new Error("Campo de busca demonstrativo não encontrado");
    const setSearch = (value: string) => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      if (!setter) throw new Error("Setter do campo de busca não encontrado");
      act(() => {
        setter.call(search, value);
        search.dispatchEvent(new Event("input", { bubbles: true }));
        search.dispatchEvent(new Event("change", { bubbles: true }));
      });
    };

    setSearch("visual A");
    const selectedCardButton = [
      ...container.querySelectorAll("li button"),
    ].find((button) =>
      button.textContent?.includes("Fechar ficha demonstrativa"),
    );
    expect(selectedCardButton?.getAttribute("aria-expanded")).toBe("true");

    setSearch("visual B");
    expect(container.textContent).not.toContain("Exemplo visual A");
    expect(container.textContent).not.toContain(
      "Ficha visual de exemplo. Nenhuma alteração ou movimentação é registrada.",
    );

    setSearch("");
    const firstCardButton = [...container.querySelectorAll("li button")].find(
      (button) => button.textContent?.includes("Ver ficha demonstrativa"),
    );
    expect(firstCardButton?.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain(
      "Ficha visual de exemplo. Nenhuma alteração ou movimentação é registrada.",
    );
  });
});
