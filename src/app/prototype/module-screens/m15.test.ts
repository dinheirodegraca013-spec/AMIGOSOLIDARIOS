// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m15 } from "../../../lib/prototype/modules/m15";
import { M15PrototypeScreen } from "./m15";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M15PrototypeScreen, { module: m15 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M15 — fila domiciliar local", () => {
  it("atualiza o resumo ao selecionar outra solicitação fictícia", () => {
    const secondRequest = [...container.querySelectorAll("ul button")].find(
      (button) => button.textContent?.includes("HC-DEMO-02"),
    );
    if (!secondRequest) throw new Error("Segunda solicitação fictícia ausente");

    act(() =>
      secondRequest.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).toContain(
      "HC-DEMO-02 · Psicologia domiciliar",
    );
    expect(container.textContent).toContain("Região fictícia B");
    expect(m15.records[1]?.values.request).toBe(
      "HC-DEMO-02 · Psicologia domiciliar",
    );
  });

  it("mantém a designação bloqueada e informa os gates", () => {
    const reviewButton = [...container.querySelectorAll("button")].find(
      (button) =>
        button.textContent?.trim() === "Simular revisão de designação",
    );
    if (!reviewButton) throw new Error("Ação demonstrativa não encontrada");

    act(() =>
      reviewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).toContain("Designação bloqueada");
    expect(container.textContent).toContain("vínculo profissional ativo");
    expect(m15.records).toHaveLength(2);
  });

  it("sincroniza a seleção quando um filtro oculta a solicitação atual", () => {
    const secondRequest = [...container.querySelectorAll("ul button")].find(
      (button) => button.textContent?.includes("HC-DEMO-02"),
    );
    if (!secondRequest) throw new Error("Segunda solicitação fictícia ausente");

    act(() =>
      secondRequest.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    const pendingFilter = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Agenda/designação",
    );
    if (!pendingFilter) throw new Error("Filtro de pendentes ausente");

    act(() =>
      pendingFilter.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    const visibleRequest = container.querySelector("ul button");
    expect(visibleRequest?.textContent).toContain("HC-DEMO-01");
    expect(visibleRequest?.getAttribute("aria-pressed")).toBe("true");
    expect(container.textContent).toContain(
      "HC-DEMO-01 · Fisioterapia domiciliar",
    );

    const allFilter = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Todas",
    );
    if (!allFilter) throw new Error("Filtro de todas ausente");

    act(() =>
      allFilter.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain(
      "HC-DEMO-01 · Fisioterapia domiciliar",
    );
  });

  it("permite limpar a busca e os filtros pelo estado vazio", () => {
    const search = container.querySelector<HTMLInputElement>("#m15-search");
    if (!search) throw new Error("Busca da fila não encontrada");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "sem correspondência");
      search.dispatchEvent(new Event("input", { bubbles: true }));
      search.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain("Nenhum exemplo corresponde");

    const clearButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar busca e filtros",
    );
    if (!clearButton)
      throw new Error("Ação para limpar filtros não encontrada");

    act(() =>
      clearButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(search.value).toBe("");
    expect(container.textContent).toContain(
      "HC-DEMO-01 · Fisioterapia domiciliar",
    );
    expect(container.textContent).toContain(
      "HC-DEMO-02 · Psicologia domiciliar",
    );
  });

  it("reconciles the active step when the supplied flow gets shorter", () => {
    const otherScreen = [...container.querySelectorAll("nav button")].find(
      (button) => button.textContent?.trim() !== m15.screens[0],
    );
    if (!otherScreen) throw new Error("Outra tela demonstrativa ausente");
    act(() =>
      otherScreen.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    const advance = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Avançar etapa demonstrativa",
    );
    if (!advance) throw new Error("Ação para avançar não encontrada");
    act(() =>
      advance.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    act(() =>
      advance.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(
      container.querySelector("[aria-current='step']")?.textContent,
    ).toContain("ETAPA 3");

    const shorterModule = { ...m15, flow: ["Etapa mantida"] };
    act(() =>
      root.render(createElement(M15PrototypeScreen, { module: shorterModule })),
    );

    expect([
      ...container.querySelectorAll("[aria-current='step']"),
    ]).toHaveLength(1);
    expect(
      container.querySelector("[aria-current='step']")?.textContent,
    ).toContain("Etapa mantida");
    expect(advance.disabled).toBe(true);
  });
});
