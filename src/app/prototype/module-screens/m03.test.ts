// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m03 } from "../../../lib/prototype/modules/m03";
import { M03PrototypeScreen } from "./m03";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M03PrototypeScreen, { module: m03 })));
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

describe("protótipo M03 — identidade central reutilizada", () => {
  it("anuncia a contagem de resultados quando a busca muda", () => {
    const resultCount = container.querySelector("#m03-result-count");
    const search =
      container.querySelector<HTMLInputElement>("#m03-demo-search");
    if (!resultCount || !search)
      throw new Error("Busca ou contagem não encontrada");

    expect(resultCount.textContent).toContain("3 resultado(s)");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "FICTÍCIO-001");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(resultCount.textContent).toContain("1 resultado(s)");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(resultCount.textContent).toContain("3 resultado(s)");
  });

  it("vincula outro serviço à ficha selecionada sem criar novo cadastro", () => {
    const status = container.querySelector<HTMLElement>("#m03-action-status");
    expect(status).toBeTruthy();
    expect(status?.textContent).toBe("");

    clickButton("Selecionar cadastro");
    expect(container.querySelector("tbody tr")?.className).toContain(
      "bg-emerald-50/70",
    );
    expect(container.textContent).toContain("Cadastro selecionado");
    const serviceSelect = container.querySelector<HTMLSelectElement>(
      "#m03-request-service",
    );
    if (!serviceSelect) throw new Error("Seletor de serviço não encontrado");

    act(() => {
      serviceSelect.value = "Fisioterapia";
      serviceSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });
    clickButton("Vincular serviço demonstrativo");

    expect(container.querySelectorAll("tbody tr")).toHaveLength(3);
    expect(container.textContent).toContain("FICTÍCIO-001");
    expect(container.textContent).toContain(
      "Psicologia · Currículo · Fisioterapia",
    );
    expect(container.textContent).toContain("sem duplicar o cadastro central");
    expect(container.querySelector("#m03-action-status")).toBe(status);
    expect(status?.textContent).toContain("foi vinculado à ficha");
  });

  it("não duplica um serviço já associado à mesma ficha", () => {
    clickButton("Selecionar cadastro");
    const serviceSelect = container.querySelector<HTMLSelectElement>(
      "#m03-request-service",
    );
    if (!serviceSelect) throw new Error("Seletor de serviço não encontrado");

    act(() => {
      serviceSelect.value = "Psicologia";
      serviceSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });
    clickButton("Vincular serviço demonstrativo");

    expect(container.textContent).toContain("já está vinculado");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(3);
  });

  it("valida e cria uma ficha fictícia somente no estado local", () => {
    const openFormButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Novo rascunho fictício",
    );
    expect(openFormButton?.hasAttribute("aria-controls")).toBe(false);
    clickButton("Novo rascunho fictício");
    expect(openFormButton?.getAttribute("aria-controls")).toBe(
      "m03-create-form",
    );
    expect(document.getElementById("m03-create-form")).not.toBeNull();
    const input =
      container.querySelector<HTMLInputElement>("#m03-new-reference");
    const form = container.querySelector<HTMLFormElement>("#m03-create-form");
    if (!input || !form)
      throw new Error("Formulário de rascunho não encontrado");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, "FICTÍCIO-001");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "já existe",
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(3);

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, "FICTÍCIO-004");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });
    expect(container.querySelectorAll("tbody tr")).toHaveLength(4);
    expect(container.textContent).toContain("FICTÍCIO-004");
    expect(container.textContent).toContain("nada foi enviado ou salvo");
  });
});
