// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m02 } from "../../../lib/prototype/modules/m02";
import { M02PrototypeScreen } from "./m02";

let container: HTMLDivElement;
let root: Root;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M02PrototypeScreen, { module: m02 })));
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

describe("protótipo M02 — parâmetros pendentes de homologação", () => {
  it("usa os campos compartilhados preservando ids, rótulos e validações", () => {
    const search = container.querySelector<HTMLInputElement>("#m02-search");
    const review =
      container.querySelector<HTMLSelectElement>("#m02-review-filter");
    if (!search || !review) throw new Error("Filtros não encontrados");

    expect(
      container.querySelector('label[for="m02-search"]')?.textContent,
    ).toContain("Pesquisar nesta lista");
    expect(search.type).toBe("search");
    expect(search.className).toContain("focus-visible:ring-2");
    expect(review.className).toContain("focus-visible:ring-2");

    clickButton("Criar rascunho demonstrativo");
    const resource =
      container.querySelector<HTMLSelectElement>("#m02-resource");
    const label = container.querySelector<HTMLInputElement>("#m02-label");
    if (!resource || !label)
      throw new Error("Campos do rascunho não encontrados");
    expect(
      container.querySelector('label[for="m02-resource"]')?.textContent,
    ).toContain("Função do catálogo");
    expect(resource.required).toBe(true);
    expect(label.required).toBe(true);
    expect(label.maxLength).toBe(80);
    expect(label.getAttribute("aria-describedby")).toBe("m02-label-hint");
    expect(label.className).toContain("focus-visible:ring-2");
  });

  it("explica a decisão pendente para o parâmetro selecionado", () => {
    clickButton("Parâmetros");
    const select = container.querySelector<HTMLSelectElement>(
      "#m02-parameter-select",
    );
    if (!select) throw new Error("Seletor de parâmetro não encontrado");

    act(() => {
      select.value = "Dias úteis, feriados e fechamentos";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain(
      "Feriados e fechamentos aplicáveis",
    );
    expect(container.textContent).toContain("Nenhum valor está definido");
  });

  it("mantém a aplicação do parâmetro bloqueada até homologação", () => {
    clickButton("Parâmetros");
    const applyButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Aplicação bloqueada",
    );
    expect(applyButton?.hasAttribute("disabled")).toBe(true);
  });

  it("limpa busca e situação sem alterar a aba de serviços e setores", () => {
    clickButton("Serviços e setores");
    const search = container.querySelector<HTMLInputElement>("#m02-search");
    const review =
      container.querySelector<HTMLSelectElement>("#m02-review-filter");
    if (!search || !review) throw new Error("Filtros não encontrados");
    act(() => {
      search.value = "texto inexistente";
      search.dispatchEvent(new Event("input", { bubbles: true }));
      review.value = "Pendente";
      review.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(container.textContent).toContain(
      "Nenhum exemplo corresponde aos filtros.",
    );
    clickButton("Limpar filtros");
    expect(search.value).toBe("");
    expect(review.value).toBe("Todos");
    expect(
      container.querySelector('[role="tab"][aria-selected="true"]')
        ?.textContent,
    ).toBe("Serviços e setores");
    expect(container.textContent).not.toContain(
      "Nenhum exemplo corresponde aos filtros.",
    );
  });

  it("move foco e seleção entre abas pelas setas, inclusive com retorno circular", () => {
    const tabButtons = [
      ...container.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ];
    expect(tabButtons).toHaveLength(4);
    expect(tabButtons[0].getAttribute("aria-selected")).toBe("true");
    expect(tabButtons[0].tabIndex).toBe(0);
    expect(tabButtons[1].tabIndex).toBe(-1);

    act(() => {
      tabButtons[0].focus();
      tabButtons[0].dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
      );
    });

    expect(document.activeElement).toBe(tabButtons[1]);
    expect(tabButtons[1].getAttribute("aria-selected")).toBe("true");
    expect(tabButtons[1].tabIndex).toBe(0);
    expect(tabButtons[0].getAttribute("aria-selected")).toBe("false");

    act(() => {
      tabButtons[1].dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
      );
    });

    expect(document.activeElement).toBe(tabButtons[0]);
    expect(tabButtons[0].getAttribute("aria-selected")).toBe("true");

    act(() => {
      tabButtons[0].dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
      );
    });

    expect(document.activeElement).toBe(tabButtons[3]);
    expect(tabButtons[3].getAttribute("aria-selected")).toBe("true");
  });

  it("adiciona um rascunho sintético somente à demonstração local", () => {
    clickButton("Criar rascunho demonstrativo");
    const resource = container.querySelector("#m02-resource");
    const label = container.querySelector("#m02-label");
    const form = container.querySelector("form");
    if (
      !(resource instanceof HTMLSelectElement) ||
      !(label instanceof HTMLInputElement) ||
      !(form instanceof HTMLFormElement)
    ) {
      throw new Error("Campos do rascunho demonstrativo não encontrados");
    }

    act(() => {
      resource.value = "Categorias";
      resource.dispatchEvent(new Event("change", { bubbles: true }));
      label.value = "CATEGORIA-DEMO-01";
      form.requestSubmit();
    });

    expect(container.textContent).toContain("CATEGORIA-DEMO-01");
    expect(container.textContent).toContain(
      "Rascunho demonstrativo adicionado apenas nesta tela",
    );
    expect(container.textContent).toContain("Nada foi enviado ou salvo.");
  });

  it("permite editar somente rascunhos locais, com valores preenchidos", () => {
    expect(
      [...container.querySelectorAll("button")].some(
        (button) => button.textContent?.trim() === "Editar rascunho local",
      ),
    ).toBe(false);

    clickButton("Criar rascunho demonstrativo");
    const resource =
      container.querySelector<HTMLSelectElement>("#m02-resource");
    const label = container.querySelector<HTMLInputElement>("#m02-label");
    const scope = container.querySelector<HTMLInputElement>("#m02-scope");
    const form = container.querySelector<HTMLFormElement>("form");
    if (!resource || !label || !scope || !form)
      throw new Error("Campos do rascunho demonstrativo não encontrados");

    act(() => {
      resource.value = "Categorias";
      resource.dispatchEvent(new Event("change", { bubbles: true }));
      label.value = "CATEGORIA-DEMO-01";
      scope.value = "UNIDADE-SINTETICA-A";
      form.requestSubmit();
    });

    clickButton("Editar rascunho local");
    const editResource =
      container.querySelector<HTMLSelectElement>("#m02-resource");
    const editLabel = container.querySelector<HTMLInputElement>("#m02-label");
    const editScope = container.querySelector<HTMLInputElement>("#m02-scope");
    const editForm = container.querySelector<HTMLFormElement>("form");
    if (!editResource || !editLabel || !editScope || !editForm)
      throw new Error("Formulário de edição local não encontrado");

    expect(editResource.value).toBe("Categorias");
    expect(editLabel.value).toBe("CATEGORIA-DEMO-01");
    expect(editScope.value).toBe("UNIDADE-SINTETICA-A");

    act(() => {
      editLabel.value = "   ";
      editLabel.dispatchEvent(new Event("input", { bubbles: true }));
      editForm.requestSubmit();
    });
    expect(editLabel.validationMessage).toBe(
      "Informe um nome com pelo menos um caractere além de espaços.",
    );
    expect(container.textContent).toContain("CATEGORIA-DEMO-01");

    act(() => {
      editLabel.value = "CATEGORIA-DEMO-02";
      editLabel.dispatchEvent(new Event("input", { bubbles: true }));
      editForm.requestSubmit();
    });

    expect(container.textContent).toContain("CATEGORIA-DEMO-02");
    expect(container.textContent).not.toContain("CATEGORIA-DEMO-01");
    expect(container.textContent).toContain(
      "Rascunho demonstrativo editado apenas nesta tela",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("explica e foca nome composto somente por espaços, limpando o erro ao editar", () => {
    clickButton("Criar rascunho demonstrativo");
    const resource =
      container.querySelector<HTMLSelectElement>("#m02-resource");
    const label = container.querySelector<HTMLInputElement>("#m02-label");
    const form = container.querySelector<HTMLFormElement>("form");
    if (!resource || !label || !form)
      throw new Error("Campos do rascunho demonstrativo não encontrados");

    act(() => {
      resource.value = "Categorias";
      resource.dispatchEvent(new Event("change", { bubbles: true }));
      label.value = "   ";
      form.requestSubmit();
    });

    expect(label.validationMessage).toBe(
      "Informe um nome com pelo menos um caractere além de espaços.",
    );
    expect(document.activeElement).toBe(label);
    expect(container.textContent).not.toContain(
      "Rascunho demonstrativo adicionado",
    );

    act(() => {
      label.value = "Categoria sintética";
      label.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(label.validationMessage).toBe("");
  });

  it("fecha o formulário demonstrativo ao pressionar Escape", () => {
    clickButton("Criar rascunho demonstrativo");
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();

    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });

    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it("mantém o foco dentro da janela e o devolve ao acionador ao fechar", () => {
    const trigger = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Criar rascunho demonstrativo",
    );
    if (!trigger) throw new Error("Acionador do formulário não encontrado");

    clickButton("Criar rascunho demonstrativo");
    const dialog = container.querySelector('[role="dialog"]');
    const first = dialog?.querySelector<HTMLButtonElement>("button");
    const last = [...(dialog?.querySelectorAll("button") ?? [])].find(
      (button) => button.textContent?.trim() === "Adicionar exemplo",
    );
    if (!first || !last)
      throw new Error("Controles do diálogo não encontrados");

    expect(document.activeElement).toBe(first);
    act(() => {
      last.focus();
      last.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Tab", bubbles: true }),
      );
    });
    expect(document.activeElement).toBe(first);

    act(() => {
      first.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Tab",
          shiftKey: true,
          bubbles: true,
        }),
      );
    });
    expect(document.activeElement).toBe(last);

    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
