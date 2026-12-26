// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m08 } from "../../../lib/prototype/modules/m08";
import { M08PrototypeScreen } from "./m08";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M08PrototypeScreen, { module: m08 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function clickAccessibleButton(label: string) {
  const button = container.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`,
  );
  if (!button) throw new Error(`Botão não encontrado: ${label}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

describe("protótipo M08 — filtro e detalhe", () => {
  it("move o foco para o modal e o devolve ao acionador ao fechar", () => {
    const trigger = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Abrir detalhes de ENC-DEMO-001"]',
    );
    if (!trigger) throw new Error("Acionador de detalhes não encontrado");
    act(() => trigger.focus());
    clickAccessibleButton("Abrir detalhes de ENC-DEMO-001");

    const close = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Fechar detalhes"]',
    );
    expect(document.activeElement).toBe(close);

    act(() => close?.click());
    expect(document.activeElement).toBe(trigger);
  });

  it("fecha o detalhe sintético com Escape sem alterar o exemplo", () => {
    clickAccessibleButton("Abrir detalhes de ENC-DEMO-001");
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });

    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(container.textContent).toContain("ENC-DEMO-001");
    expect(container.textContent).toContain(
      "Não há envio, API ou persistência.",
    );
  });

  it("mantém o foco dentro do diálogo com Tab e Shift+Tab", () => {
    clickAccessibleButton("Abrir detalhes de ENC-DEMO-001");
    const close = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Fechar detalhes"]',
    );
    if (!close) throw new Error("Botão de fechar detalhes não encontrado");

    const forward = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: "Tab",
    });
    act(() => close.dispatchEvent(forward));
    expect(forward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(close);

    const backward = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: "Tab",
      shiftKey: true,
    });
    act(() => close.dispatchEvent(backward));
    expect(backward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(close);
  });

  it("fecha detalhes quando o registro selecionado deixa de corresponder ao filtro", () => {
    clickAccessibleButton("Abrir detalhes de ENC-DEMO-002");
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    const destination =
      container.querySelector<HTMLSelectElement>("#m08-destination");
    if (!destination) throw new Error("Filtro de destino não encontrado");
    act(() => {
      destination.value = "internal";
      destination.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(container.textContent).toContain(
      "O detalhe foi fechado porque o registro não corresponde mais aos filtros atuais.",
    );
  });

  it("fecha detalhes quando a pesquisa oculta o encaminhamento selecionado", () => {
    clickAccessibleButton("Abrir detalhes de ENC-DEMO-001");
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    const search = container.querySelector<HTMLInputElement>("#m08-search");
    if (!search) throw new Error("Campo de pesquisa não encontrado");
    const valueSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    if (!valueSetter) throw new Error("Setter de pesquisa não encontrado");
    act(() => {
      valueSetter.call(search, "ENC-DEMO-002");
      search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    });

    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(container.textContent).toContain(
      "O detalhe foi fechado porque o registro não corresponde mais aos filtros atuais.",
    );
    expect(container.textContent).toContain("ENC-DEMO-002");
  });

  it("mostra a versão atual do registro quando os dados são atualizados", () => {
    clickAccessibleButton("Abrir detalhes de ENC-DEMO-001");
    expect(container.textContent).toContain("Setor fictício A");

    const updatedModule = {
      ...m08,
      records: m08.records.map((record) =>
        record.id === "M08-demo-internal"
          ? {
              ...record,
              values: {
                ...record.values,
                internalDestination: "Setor fictício atualizado",
              },
            }
          : record,
      ),
    };
    act(() =>
      root.render(createElement(M08PrototypeScreen, { module: updatedModule })),
    );

    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain("Setor fictício atualizado");
    expect(dialog?.textContent).not.toContain("Setor fictício A");
  });

  it("limpa os filtros e restaura a lista de exemplos", () => {
    const search = container.querySelector<HTMLInputElement>("#m08-search");
    if (!search) throw new Error("Campo de pesquisa não encontrado");
    const valueSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    if (!valueSetter) throw new Error("Setter de pesquisa não encontrado");
    act(() => {
      valueSetter.call(search, "sem resultado");
      search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    });
    expect(container.textContent).toContain(
      "Nenhum exemplo corresponde aos filtros.",
    );

    const reset = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "Limpar filtros",
    );
    if (!reset) throw new Error("Botão Limpar filtros não encontrado");
    act(() => reset.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(search.value).toBe("");
    expect(container.textContent).toContain("ENC-DEMO-001");
    expect(container.textContent).toContain("ENC-DEMO-002");
  });

  it("pré-visualiza apenas registro sintético existente e permite limpar", () => {
    const select =
      container.querySelector<HTMLSelectElement>("#m08-draft-record");
    if (!select) throw new Error("Seletor de exemplo não encontrado");
    act(() => {
      select.value = "M08-demo-internal";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const form = select.closest("form");
    if (!form) throw new Error("Formulário de prévia não encontrado");
    act(() =>
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      ),
    );
    expect(container.textContent).toContain("Prévia local sintética");
    expect(container.textContent).toContain("ENC-DEMO-001");
    expect(container.textContent).toContain("não persistido");
    const clear = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "Limpar rascunho",
    );
    if (!clear) throw new Error("Botão Limpar rascunho não encontrado");
    act(() => clear.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(container.textContent).not.toContain("Prévia local sintética");
  });
});
