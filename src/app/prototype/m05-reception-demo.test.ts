// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { M05ReceptionDemo } from "./m05-reception-demo";

let root: Root;
let container: HTMLDivElement;

function getInput(selector: string) {
  const input = container.querySelector<HTMLInputElement>(selector);
  if (!input) throw new Error(`Input ${selector} not found`);
  return input;
}

function getButton(label: string) {
  const button = [...container.querySelectorAll("button")].find((item) =>
    item.textContent?.includes(label),
  );
  if (!button) throw new Error(`Button ${label} not found`);
  return button;
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M05ReceptionDemo)));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("recepção demonstrativa M05", () => {
  it("exige selecionar um cadastro demonstrativo antes de escolher formulário", () => {
    expect(container.textContent).toContain("Pesquise e selecione primeiro");
    expect(container.textContent).toContain("Pessoa demonstrativa A");
    expect(
      container.querySelectorAll(
        '[aria-label="Resultados demonstrativos"] button',
      ),
    ).toHaveLength(2);
  });

  it("filtra cadastros sintéticos e permite criar mais de uma solicitação no mesmo cadastro", () => {
    const search = getInput("#m05-search");
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set?.call(search, "DEMO-A");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const selectPerson = getButton("Pessoa demonstrativa A");
    act(() =>
      selectPerson.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    const formF01 = getButton("Falar com Santiago");
    act(() =>
      formF01.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    const indication =
      container.querySelector<HTMLSelectElement>("#m05-indication");
    if (!indication) throw new Error("Indication selector not found");
    act(() => {
      indication.value = "Amigo — exemplo fictício";
      indication.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const create = getButton("Gerar protocolo demonstrativo");
    act(() => create.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(container.textContent).toContain("DEMO-0001");
    expect(container.textContent).toContain("Rascunho local · não enviado");
    const formF03 = getButton("Currículos");
    act(() =>
      formF03.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    const secondCreate = getButton("Gerar protocolo demonstrativo");
    act(() =>
      secondCreate.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain("DEMO-0002");
    const requestRows = container.querySelectorAll("tbody tr");
    expect(requestRows).toHaveLength(2);
    expect(requestRows[0]?.textContent).toContain("Pessoa demonstrativa A");
    expect(requestRows[1]?.textContent).toContain("Pessoa demonstrativa A");
    expect(requestRows[1]?.textContent).toContain("Amigo — exemplo fictício");
  });

  it("limpa a pessoa selecionada quando a busca muda", () => {
    const search = getInput("#m05-search");
    act(() => {
      search.value = "DEMO-A";
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() =>
      getButton("Pessoa demonstrativa A").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );
    act(() =>
      getButton("Falar com Santiago").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );

    const updatedSearch = getInput("#m05-search");
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set?.call(updatedSearch, "DEMO-B");
      updatedSearch.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).toContain(
      "A busca mudou. Selecione novamente o cadastro demonstrativo",
    );
    expect(container.textContent).toContain(
      "Pesquise e selecione primeiro uma pessoa demonstrativa.",
    );
    expect(container.textContent).not.toContain("Campos previstos — F01");
  });

  it("filtra solicitações da lista por cadastro central selecionado", () => {
    const personA = getButton("Pessoa demonstrativa A");
    act(() =>
      personA.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    act(() =>
      getButton("Falar com Santiago").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );
    act(() =>
      getButton("Gerar protocolo demonstrativo").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );

    const personB = getButton("Pessoa demonstrativa B");
    act(() =>
      personB.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    act(() =>
      getButton("Falar com Márcia").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );
    act(() =>
      getButton("Gerar protocolo demonstrativo").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );

    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
    act(() =>
      getButton("Pessoa demonstrativa A (1)").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );
    const filteredRows = container.querySelectorAll("tbody tr");
    expect(filteredRows).toHaveLength(1);
    expect(filteredRows[0]?.textContent).toContain("DEMO-0001");
    expect(filteredRows[0]?.textContent).toContain("Pessoa demonstrativa A");

    act(() =>
      getButton("Todas as pessoas (2)").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
  });

  it("mostra avisos de campos sensíveis sem renderizar entradas para coletá-los", () => {
    const person = getButton("Pessoa demonstrativa B");
    act(() => person.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    const formF02 = getButton("Falar com Márcia");
    act(() =>
      formF02.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(container.textContent).toContain(
      "RG, CPF, Cartão SUS e CEP não são coletados",
    );
    expect(container.textContent).toContain("CEP (restrito; não coletado)");
    expect(container.querySelector("#cpf")).toBeNull();
    expect(container.querySelector("#rg")).toBeNull();
  });

  it("só permite gerar prévia F08 após selecionar categoria de equipamento", () => {
    const person = getButton("Pessoa demonstrativa A");
    act(() => person.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    const formF08 = getButton("Equipamentos hospitalares");
    act(() =>
      formF08.dispatchEvent(new MouseEvent("click", { bubbles: true })),
    );
    expect(
      container.querySelector<HTMLButtonElement>("button[type='submit']")
        ?.disabled,
    ).toBe(true);
    expect(container.querySelector("#m05-equipment")).not.toBeNull();
  });

  it("limpa indicação e serviço ao trocar o cadastro selecionado", () => {
    act(() =>
      getButton("Pessoa demonstrativa A").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );
    act(() =>
      getButton("Falar com Santiago").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );
    const indication =
      container.querySelector<HTMLSelectElement>("#m05-indication");
    if (!indication) throw new Error("Indication selector not found");
    act(() => {
      indication.value = "Amigo — exemplo fictício";
      indication.dispatchEvent(new Event("change", { bubbles: true }));
    });

    act(() =>
      getButton("Pessoa demonstrativa B").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );

    expect(container.textContent).not.toContain("Campos previstos — F01");
    expect(container.textContent).toContain(
      "escolha novamente o formulário e a indicação",
    );
  });

  it("limpa indicação ao trocar de formulário", () => {
    act(() =>
      getButton("Pessoa demonstrativa A").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );
    act(() =>
      getButton("Falar com Santiago").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );
    const indication =
      container.querySelector<HTMLSelectElement>("#m05-indication");
    if (!indication) throw new Error("Indication selector not found");
    act(() => {
      indication.value = "Amigo — exemplo fictício";
      indication.dispatchEvent(new Event("change", { bubbles: true }));
    });

    act(() =>
      getButton("Currículos").dispatchEvent(
        new MouseEvent("click", { bubbles: true }),
      ),
    );

    expect(
      container.querySelector<HTMLSelectElement>("#m05-indication")?.value,
    ).toBe("");
  });
});
