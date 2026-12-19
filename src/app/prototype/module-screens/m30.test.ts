// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m30 } from "../../../lib/prototype/modules/m30";
import { M30PrototypeScreen } from "./m30";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M30PrototypeScreen, { module: m30 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function selectCategory(value: string) {
  const filter = container.querySelector<HTMLSelectElement>(
    "#m30-category-filter",
  );
  if (!filter) throw new Error("Filtro de categoria não encontrado");
  act(() => {
    filter.value = value;
    filter.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("protótipo M30 — filtro de categorias sintéticas", () => {
  it("filtra a amostra e limpa o filtro sem acessar dados operacionais", () => {
    expect(container.textContent).toContain("6 de 6 itens fictícios");
    expect(container.textContent).toContain("50%");
    expect(container.textContent).toContain("33%");
    expect(container.textContent).toContain("17%");
    expect(
      container
        .querySelector('progress[aria-label^="Continuidade operacional"]')
        ?.getAttribute("aria-label"),
    ).toContain("50% da amostra sintética");

    selectCategory("privacy");

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(container.querySelector("tbody")?.textContent).toContain(
      "Privacidade — exemplo",
    );
    expect(container.textContent).toContain("1 de 6 itens fictícios");
    expect(container.textContent).toContain("Registros reais consultados");

    const reset = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar filtro",
    );
    if (!reset) throw new Error("Botão para limpar filtro não encontrado");
    act(() => reset.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(container.querySelectorAll("tbody tr")).toHaveLength(3);
    expect(container.textContent).toContain("6 de 6 itens fictícios");
  });

  it("mostra e oculta os controles pendentes sem liberar o fluxo", () => {
    const toggle = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Ver controles pendentes"),
    );
    if (!toggle) throw new Error("Controle pendente não encontrado");

    expect(
      container.querySelector("#m30-gates-list")?.hasAttribute("hidden"),
    ).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    act(() => toggle.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(
      container.querySelector("#m30-gates-list")?.hasAttribute("hidden"),
    ).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector("#m30-gates-list")?.textContent).toContain(
      "classificação, severidade, responsáveis e resposta",
    );
    expect(container.textContent).toContain("Nenhuma etapa de registro");

    const hide = [...container.querySelectorAll("button")].find((button) =>
      button.textContent?.includes("Ocultar controles"),
    );
    if (!hide)
      throw new Error("Controle para ocultar pendências não encontrado");
    act(() => hide.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(
      container.querySelector("#m30-gates-list")?.hasAttribute("hidden"),
    ).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).toContain("Fluxo operacional");
  });
});
