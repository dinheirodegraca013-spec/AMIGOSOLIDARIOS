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
  const select = container.querySelector<HTMLSelectElement>("select");
  if (!select) throw new Error("Status filter not found");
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
});
