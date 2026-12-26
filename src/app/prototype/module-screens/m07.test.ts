// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m07 } from "../../../lib/prototype/modules/m07";
import { M07PrototypeScreen } from "./m07";

let root: Root;
let container: HTMLDivElement;

function getStatusFilter() {
  const filter =
    container.querySelector<HTMLSelectElement>("#m07-status-filter");
  if (!filter) throw new Error("Status filter not found");
  return filter;
}

function getSearchInput() {
  const input = container.querySelector<HTMLInputElement>(
    'input[aria-label="Buscar solicitação por protocolo ou nome fictício"]',
  );
  if (!input) throw new Error("Synthetic request search input not found");
  return input;
}

function getProtocolButton(protocol: string) {
  const button = [...container.querySelectorAll("tbody button")].find(
    (item) => item.textContent === protocol,
  );
  if (!button) throw new Error(`Protocol ${protocol} not found`);
  return button;
}

function getAdvanceButton() {
  const button = [...container.querySelectorAll("button")].find((item) =>
    item.textContent?.includes("Avançar estado candidato"),
  );
  if (!button) throw new Error("Candidate-state simulation button not found");
  return button;
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn());
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M07PrototypeScreen, { module: m07 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("workspace demonstrativo M07", () => {
  it("filtra por estado e abre o detalhe correspondente em memória", () => {
    const filter = getStatusFilter();
    const targetStatus = m07.records[1]?.values.status;
    if (!targetStatus) throw new Error("Expected synthetic status not found");

    act(() => {
      filter.value = targetStatus;
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(getProtocolButton("DEMO-M07-0002")).toBeTruthy();
    expect(
      container.querySelector("#m07-detail-title")?.parentElement?.textContent,
    ).toContain("DEMO-M07-0002");
  });

  it("busca por protocolo fictício e atualiza a seleção visível", () => {
    const search = getSearchInput();
    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "demo-m07-0002");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(getProtocolButton("DEMO-M07-0002")).toBeTruthy();
    expect(container.querySelector("tbody")?.textContent).not.toContain(
      "DEMO-M07-0001",
    );
    expect(
      container.querySelector("#m07-detail-title")?.parentElement?.textContent,
    ).toContain("DEMO-M07-0002");
  });

  it("avança estados candidatos apenas em memória, sem ciclo ou chamada de API", () => {
    const originalStatus = m07.records[0]?.values.status;

    for (let step = 0; step < 5; step += 1) {
      const advance = getAdvanceButton();
      expect(advance.hasAttribute("disabled")).toBe(false);
      act(() =>
        advance.dispatchEvent(new MouseEvent("click", { bubbles: true })),
      );
    }

    const completedStatus = "Concluída (estado candidato)";
    expect(container.textContent).toContain(completedStatus);
    expect(container.textContent).toContain(
      "Nenhuma solicitação real foi atualizada",
    );
    expect(getAdvanceButton().hasAttribute("disabled")).toBe(true);
    expect(m07.records[0]?.values.status).toBe(originalStatus);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("limpa busca, estado e seleção com o controle de limpar filtros", () => {
    const filter = getStatusFilter();
    const search = getSearchInput();

    act(() => {
      filter.value = m07.records[1]?.values.status ?? "";
      filter.dispatchEvent(new Event("change", { bubbles: true }));
      const setValue = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setValue?.call(search, "demo-m07-0002");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    const clear = [...container.querySelectorAll("button")].find(
      (button) =>
        button.getAttribute("aria-label") ===
        "Limpar filtros das solicitações fictícias",
    );
    if (!clear) throw new Error("Clear filters button not found");

    act(() => clear.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    expect(getStatusFilter().value).toBe("all");
    expect(getSearchInput().value).toBe("");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(
      m07.records.length,
    );
    expect(container.textContent).toContain(
      "Filtros limpos nos exemplos desta sessão.",
    );
  });

  it("limpa o detalhe quando a simulação tira o item do filtro atual", () => {
    const currentStatus = m07.records[0]?.values.status;
    if (!currentStatus) throw new Error("Expected synthetic status not found");

    const filter = getStatusFilter();
    act(() => {
      filter.value = currentStatus;
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);

    act(() =>
      getAdvanceButton().dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );

    expect(container.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(container.querySelector("tbody")?.textContent).toContain(
      "Não há exemplos neste estado.",
    );
    expect(
      container.querySelector("#m07-detail-title")?.parentElement?.textContent,
    ).toContain("Selecione um protocolo demonstrativo");
    expect(
      container.querySelector('[aria-live="polite"]')?.textContent,
    ).toContain("somente nesta sessão");
  });
});
