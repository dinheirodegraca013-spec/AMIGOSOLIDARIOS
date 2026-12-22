// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m06 } from "../../../lib/prototype/modules/m06";
import { M06PrototypeScreen } from "./m06";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M06PrototypeScreen, { module: m06 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function select(id: string, value: string) {
  const control = container.querySelector<HTMLSelectElement>(`#${id}`);
  if (!control) throw new Error(`Controle não encontrado: ${id}`);
  act(() => {
    control.value = value;
    control.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function getFirstCardButton(label: string) {
  const button = container.querySelector("article button");
  if (!button || button.textContent?.trim() !== label) {
    throw new Error(`Ação não encontrada: ${label}`);
  }
  return button;
}

describe("protótipo M06 — fila local", () => {
  it("avança a etapa da fila, atualiza contagens e reinicia os exemplos", () => {
    expect(container.textContent).toContain("M06-DEMO-001");
    expect(container.querySelector("fieldset")?.textContent).toContain(
      "Aguardando",
    );

    act(() =>
      getFirstCardButton("Simular próxima etapa").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );

    expect(container.textContent).toContain("Chamado (simulação local)");
    expect(container.textContent).toContain("etapa atualizada somente");
    expect(container.textContent).toContain("Nenhuma chamada foi enviada");

    select("m06-unit-filter", "Unidade exemplo B");
    expect(container.querySelectorAll("article")).toHaveLength(1);

    act(() =>
      [...container.querySelectorAll("button")]
        .find(
          (button) => button.textContent?.trim() === "Reiniciar demonstração",
        )
        ?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.querySelector("article span")?.textContent).toBe(
      "Aguardando",
    );
    expect(container.textContent).toContain(
      "fila voltou aos exemplos iniciais",
    );
    expect(container.querySelectorAll("article")).toHaveLength(3);
    expect(
      container.querySelector<HTMLSelectElement>("#m06-unit-filter")?.value,
    ).toBe("Todas");
    expect(container.querySelector("article span")?.textContent).not.toContain(
      "Chamado",
    );
  });

  it("combina filtro de unidade e busca sem expor outros exemplos", () => {
    select("m06-unit-filter", "Unidade exemplo B");
    expect(container.querySelectorAll("article")).toHaveLength(1);
    expect(container.textContent).toContain("M06-DEMO-003");

    const search = container.querySelector<HTMLInputElement>("#m06-search");
    if (!search) throw new Error("Campo de busca não encontrado");
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "M06-DEMO-001");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.querySelectorAll("article")).toHaveLength(0);
    expect(container.textContent).toContain("Nenhum registro demonstrativo");
  });

  it("mostra a quantidade filtrada e permite limpar os filtros", () => {
    select("m06-unit-filter", "Unidade exemplo B");
    expect(container.textContent).toContain("Exibindo 1 de 3 registros");

    const clearButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar filtros",
    );
    expect(clearButton).toBeDefined();
    act(() =>
      clearButton?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.querySelectorAll("article")).toHaveLength(3);
    expect(container.textContent).toContain("Exibindo 3 de 3 registros");
    expect(
      container.querySelector<HTMLSelectElement>("#m06-unit-filter")?.value,
    ).toBe("Todas");
    expect(container.textContent).not.toContain("Limpar filtros");
  });

  it("filtra a fila por profissional sintético e limpa o filtro", () => {
    select("m06-professional-filter", "STAFF-DEMO-002");
    expect(container.querySelectorAll("article")).toHaveLength(1);
    expect(container.textContent).toContain("M06-DEMO-002");
    expect(container.textContent).toContain("STAFF-DEMO-002");
    expect(container.textContent).toContain("Exibindo 1 de 3 registros");

    const clearButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Limpar filtros",
    );
    expect(clearButton).toBeDefined();
    act(() =>
      clearButton?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );

    expect(container.querySelectorAll("article")).toHaveLength(3);
    expect(
      container.querySelector<HTMLSelectElement>("#m06-professional-filter")
        ?.value,
    ).toBe("Todos");
  });

  it("filtra por setor demonstrativo e combina filtros", () => {
    select("m06-department-filter", "Setor exemplo B");
    expect(container.querySelectorAll("article")).toHaveLength(1);
    expect(container.textContent).toContain("M06-DEMO-003");

    select("m06-professional-filter", "STAFF-DEMO-002");
    expect(container.querySelectorAll("article")).toHaveLength(0);
    expect(container.textContent).toContain(
      "Nenhum registro demonstrativo corresponde aos filtros.",
    );

    act(() =>
      [...container.querySelectorAll("button")]
        .find((button) => button.textContent?.trim() === "Limpar filtros")
        ?.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.querySelectorAll("article")).toHaveLength(3);
    expect(
      container.querySelector<HTMLSelectElement>("#m06-department-filter")
        ?.value,
    ).toBe("Todos");
  });
});
