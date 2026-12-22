// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m01 } from "../../../lib/prototype/modules/m01";
import { M01PrototypeScreen } from "./m01";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M01PrototypeScreen, { module: m01 })));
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

function setSearch(value: string) {
  const input = container.querySelector<HTMLInputElement>("#m01-search");
  if (!input) throw new Error("Campo de filtro não encontrado");
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function openDetailsFor(rowLabel: string) {
  const row = [...container.querySelectorAll("tbody tr")].find((candidate) =>
    candidate.textContent?.includes(rowLabel),
  );
  const button = row?.querySelector("button");
  if (!button) throw new Error(`Registro não encontrado: ${rowLabel}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

describe("protótipo M01 — ciclo de vínculo da unidade", () => {
  it("não deixa aria-controls apontar para um detalhe que não existe", () => {
    const row = [...container.querySelectorAll("tbody tr")].find((candidate) =>
      candidate.textContent?.includes("Unidade fictícia A"),
    );
    const button = row?.querySelector("button");
    if (!button) throw new Error("Botão de detalhes não encontrado");

    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.hasAttribute("aria-controls")).toBe(false);

    act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));

    const controlledId = button.getAttribute("aria-controls");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(controlledId).toBe("m01-detail-unit-a");
    expect(document.getElementById(controlledId ?? "")).not.toBeNull();
  });

  it("não mantém detalhes ou ações de uma unidade escondida pelo filtro", () => {
    openDetailsFor("Unidade fictícia A");
    expect(container.textContent).toContain("Simular inativação");

    setSearch("não existe");

    expect(container.textContent).toContain(
      "Nenhum exemplo corresponde ao filtro.",
    );
    expect(container.textContent).not.toContain("Simular inativação");
    expect(container.textContent).not.toContain("Código opcional: DEMO-A");
  });

  it("encerra vínculo ao inativar e exige vínculo novo ao reativar", () => {
    openDetailsFor("Unidade fictícia A");
    clickButton("Simular inativação");
    expect(container.textContent).toContain("Inativa — simulação local");
    expect(container.textContent).toContain("vínculo ativo foi encerrado");

    clickButton("Contas e vínculos");
    expect(container.textContent).toContain("Encerrado — simulação local");
    expect(container.textContent).not.toContain(
      "Simulação local: a unidade foi inativada",
    );

    clickButton("Instituição e unidades");
    openDetailsFor("Unidade fictícia A");
    clickButton("Simular reativação");
    expect(container.textContent).toContain("Ativa — simulação local");
    expect(container.textContent).toContain(
      "vínculo anterior continua encerrado",
    );

    clickButton("Contas e vínculos");
    expect(container.textContent).toContain("Encerrado — simulação local");

    clickButton("Instituição e unidades");
    openDetailsFor("Unidade fictícia A");
    clickButton("Simular novo vínculo");
    clickButton("Contas e vínculos");
    expect(container.textContent).toContain("Novo vínculo — simulação local");
    expect(container.textContent).toContain("nenhum registro institucional");
  });

  it("validates synthetic unit code and duplicate before local draft creation", () => {
    const openFormButton = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Nova unidade demonstrativa",
    );
    expect(openFormButton?.hasAttribute("aria-controls")).toBe(false);
    clickButton("Nova unidade demonstrativa");
    expect(openFormButton?.getAttribute("aria-controls")).toBe("m01-unit-form");
    expect(document.getElementById("m01-unit-form")).not.toBeNull();
    const setInput = (input: HTMLInputElement, value: string) => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const name = container.querySelector<HTMLInputElement>("#m01-unit-name");
    const code = container.querySelector<HTMLInputElement>("#m01-unit-code");
    const form = container.querySelector<HTMLFormElement>("#m01-unit-form");
    if (!name || !code || !form) throw new Error("Unit form missing");
    expect(
      container.querySelector('label[for="m01-unit-name"]')?.textContent,
    ).toContain("Nome da unidade");
    expect(name.className).toContain("focus-visible:ring-2");
    expect(code.className).toContain("focus-visible:ring-2");
    expect(name.required).toBe(true);
    expect(code.pattern).toBe("DEMO-[A-Z0-9-]{2,12}");
    act(() => {
      setInput(name, "Unidade sintética");
      setInput(code, "código inválido");
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "formato DEMO-NORTE-01",
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(3);

    act(() => {
      setInput(code, "DEMO-NORTE-01");
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });
    expect(container.textContent).toContain("Unidade sintética");
    expect(container.textContent).toContain("não cadastrado");

    clickButton("Nova unidade demonstrativa");
    const duplicateName =
      container.querySelector<HTMLInputElement>("#m01-unit-name");
    const duplicateCode =
      container.querySelector<HTMLInputElement>("#m01-unit-code");
    const duplicateForm =
      container.querySelector<HTMLFormElement>("#m01-unit-form");
    if (!duplicateName || !duplicateCode || !duplicateForm)
      throw new Error("Unit form missing");
    act(() => {
      setInput(duplicateName, "Outra unidade");
      setInput(duplicateCode, "DEMO-NORTE-01");
      duplicateForm.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      "já existe",
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(4);
  });
});
