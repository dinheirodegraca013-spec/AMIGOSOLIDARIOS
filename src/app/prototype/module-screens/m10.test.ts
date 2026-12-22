// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m10 } from "../../../lib/prototype/modules/m10";
import { M10PrototypeScreen } from "./m10";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M10PrototypeScreen, { module: m10 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function openFirstRecord() {
  const button = container.querySelector<HTMLButtonElement>("tbody button");
  if (!button) throw new Error("Registro de exemplo não encontrado");
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

describe("protótipo M10 — seleção de acompanhamentos", () => {
  it("fecha detalhes selecionados quando a pesquisa muda", () => {
    openFirstRecord();
    expect(container.textContent).toContain(
      "Detalhes do exemplo SOL-EXEMPLO-01",
    );

    const input = container.querySelector<HTMLInputElement>("#m10-search");
    if (!input) throw new Error("Campo de pesquisa não encontrado");
    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(input, "SOL-EXEMPLO-02");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).not.toContain(
      "Detalhes do exemplo SOL-EXEMPLO-01",
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
  });

  it("não restaura seleção antiga quando o registro sai e volta aos dados", () => {
    openFirstRecord();
    expect(container.textContent).toContain(
      "Detalhes do exemplo SOL-EXEMPLO-01",
    );

    act(() =>
      root.render(
        createElement(M10PrototypeScreen, {
          module: { ...m10, records: m10.records.slice(1) },
        }),
      ),
    );
    expect(container.textContent).not.toContain(
      "Detalhes do exemplo SOL-EXEMPLO-01",
    );

    act(() => root.render(createElement(M10PrototypeScreen, { module: m10 })));
    expect(container.textContent).not.toContain(
      "Detalhes do exemplo SOL-EXEMPLO-01",
    );
  });

  it("fecha detalhes selecionados ao filtrar por situação", () => {
    openFirstRecord();
    const filter =
      container.querySelector<HTMLSelectElement>("#m10-status-filter");
    if (!filter) throw new Error("Filtro de situação não encontrado");

    act(() => {
      filter.value = m10.records[1]?.values.followUpStatus ?? "";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.textContent).not.toContain(
      "Detalhes do exemplo SOL-EXEMPLO-01",
    );
  });

  it("fecha detalhes quando a atualização tira o registro da busca atual", () => {
    const selected = m10.records[0];
    if (!selected) throw new Error("Registro sintético não encontrado");
    const search = container.querySelector<HTMLInputElement>("#m10-search");
    if (!search) throw new Error("Campo de pesquisa não encontrado");
    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(search, "SOL-EXEMPLO-01");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    openFirstRecord();
    expect(container.textContent).toContain(
      "Detalhes do exemplo SOL-EXEMPLO-01",
    );

    act(() =>
      root.render(
        createElement(M10PrototypeScreen, {
          module: {
            ...m10,
            records: [
              {
                ...selected,
                values: {
                  ...selected.values,
                  requestReference: "SOL-EXEMPLO-03",
                },
              },
              ...m10.records.slice(1),
            ],
          },
        }),
      ),
    );
    expect(container.querySelector("#m10-record-detail")).toBeNull();
  });

  it("limpa a pesquisa e a situação em um único controle", () => {
    const input = container.querySelector<HTMLInputElement>("#m10-search");
    const filter =
      container.querySelector<HTMLSelectElement>("#m10-status-filter");
    if (!input || !filter)
      throw new Error("Controles de filtro não encontrados");

    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(input, "SOL-EXEMPLO-02");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      filter.value = m10.records[1]?.values.followUpStatus ?? "";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    const clearButton =
      container.querySelector<HTMLButtonElement>("#m10-clear-filters");
    if (!clearButton) throw new Error("Ação de limpar filtros não encontrada");
    act(() => clearButton.click());

    expect(input.value).toBe("");
    expect(filter.value).toBe("all");
    expect(container.textContent).toContain("2 de 2 exemplos visíveis");
  });

  it("redefine um filtro de situação que desaparece após atualização dos dados", () => {
    const records = m10.records.map((record, index) =>
      index === 1
        ? {
            ...record,
            values: {
              ...record.values,
              followUpStatus: "Situação candidata temporária",
            },
          }
        : record,
    );
    act(() =>
      root.render(
        createElement(M10PrototypeScreen, {
          module: { ...m10, records },
        }),
      ),
    );

    const filter =
      container.querySelector<HTMLSelectElement>("#m10-status-filter");
    if (!filter) throw new Error("Filtro de situação não encontrado");
    act(() => {
      filter.value = "Situação candidata temporária";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);

    act(() =>
      root.render(
        createElement(M10PrototypeScreen, {
          module: { ...m10, records: records.slice(0, 1) },
        }),
      ),
    );

    expect(filter.value).toBe("all");
    expect(container.textContent).toContain("1 de 1 exemplos visíveis");
  });

  it("registra interação demonstrativa no histórico local sem mudar estado", () => {
    openFirstRecord();
    const before = container.textContent;
    const button = [...container.querySelectorAll("button")].find((item) =>
      item.textContent?.includes("Registrar interação demonstrativa"),
    );
    if (!button) throw new Error("Ação demonstrativa não encontrada");

    act(() => button.click());

    expect(container.textContent).toContain(
      "Interação demonstrativa registrada nesta sessão.",
    );
    expect(container.textContent).toContain("não muda situação ou prazo");
    expect(container.textContent).toContain(
      "Aguardando definição institucional",
    );
    expect(container.textContent).toContain("Não definido");
    expect(container.textContent).not.toBe(before);
  });
});
