// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m22 } from "../../../lib/prototype/modules/m22";
import { M22PrototypeScreen } from "./m22";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M22PrototypeScreen, { module: m22 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function clickButton(label: string) {
  const button = [...container.querySelectorAll("button")].find((candidate) =>
    candidate.textContent?.trim().startsWith(label),
  );
  if (!button) throw new Error(`Botão não encontrado: ${label}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
  return button;
}

describe("protótipo M22 — jornada local de doações", () => {
  it("mantém o filtro com seu id e rótulo acessível", () => {
    clickButton("Propostas");
    const filter =
      container.querySelector<HTMLInputElement>("#m22-demo-filter");
    expect(filter?.getAttribute("type")).toBe("search");
    expect(
      container.querySelector('label[for="m22-demo-filter"]'),
    ).not.toBeNull();
  });

  it("avança, encerra e reinicia a jornada demonstrativa sem registrar dados", () => {
    expect(container.textContent).toContain(
      "Etapa demonstrativa 1 de 6. Nada foi registrado.",
    );

    for (let index = 1; index < m22.flow.length; index += 1) {
      clickButton("Avançar demonstração");
    }

    expect(container.textContent).toContain(
      `Etapa demonstrativa ${m22.flow.length} de ${m22.flow.length}. Nada foi registrado.`,
    );
    const advance = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Avançar demonstração",
    );
    expect(advance?.hasAttribute("disabled")).toBe(true);

    clickButton("Reiniciar");
    expect(container.textContent).toContain(
      "Etapa demonstrativa 1 de 6. Nada foi registrado.",
    );
  });

  it("mantém recebimento e financeiro desativados ao navegar pelas seções", () => {
    clickButton("Recebimento e estoque");
    expect(container.textContent).toContain("Nenhum item foi recebido");
    clickButton("Financeiro");
    expect(container.textContent).toContain("Financeiro desativado");
    expect(container.textContent).toContain(
      "nenhum dado foi consultado ou salvo",
    );
  });

  it("permite limpar a busca local e restaurar os exemplos", () => {
    clickButton("Propostas");
    const search =
      container.querySelector<HTMLInputElement>("#m22-demo-filter");
    expect(search).not.toBeNull();

    act(() => {
      if (search) {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        )?.set?.call(search, "sem correspondência");
        search.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });

    expect(container.textContent).toContain(
      "Nenhum exemplo corresponde ao filtro.",
    );
    clickButton("Limpar filtro");

    expect(search?.value).toBe("");
    expect(container.textContent).toContain("Organização demonstrativa A");
  });

  it("does not reopen stale detail after the selected record is removed and restored", () => {
    clickButton("Propostas");
    const detailButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Ver detalhe",
    );
    const selected = m22.records[0];
    if (!detailButton || !selected)
      throw new Error("Exemplo de proposta não encontrado");
    expect(detailButton.getAttribute("aria-label")).toBe(
      `Ver detalhes de ${selected.values.reference}`,
    );

    act(() =>
      detailButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    const detail = () => container.querySelector('aside[aria-live="polite"]');
    expect(detail()).not.toBeNull();

    const withoutSelected = {
      ...m22,
      records: m22.records.filter(({ id }) => id !== selected.id),
    };
    act(() =>
      root.render(
        createElement(M22PrototypeScreen, { module: withoutSelected }),
      ),
    );
    expect(detail()).toBeNull();

    act(() => root.render(createElement(M22PrototypeScreen, { module: m22 })));
    expect(detail()).toBeNull();
  });
});
