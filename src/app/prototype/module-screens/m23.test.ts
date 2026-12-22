// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m23 } from "../../../lib/prototype/modules/m23";
import { M23PrototypeScreen } from "./m23";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M23PrototypeScreen, { module: m23 })));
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

describe("protótipo M23 — cursos demonstrativos", () => {
  it("preserva ids, rótulos e tipos dos filtros compartilhados", () => {
    expect(container.querySelector<HTMLInputElement>("#m23-search")?.type).toBe(
      "search",
    );
    expect(
      container.querySelector<HTMLSelectElement>("#m23-area"),
    ).not.toBeNull();
    expect(container.querySelector('label[for="m23-search"]')).not.toBeNull();
    expect(container.querySelector('label[for="m23-area"]')).not.toBeNull();
  });

  it("expõe abas acessíveis e navega por teclado entre elas", () => {
    const tablist = container.querySelector('[role="tablist"]');
    const catalogTab = container.querySelector<HTMLButtonElement>(
      '#m23-tab-catalog[role="tab"]',
    );
    if (!tablist || !catalogTab)
      throw new Error("Abas acessíveis não encontradas");

    expect(tablist.getAttribute("aria-label")).toBe(
      "Seções de cursos e educação",
    );
    expect(catalogTab.getAttribute("aria-selected")).toBe("true");
    expect(catalogTab.getAttribute("aria-controls")).toBe("m23-panel-catalog");
    expect(
      container.querySelector("#m23-panel-catalog")?.hasAttribute("hidden"),
    ).toBe(false);
    expect(
      container.querySelector("#m23-panel-classes")?.hasAttribute("hidden"),
    ).toBe(true);

    act(() => {
      catalogTab.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
      );
    });
    const classesTab = container.querySelector<HTMLButtonElement>(
      '#m23-tab-classes[role="tab"]',
    );
    expect(classesTab?.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(classesTab);
    expect(classesTab?.getAttribute("aria-controls")).toBe("m23-panel-classes");
    expect(
      container.querySelector("#m23-panel-classes")?.hasAttribute("hidden"),
    ).toBe(false);
    expect(
      container.querySelector("#m23-panel-catalog")?.hasAttribute("hidden"),
    ).toBe(true);

    act(() => {
      classesTab?.dispatchEvent(
        new KeyboardEvent("keydown", { key: "End", bubbles: true }),
      );
    });
    const gatesTab = container.querySelector<HTMLButtonElement>(
      '#m23-tab-gates[role="tab"]',
    );
    expect(gatesTab?.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(gatesTab);
    expect(gatesTab?.getAttribute("aria-controls")).toBe("m23-panel-gates");
    expect(
      container.querySelector("#m23-panel-gates")?.hasAttribute("hidden"),
    ).toBe(false);

    act(() => {
      gatesTab?.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
      );
    });
    expect(classesTab?.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(classesTab);

    act(() => {
      classesTab?.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Home", bubbles: true }),
      );
    });
    expect(catalogTab.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(catalogTab);
  });

  it("filtra uma proposta e permite revisar detalhes sem publicar oferta", () => {
    const search = container.querySelector<HTMLInputElement>("#m23-search");
    if (!search) throw new Error("Pesquisa do catálogo não encontrada");

    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "Preparação profissional");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).toContain("1 exemplo de catálogo visível");
    expect(container.textContent).toContain(
      "Preparação profissional — exemplo fictício",
    );
    expect(container.textContent).not.toContain(
      "Introdução digital — exemplo fictício",
    );

    clickButton("Revisar proposta");
    expect(container.textContent).toContain("Revisão da proposta:");
    expect(container.textContent).toContain("não cria ou publica um curso");
    const proposalButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Fechar detalhes",
    );
    expect(proposalButton?.getAttribute("aria-label")).toBe(
      "Fechar detalhes de Preparação profissional — exemplo fictício",
    );
  });

  it("oferece limpar a pesquisa e restaura os exemplos do catálogo", () => {
    const search = container.querySelector<HTMLInputElement>("#m23-search");
    if (!search) throw new Error("Pesquisa do catálogo não encontrada");

    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "Preparação profissional");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(container.textContent).toContain("1 exemplo de catálogo visível");

    clickButton("Limpar pesquisa");

    expect(search.value).toBe("");
    expect(container.textContent).toContain("2 exemplos de catálogo visíveis");
    expect(container.textContent).toContain(
      "Introdução digital — exemplo fictício",
    );
  });

  it("mostra os gates locais ao pré-visualizar o planejamento da turma", () => {
    clickButton("Planejamento de turmas");
    clickButton("Pré-visualizar planejamento");

    expect(container.textContent).toContain(
      "Curso aprovado e responsável definido · pendente",
    );
    expect(container.textContent).toContain(
      "A pré-visualização não registra turma",
    );
  });

  it("limpa a proposta selecionada ao alterar os filtros", () => {
    clickButton("Revisar proposta");
    expect(container.textContent).toContain("Revisão da proposta:");

    const search = container.querySelector<HTMLInputElement>("#m23-search");
    if (!search) throw new Error("Pesquisa do catálogo não encontrada");

    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "Preparação profissional");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).not.toContain("Revisão da proposta:");

    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).not.toContain("Revisão da proposta:");
  });

  it("limpa os detalhes ao sair do catálogo e não os restaura ao voltar", () => {
    clickButton("Revisar proposta");
    expect(container.textContent).toContain("Revisão da proposta:");

    clickButton("Planejamento de turmas");
    clickButton("Catálogo demonstrativo");

    expect(container.textContent).not.toContain("Revisão da proposta:");
  });

  it("anuncia corretamente o estado sem resultados", () => {
    const search = container.querySelector<HTMLInputElement>("#m23-search");
    if (!search) throw new Error("Pesquisa do catálogo não encontrada");

    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "curso inexistente");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).toContain("0 exemplos de catálogo visíveis");
    expect(container.textContent).toContain(
      "Nenhum exemplo corresponde à pesquisa",
    );
  });
});
