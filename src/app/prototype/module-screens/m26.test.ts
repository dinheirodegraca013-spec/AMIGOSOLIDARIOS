// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m26 } from "../../../lib/prototype/modules/m26";
import { M26PrototypeScreen } from "./m26";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M26PrototypeScreen, { module: m26 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M26 — quadro demonstrativo", () => {
  it("filtra exemplos, abre detalhes e limpa uma busca sem resultados", () => {
    const search = container.querySelector<HTMLInputElement>("#m26-search");
    if (!search) throw new Error("Campo de busca não encontrado");

    const setSearchValue = (value: string) => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      if (!setter) throw new Error("Setter do campo de busca não encontrado");
      act(() => {
        setter.call(search, value);
        search.dispatchEvent(new Event("input", { bubbles: true }));
      });
    };

    setSearchValue("Recepção");

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(container.textContent).toContain(
      "Revisar procedimento interno (exemplo)",
    );

    const viewButton = [...container.querySelectorAll("tbody button")].find(
      (button) => button.textContent?.trim() === "Ver exemplo",
    );
    if (!viewButton) throw new Error("Ação de detalhe não encontrada");
    act(() =>
      viewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhes demonstrativos");

    setSearchValue("sem correspondência");
    expect(container.querySelector("[role='status']")?.textContent).toContain(
      "Nenhum exemplo corresponde aos filtros",
    );

    const clearButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar filtros",
    );
    if (!clearButton)
      throw new Error("Ação para limpar filtros não encontrada");
    act(() =>
      clearButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.querySelectorAll("tbody tr")).toHaveLength(4);
    expect(container.querySelector("[role='status']")).toBeNull();
  });

  it("permite limpar filtros mesmo quando ainda há resultados", () => {
    const search = container.querySelector<HTMLInputElement>("#m26-search");
    if (!search) throw new Error("Campo de busca não encontrado");
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    if (!setter) throw new Error("Setter do campo de busca não encontrado");

    act(() => {
      setter.call(search, "Recepção");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);

    const clearButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar filtros",
    );
    if (!clearButton)
      throw new Error("Ação para limpar filtros não encontrada");
    act(() =>
      clearButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(search.value).toBe("");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(4);
    expect(
      [...container.querySelectorAll("button")].some(
        (button) => button.textContent?.trim() === "Limpar filtros",
      ),
    ).toBe(false);
  });

  it("fecha os detalhes ao ativar novamente o exemplo selecionado", () => {
    const viewButton =
      container.querySelector<HTMLButtonElement>("tbody button");
    if (!viewButton) throw new Error("Ação de detalhe não encontrada");
    act(() =>
      viewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(viewButton.getAttribute("aria-pressed")).toBe("true");
    expect(container.textContent).toContain("Detalhes demonstrativos");

    act(() =>
      viewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(viewButton.getAttribute("aria-pressed")).toBe("false");
    expect(container.textContent).not.toContain("Detalhes demonstrativos");
  });

  it("does not reopen a detail if its record disappears and later returns", () => {
    const viewButton =
      container.querySelector<HTMLButtonElement>("tbody button");
    if (!viewButton) throw new Error("Ação de detalhe não encontrada");
    act(() =>
      viewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhes demonstrativos");

    const selectedId = m26.records[0]?.id;
    if (!selectedId) throw new Error("Registro sintético não encontrado");
    const withoutSelected = {
      ...m26,
      records: m26.records.filter(({ id }) => id !== selectedId),
    };
    act(() =>
      root.render(
        createElement(M26PrototypeScreen, { module: withoutSelected }),
      ),
    );
    expect(container.textContent).not.toContain("Detalhes demonstrativos");

    act(() => root.render(createElement(M26PrototypeScreen, { module: m26 })));
    expect(container.textContent).not.toContain("Detalhes demonstrativos");
  });
});
