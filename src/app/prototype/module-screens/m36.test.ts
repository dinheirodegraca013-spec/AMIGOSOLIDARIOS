// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m36 } from "../../../lib/prototype/modules/m36";
import { M36PrototypeScreen } from "./m36";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M36PrototypeScreen, { module: m36 })));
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

function fillInput(id: string, value: string) {
  const input = container.querySelector<HTMLInputElement>(`#${id}`);
  if (!input) throw new Error(`Campo não encontrado: ${id}`);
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

describe("protótipo M36 — seleção de solicitação fictícia", () => {
  it("abre o detalhe da solicitação selecionada sem expor dados pessoais", () => {
    clickButton("Solicitações demonstrativas");
    clickButton("DEMO-002");

    expect(container.textContent).toContain("DEMO-002 · exemplo fictício");
    expect(container.textContent).toContain("Serviços gerais");
    expect(container.textContent).toContain("nenhum currículo, identidade");
    expect(
      container.querySelector('tbody button[aria-pressed="true"]')?.textContent,
    ).toBe("DEMO-002");
  });

  it("não mostra detalhe quando o filtro exclui o exemplo selecionado", () => {
    clickButton("Solicitações demonstrativas");
    clickButton("DEMO-002");
    const search = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    if (!search) throw new Error("Campo de filtro não encontrado");

    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(search, "Administração");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).not.toContain("DEMO-002 · exemplo fictício");
    expect(container.textContent).toContain("DEMO-001");

    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(search, "");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.textContent).not.toContain("DEMO-002 · exemplo fictício");
  });

  it("limpa a busca e restaura exemplos sem manter seleção", () => {
    clickButton("Solicitações demonstrativas");
    const search = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    if (!search) throw new Error("Campo de filtro não encontrado");
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(search, "Administração");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    clickButton("Limpar busca");
    expect(search.value).toBe("");
    expect(container.textContent).toContain("DEMO-001");
    expect(container.textContent).toContain("DEMO-002");
    expect(container.textContent).not.toContain("DEMO-001 · exemplo fictício");
  });

  it("exporta somente as solicitações sintéticas visíveis para CSV local", async () => {
    vi.useFakeTimers();
    const createObjectUrl = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:sigs-m36-demo");
    const revokeObjectUrl = vi.spyOn(URL, "revokeObjectURL");
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    clickButton("Solicitações demonstrativas");
    const search = container.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    if (!search) throw new Error("Campo de filtro não encontrado");

    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(search, "DEMO-002");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    clickButton("Exportar exemplos CSV");

    expect(createObjectUrl).toHaveBeenCalledOnce();
    const blob = createObjectUrl.mock.calls[0]?.[0];
    expect(blob).toBeInstanceOf(Blob);
    if (!(blob instanceof Blob)) throw new Error("CSV blob não foi criado");
    expect(blob.type).toBe("text/csv;charset=utf-8");
    await expect(blob.text()).resolves.toContain("DEMO-002");
    await expect(blob.text()).resolves.not.toContain("DEMO-001");
    const clickedAnchor = click.mock.contexts[0] as
      | HTMLAnchorElement
      | undefined;
    expect(clickedAnchor?.download).toBe("sigs-m36-exemplos-sinteticos.csv");
    expect(revokeObjectUrl).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1_000));
    expect(revokeObjectUrl).toHaveBeenCalledWith("blob:sigs-m36-demo");
    expect(container.textContent).toContain(
      "1 exemplo sintético exportado neste dispositivo",
    );

    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(search, "");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    clickButton("Exportar exemplos CSV");
    expect(container.textContent).toContain(
      "3 exemplos sintéticos exportados neste dispositivo",
    );

    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(search, "sem resultado");
      search.dispatchEvent(new Event("input", { bubbles: true }));
    });
    clickButton("Exportar exemplos CSV");
    expect(container.textContent).toContain(
      "0 exemplos sintéticos exportados neste dispositivo",
    );
  });

  it("monta uma prévia curricular fictícia local e limpa os seis campos", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    clickButton("Rascunho curricular (proposta)");

    const examples = [
      ["education", "Ensino médio fictício"],
      ["training", "Formação demonstrativa em logística"],
      ["interest", "Área fictícia de atendimento"],
      ["experience", "Experiência sintética de dois anos"],
      ["availability", "Disponibilidade fictícia à tarde"],
      ["courses", "Curso demonstrativo de informática"],
    ] as const;

    for (const [field, value] of examples) {
      fillInput(`m36-draft-${field}`, value);
      expect(container.textContent).toContain(value);
    }
    expect(container.textContent).toContain(
      "Prévia local — proposta não aprovada",
    );
    expect(container.textContent).toContain("apenas na memória desta tela");

    clickButton("Limpar rascunho fictício");
    for (const [field] of examples) {
      expect(
        container.querySelector<HTMLInputElement>(`#m36-draft-${field}`)?.value,
      ).toBe("");
    }
    expect(container.textContent).toContain("Não preenchido");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
