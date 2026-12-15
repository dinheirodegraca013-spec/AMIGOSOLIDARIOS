// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m31 } from "../../../lib/prototype/modules/m31";
import { M31PrototypeScreen } from "./m31";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M31PrototypeScreen, { module: m31 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("M31 — demonstração de ouvidoria", () => {
  it("exibe somente indicadores sintéticos e deixa explícito que não recebe relatos", () => {
    expect(container.textContent).toContain("total demonstrativo de 12");
    expect(container.textContent).toContain("Recebimento real desativado");
    expect(container.textContent).toContain(
      "Nenhum relato individual é recebido",
    );
    expect(container.querySelector("form, textarea, input")).toBeNull();
  });

  it("filtra a distribuição por categoria e atualiza o total demonstrativo", () => {
    const select = container.querySelector<HTMLSelectElement>(
      "#m31-category-filter",
    );
    if (!select) throw new Error("Filtro de categoria não encontrado");

    act(() => {
      select.value = "Reclamações (fictício)";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain("1 categorias visíveis");
    expect(container.textContent).toContain("total demonstrativo de 5");
    expect(container.textContent).toContain("após filtros locais");
  });

  it("mostra estado vazio e permite limpar filtros", () => {
    const category = container.querySelector<HTMLSelectElement>(
      "#m31-category-filter",
    );
    const period =
      container.querySelector<HTMLSelectElement>("#m31-period-filter");
    if (!category || !period) throw new Error("Filtros M31 não encontrados");

    act(() => {
      category.value = "Categoria inexistente";
      category.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(container.textContent).toContain(
      "Nenhuma categoria demonstrativa corresponde aos filtros.",
    );

    act(() => {
      category.value = "all";
      category.dispatchEvent(new Event("change", { bubbles: true }));
      period.value = "Período de demonstração";
      period.dispatchEvent(new Event("change", { bubbles: true }));
    });

    const clear = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Limpar filtros"),
    );
    if (!clear) throw new Error("Botão para limpar filtros não encontrado");
    act(() => clear.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(container.textContent).toContain("4 categorias visíveis");
    expect(container.textContent).toContain("total demonstrativo de 12");
  });
});
