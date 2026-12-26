// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m09 } from "../../../lib/prototype/modules/m09";
import { M09PrototypeScreen } from "./m09";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M09PrototypeScreen, { module: m09 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("protótipo M09 — registro local de atendimento", () => {
  it("fecha os detalhes quando a busca oculta o exemplo selecionado", () => {
    const viewButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.includes("Ver exemplo"),
    );
    if (!viewButton) throw new Error("Ação de detalhes não encontrada");

    act(() =>
      viewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhes do exemplo fictício");

    const search =
      container.querySelector<HTMLInputElement>("#m09-demo-search");
    if (!search) throw new Error("Busca demonstrativa não encontrada");
    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "sem-correspondencia");
      search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    });

    expect(container.textContent).toContain(
      "Nenhum exemplo corresponde à pesquisa e ao filtro.",
    );
    expect(container.textContent).not.toContain("Detalhes do exemplo fictício");

    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "");
      search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    });

    expect(container.textContent).toContain("2 exemplo(s) visível(is)");
    expect(container.textContent).not.toContain("Detalhes do exemplo fictício");
    expect(
      container
        .querySelector<HTMLButtonElement>("tbody button")
        ?.getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("limpa a busca e restaura somente os exemplos fictícios", () => {
    const search =
      container.querySelector<HTMLInputElement>("#m09-demo-search");
    if (!search) throw new Error("Busca demonstrativa não encontrada");
    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "sem-correspondencia");
      search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    });
    expect(container.textContent).toContain("0 exemplo(s) visível(is)");

    const clearButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "Limpar busca",
    );
    if (!clearButton) throw new Error("Ação para limpar busca não encontrada");
    act(() =>
      clearButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(search.value).toBe("");
    expect(container.textContent).toContain("2 exemplo(s) visível(is)");
    expect(container.textContent).toContain("somente nesta tela");
  });

  it("filtra a fila pela situação e fecha detalhes que saem do resultado", () => {
    const viewButton = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.includes("Ver exemplo"),
    );
    if (!viewButton) throw new Error("Ação de detalhes não encontrada");
    act(() =>
      viewButton.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("Detalhes do exemplo fictício");

    const filter = container.querySelector<HTMLSelectElement>(
      "#m09-demo-status-filter",
    );
    if (!filter) throw new Error("Filtro de situação não encontrado");
    act(() => {
      filter.value = "Aguardando retorno (candidato)";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).toContain("1 exemplo(s) visível(is)");
    expect(container.textContent).toContain(
      "Atendimento administrativo — exemplo",
    );
    expect(container.textContent).not.toContain("Detalhes do exemplo fictício");
  });

  it("rejeita um atendimento incompleto e associa a mensagem aos campos obrigatórios", () => {
    const form = container.querySelector<HTMLFormElement>("form");
    if (!form) throw new Error("Formulário demonstrativo incompleto");

    act(() => {
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });

    expect(container.textContent).toContain("Preencha os campos obrigatórios:");
    expect(container.textContent).toContain("2 exemplo(s) visível(is)");
    for (const id of ["m09-service", "m09-status", "m09-outcome"]) {
      const field = container.querySelector<HTMLSelectElement>(`#${id}`);
      expect(field?.getAttribute("aria-required")).toBe("true");
      expect(field?.getAttribute("aria-invalid")).toBe("true");
      expect(field?.getAttribute("aria-describedby")).toBe(`${id}-error`);
      expect(container.querySelector(`#${id}-error`)).not.toBeNull();
    }
    expect(document.activeElement?.id).toBe("m09-service");
    expect(container.querySelector('[role="alert"]')?.id).toBe(
      "m09-required-fields-error",
    );
    expect(container.querySelector("table caption")?.textContent).toContain(
      "Exemplos sintéticos",
    );
    expect(container.querySelectorAll('table th[scope="col"]')).toHaveLength(
      m09.columns.length + 1,
    );
  });

  it("adiciona atendimento fictício à fila e informa que não houve gravação real", () => {
    const form = container.querySelector<HTMLFormElement>("form");
    if (!form) {
      throw new Error("Formulário demonstrativo incompleto");
    }

    act(() => {
      const values = {
        "m09-service": "Serviço social — exemplo",
        "m09-status": "Em atendimento (candidato)",
        "m09-outcome": "Orientação administrativa (candidato)",
      };
      for (const [id, value] of Object.entries(values)) {
        const select = container.querySelector<HTMLSelectElement>(`#${id}`);
        if (!select) throw new Error(`Campo ausente: ${id}`);
        select.value = value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const returnSelect = container.querySelector<HTMLSelectElement>(
        "#m09-requiresReturn",
      );
      if (returnSelect) {
        returnSelect.value = "Sim";
        returnSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const beneficiary =
        container.querySelector<HTMLInputElement>("#m09-beneficiaryId");
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      if (!beneficiary || !setValue) {
        throw new Error("Referência sintética do beneficiário ausente");
      }
      setValue.call(beneficiary, "M03-DEMO-001");
      beneficiary.dispatchEvent(new InputEvent("input", { bubbles: true }));
      form.dispatchEvent(new Event("submit", { bubbles: true }));
    });

    expect(container.textContent).toContain("3 exemplo(s) visível(is)");
    expect(container.textContent).toContain("Agora — demonstração local");
    expect(container.textContent).toContain(
      "Nenhuma pessoa real, API ou registro institucional foi alterado",
    );
    expect(container.textContent).toContain(
      "Beneficiário (referência central)",
    );
    expect(container.textContent).toContain("Próxima ação administrativa");
    expect(container.textContent).toContain("M03-DEMO-001");
  });

  it("não usa campos fora da allowlist administrativa para filtrar a fila", () => {
    act(() => root.unmount());
    const contaminatedModule = {
      ...m09,
      records: [
        {
          ...m09.records[0],
          values: {
            ...m09.records[0].values,
            clinicalNote: "Fixture sintética: campo reservado de teste",
          },
        },
      ],
    };
    root = createRoot(container);
    act(() =>
      root.render(
        createElement(M09PrototypeScreen, { module: contaminatedModule }),
      ),
    );

    const search =
      container.querySelector<HTMLInputElement>("#m09-demo-search");
    if (!search) throw new Error("Busca demonstrativa não encontrada");
    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "campo reservado de teste");
      search.dispatchEvent(new InputEvent("input", { bubbles: true }));
    });

    expect(container.textContent).toContain(
      "Nenhum exemplo corresponde à pesquisa e ao filtro.",
    );
    expect(container.textContent).not.toContain("Fixture sintética");
  });
});
