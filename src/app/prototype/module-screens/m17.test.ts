// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m17 } from "../../../lib/prototype/modules/m17";
import { M17PrototypeScreen } from "./m17";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M17PrototypeScreen, { module: m17 })));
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
  if (!button) throw new Error(`Button not found: ${label}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

function setStatusFilter(value: string) {
  const select =
    container.querySelector<HTMLSelectElement>("#m17-status-filter");
  if (!select) throw new Error("Status filter not found");
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function setSearch(value: string) {
  const input = container.querySelector<HTMLInputElement>(
    "input[type='search']",
  );
  if (!input) throw new Error("Search input not found");
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

function submitDraft(reference: string) {
  clickButton("Deslocamentos");
  const input = container.querySelector<HTMLInputElement>(
    "#m17-draft-reference",
  );
  if (!input) throw new Error("Draft reference input not found");
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, reference);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  clickButton("Pré-visualizar rascunho");
}

function selectDraftValue(label: string, value: string) {
  const select = [
    ...container.querySelectorAll<HTMLSelectElement>("select"),
  ].find((candidate) => candidate.parentElement?.textContent?.includes(label));
  if (!select) throw new Error(`Draft select not found: ${label}`);
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("M17 local demonstration", () => {
  it("opens and closes synthetic trip details without creating an operation", () => {
    clickButton("Deslocamentos");
    clickButton("Ver detalhes");

    const detail = container.querySelector("#m17-record-detail");
    expect(detail?.textContent).toContain("ATIVIDADE-DEMO-01");
    expect(detail?.textContent).toContain("Origem fictícia");
    expect(detail?.textContent).toContain("sem registro de viagem");

    clickButton("Fechar");
    expect(container.querySelector("#m17-record-detail")).toBeNull();
    expect(container.textContent).toContain("Novo deslocamento (desativado)");
  });

  it("does not reopen details when search hides and then restores an example", () => {
    clickButton("Deslocamentos");
    clickButton("Ver detalhes");
    expect(container.querySelector("#m17-record-detail")).not.toBeNull();

    setStatusFilter("sem-horarios");
    expect(container.querySelector("#m17-record-detail")).toBeNull();

    setStatusFilter("todos");
    expect(container.querySelector("#m17-record-detail")).toBeNull();
  });

  it("filters missing synthetic readings from the times and odometer fields", () => {
    clickButton("Deslocamentos");

    setStatusFilter("sem-horarios");
    expect(container.textContent).toContain("ATIVIDADE-DEMO-02");
    expect(container.textContent).not.toContain("ATIVIDADE-DEMO-01");

    setStatusFilter("com-exemplo");
    expect(container.textContent).toContain("ATIVIDADE-DEMO-01");
    expect(container.textContent).not.toContain("ATIVIDADE-DEMO-02");
  });

  it("clears search and status filters from the empty state", () => {
    clickButton("Deslocamentos");
    setSearch("sem-correspondencia");
    expect(container.textContent).toContain(
      "Nenhum exemplo corresponde aos filtros.",
    );

    clickButton("Limpar filtros");

    expect(container.textContent).toContain("ATIVIDADE-DEMO-01");
    expect(container.textContent).toContain("Filtros da demonstração limpos.");
  });

  it("rejects a reference that is not synthetic", () => {
    submitDraft("ATIVIDADE-REAL-123");

    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "Use uma referência sintética",
    );
    expect(container.querySelector('[role="status"]')).toBeNull();
  });

  it("previews selected synthetic values locally without calling fetch", () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    submitDraft("ATIVIDADE-DEMO-03");
    selectDraftValue("Motorista", "MOTORISTA-DEMO-02");
    selectDraftValue("Veículo", "VEICULO-DEMO-02");
    selectDraftValue("Origem fictícia", "Unidade fictícia B");
    selectDraftValue("Destino fictício", "Local demonstrativo B");
    selectDraftValue("Finalidade candidata", "Finalidade não homologada B");
    clickButton("Pré-visualizar rascunho");

    const preview = container.querySelector('[role="status"]');
    expect(preview?.textContent).toContain("ATIVIDADE-DEMO-03");
    expect(preview?.textContent).toContain("MOTORISTA-DEMO-02");
    expect(preview?.textContent).toContain("VEICULO-DEMO-02");
    expect(preview?.textContent).toContain("Unidade fictícia B");
    expect(preview?.textContent).toContain("Local demonstrativo B");
    expect(preview?.textContent).toContain("Finalidade não homologada B");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
