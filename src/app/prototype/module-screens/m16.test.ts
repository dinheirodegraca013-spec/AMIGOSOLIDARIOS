// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m16 } from "../../../lib/prototype/modules/m16";
import { M16PrototypeScreen } from "./m16";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M16PrototypeScreen, { module: m16 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M16 — seleção consistente ao filtrar", () => {
  it("expõe nomes acessíveis e alterna os detalhes do exemplo", () => {
    const firstRow = [...container.querySelectorAll("tbody tr")].find((row) =>
      row.textContent?.includes("Equipe demonstrativa A"),
    );
    const openButton = firstRow?.querySelector("button");
    expect(openButton?.getAttribute("aria-label")).toBe(
      "Ver detalhes de Equipe demonstrativa A",
    );
    expect(openButton?.getAttribute("aria-expanded")).toBe("false");
    expect(openButton?.hasAttribute("aria-controls")).toBe(false);

    act(() =>
      openButton?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhes do exemplo selecionado");
    expect(openButton?.getAttribute("aria-expanded")).toBe("true");
    expect(openButton?.getAttribute("aria-label")).toBe(
      "Fechar Equipe demonstrativa A",
    );
    expect(openButton?.getAttribute("aria-controls")).toBe(
      "m16-selected-example-details",
    );
  });

  it("limpa os detalhes quando o filtro oculta o exemplo selecionado", () => {
    const firstRow = [...container.querySelectorAll("tbody tr")].find((row) =>
      row.textContent?.includes("Equipe demonstrativa A"),
    );
    const openButton = firstRow?.querySelector("button");
    if (!openButton)
      throw new Error("Botão do primeiro exemplo não encontrado");

    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhes do exemplo selecionado");

    const search = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    if (!search) throw new Error("Filtro de exemplos não encontrado");
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "Equipe demonstrativa B");
      search.dispatchEvent(new Event("input", { bubbles: true }));
      search.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(container.querySelector("tbody")?.textContent).toContain(
      "Equipe demonstrativa B",
    );
    expect(container.textContent).not.toContain(
      "Detalhes do exemplo selecionado",
    );
  });

  it("limpa a busca e restaura a lista completa", () => {
    const search = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    if (!search) throw new Error("Filtro de exemplos não encontrado");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "Equipe demonstrativa A");
      search.dispatchEvent(new Event("input", { bubbles: true }));
      search.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const firstRow = [...container.querySelectorAll("tbody tr")].find((row) =>
      row.textContent?.includes("Equipe demonstrativa A"),
    );
    const openButton = firstRow?.querySelector("button");
    if (!openButton) throw new Error("Botão do exemplo A não encontrado");
    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhes do exemplo selecionado");

    const clearButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar busca",
    );
    if (!clearButton)
      throw new Error("Botão para limpar a busca não encontrado");
    act(() =>
      clearButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(search.value).toBe("");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(
      m16.records.length,
    );
    expect(container.textContent).not.toContain(
      "Detalhes do exemplo selecionado",
    );
  });

  it("fecha e reabre os detalhes ao ativar novamente o mesmo registro", () => {
    const firstRow = [...container.querySelectorAll("tbody tr")].find((row) =>
      row.textContent?.includes("Equipe demonstrativa A"),
    );
    const toggle = firstRow?.querySelector<HTMLButtonElement>("button");
    if (!toggle) throw new Error("Botão do primeiro exemplo não encontrado");

    act(() => toggle.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(
      container.querySelector("#m16-selected-example-details"),
    ).not.toBeNull();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    act(() => toggle.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(container.querySelector("#m16-selected-example-details")).toBeNull();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    act(() => toggle.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(
      container.querySelector("#m16-selected-example-details"),
    ).not.toBeNull();
  });

  it("fecha os detalhes ao trocar para outra seção do módulo", () => {
    const firstRow = [...container.querySelectorAll("tbody tr")].find((row) =>
      row.textContent?.includes("Equipe demonstrativa A"),
    );
    const openButton = firstRow?.querySelector("button");
    if (!openButton)
      throw new Error("Botão do primeiro exemplo não encontrado");

    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhes do exemplo selecionado");

    const occurrencesTab = [...container.querySelectorAll("nav button")].find(
      (button) => button.textContent === "Ocorrências",
    );
    if (!occurrencesTab) throw new Error("Aba de ocorrências não encontrada");
    act(() =>
      occurrencesTab.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.textContent).not.toContain(
      "Detalhes do exemplo selecionado",
    );
    expect(container.textContent).toContain(
      "Ocorrências — fluxo ainda não homologado",
    );
  });

  it("não reabre detalhes após o registro sumir e voltar nos dados", () => {
    const firstRow = [...container.querySelectorAll("tbody tr")].find((row) =>
      row.textContent?.includes("Equipe demonstrativa A"),
    );
    const openButton = firstRow?.querySelector("button");
    if (!openButton)
      throw new Error("Botão do primeiro exemplo não encontrado");

    act(() =>
      openButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhes do exemplo selecionado");

    const withoutSelectedRecord = {
      ...m16,
      records: m16.records.filter((record) => record.id !== "M16-demo-1"),
    };
    act(() =>
      root.render(
        createElement(M16PrototypeScreen, { module: withoutSelectedRecord }),
      ),
    );
    expect(container.textContent).not.toContain(
      "Detalhes do exemplo selecionado",
    );

    act(() => root.render(createElement(M16PrototypeScreen, { module: m16 })));
    expect(container.textContent).not.toContain(
      "Detalhes do exemplo selecionado",
    );
  });

  it("pré-visualiza rascunho local com campos sintéticos candidatos", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const submit = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Pré-visualizar rascunho",
    );
    if (!submit) throw new Error("Ação de prévia não encontrada");

    const form = submit.closest("form");
    if (!form) throw new Error("Formulário de rascunho não encontrado");
    act(() => form.dispatchEvent(new Event("submit", { bubbles: true })));

    expect(container.textContent).toContain(
      "Prévia local criada. Nenhuma equipe foi cadastrada.",
    );
    expect(container.textContent).toContain("Equipe fictícia A");
    expect(container.textContent).toContain("Integrante fictício A");
    expect(container.textContent).toContain("Papel candidato A");
    expect(container.textContent).toContain("Turno candidato A");
    expect(container.textContent).toContain("Habilitação candidata A");
    expect(container.textContent).toContain("Unidade fictícia A");
    expect(container.textContent).toContain("Disponibilidade candidata A");
    expect(container.textContent).toContain("Designação candidata A");
    expect(container.textContent).toContain(
      "Nada será validado, designado ou salvo.",
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
