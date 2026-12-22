// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Select, TextArea, TextInput } from "./fields";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

it("preserves native props and adds shared focus and disabled styles", () => {
  act(() =>
    root.render(
      createElement(
        "div",
        null,
        createElement(TextInput, {
          "aria-label": "Nome",
          name: "fullName",
          required: true,
          disabled: true,
        }),
        createElement(TextArea, { "aria-label": "Nota", rows: 4 }),
        createElement(Select, { "aria-label": "Unidade", name: "unitId" }),
      ),
    ),
  );

  const input = container.querySelector("input");
  const textarea = container.querySelector("textarea");
  const select = container.querySelector("select");
  expect(input?.type).toBe("text");
  expect(input?.name).toBe("fullName");
  expect(input?.required).toBe(true);
  expect(input?.disabled).toBe(true);
  expect(input?.getAttribute("aria-label")).toBe("Nome");
  expect(input?.className).toContain("focus-visible:ring-2");
  expect(input?.className).toContain("disabled:cursor-not-allowed");
  expect(textarea?.getAttribute("rows")).toBe("4");
  expect(textarea?.getAttribute("aria-label")).toBe("Nota");
  expect(select?.name).toBe("unitId");
  expect(select?.getAttribute("aria-label")).toBe("Unidade");
});

it("supports small sizing and appends caller classes", () => {
  act(() =>
    root.render(
      createElement(TextInput, {
        fieldSize: "small",
        size: 24,
        className: "mt-2 max-w-sm",
        type: "search",
        placeholder: "Buscar",
      }),
    ),
  );

  const input = container.querySelector("input");
  expect(input?.type).toBe("search");
  expect(input?.size).toBe(24);
  expect(input?.placeholder).toBe("Buscar");
  expect(input?.className).toContain("min-h-10");
  expect(input?.className).toContain("mt-2 max-w-sm");
  expect(input?.className).not.toContain("py-2");
});

it("exposes a consistent accessible invalid state across text and select fields", () => {
  act(() =>
    root.render(
      createElement(
        "div",
        null,
        createElement(TextInput, {
          "aria-invalid": true,
          "aria-describedby": "name-error",
        }),
        createElement(TextArea, { "aria-invalid": "grammar" }),
        createElement(Select, { "aria-invalid": "false" }),
      ),
    ),
  );

  const input = container.querySelector("input");
  const textarea = container.querySelector("textarea");
  const select = container.querySelector("select");
  expect(input?.getAttribute("aria-invalid")).toBe("true");
  expect(input?.getAttribute("aria-describedby")).toBe("name-error");
  expect(input?.className).toContain("border-rose-700");
  expect(input?.className).toContain("focus-visible:ring-rose-700");
  expect(textarea?.getAttribute("aria-invalid")).toBe("grammar");
  expect(textarea?.className).toContain("border-rose-700");
  expect(select?.getAttribute("aria-invalid")).toBe("false");
  expect(select?.className).not.toContain("border-rose-700");
});
