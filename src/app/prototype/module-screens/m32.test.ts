// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { m32 } from "../../../lib/prototype/modules/m32";
import { M32PrototypeScreen } from "./m32";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn());
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(M32PrototypeScreen, { module: m32 })));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function selectValue(id: string, value: string) {
  const select = container.querySelector<HTMLSelectElement>(`#${id}`);
  if (!select) throw new Error(`Seletor não encontrado: ${id}`);
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function clickButton(label: string) {
  const button = [...container.querySelectorAll("button")].find(
    (item) => item.textContent?.trim() === label,
  );
  if (!button) throw new Error(`Botão não encontrado: ${label}`);
  act(() => button.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

describe("protótipo M32 — prévia local de comunicação", () => {
  it("exige as três escolhas antes de montar a prévia", () => {
    clickButton("Gerar prévia local");

    expect(container.textContent).toContain(
      "Selecione uma finalidade, canal e modelo",
    );
    expect(container.querySelector("#m32-preview-title")).toBeNull();
  });

  it("renderiza uma mensagem neutra e mantém envio desativado", () => {
    selectValue("m32-purpose", "Lembrete");
    selectValue("m32-channel", "Notificação interna");
    selectValue(
      "m32-template",
      "Lembrete demonstrativo — sem pessoa, data ou endereço real",
    );
    clickButton("Gerar prévia local");

    expect(container.querySelector("#m32-preview-title")?.textContent).toBe(
      "Lembrete",
    );
    expect(container.textContent).toContain(
      "Nenhum atendimento, data ou pessoa foi incluído",
    );
    expect(container.textContent).toContain("Não foi enviado, enfileirado ou");

    const sendButton = [...container.querySelectorAll("button")].find(
      (item) => item.textContent?.trim() === "Enviar — indisponível",
    );
    expect(sendButton?.hasAttribute("disabled")).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("oculta a prévia ao mudar as escolhas depois de gerá-la", () => {
    selectValue("m32-purpose", "Lembrete");
    selectValue("m32-channel", "Notificação interna");
    selectValue(
      "m32-template",
      "Lembrete demonstrativo — sem pessoa, data ou endereço real",
    );
    clickButton("Gerar prévia local");
    expect(container.querySelector("#m32-preview-title")).not.toBeNull();

    selectValue("m32-channel", "E-mail");

    expect(container.querySelector("#m32-preview-title")).toBeNull();
    expect(container.textContent).not.toContain(
      "Prévia criada somente nesta tela",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("limpa as três escolhas e a prévia local", () => {
    selectValue("m32-purpose", "Lembrete");
    selectValue("m32-channel", "Notificação interna");
    selectValue(
      "m32-template",
      "Lembrete demonstrativo — sem pessoa, data ou endereço real",
    );
    clickButton("Gerar prévia local");

    clickButton("Limpar seleção");

    expect(
      container.querySelector<HTMLSelectElement>("#m32-purpose")?.value,
    ).toBe("");
    expect(
      container.querySelector<HTMLSelectElement>("#m32-channel")?.value,
    ).toBe("");
    expect(
      container.querySelector<HTMLSelectElement>("#m32-template")?.value,
    ).toBe("");
    expect(container.querySelector("#m32-preview-title")).toBeNull();
    expect(container.textContent).toContain("Seleção e prévia local limpas.");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("mantém uma seção selecionada quando o catálogo de telas é atualizado", () => {
    clickButton("Modelos demonstrativos");
    expect(container.textContent).toContain("Prévia fictícia — não enviada");

    const firstScreen = m32.screens[0];
    if (!firstScreen) throw new Error("Seção principal não encontrada");
    const updatedModule = {
      ...m32,
      screens: [firstScreen],
    };
    act(() =>
      root.render(createElement(M32PrototypeScreen, { module: updatedModule })),
    );

    const remainingButton = container.querySelector<HTMLButtonElement>(
      'nav button[aria-pressed="true"]',
    );
    expect(remainingButton?.textContent).toBe(updatedModule.screens[0]);
    expect(container.textContent).toContain("Montar prévia fictícia");
    expect(container.textContent).not.toContain(
      "Prévia fictícia — não enviada",
    );
  });
});
