// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import { Button } from "./button";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

it("renders primary and secondary variants with shared focus and disabled styles", () => {
  act(() =>
    root.render(
      createElement(
        "div",
        null,
        createElement(Button, { disabled: true }, "Primary"),
        createElement(Button, { variant: "secondary" }, "Secondary"),
      ),
    ),
  );

  const [primary, secondary] = container.querySelectorAll("button");
  expect(primary.className).toContain("bg-emerald-800");
  expect(primary.className).toContain("focus-visible:ring-2");
  expect(primary.disabled).toBe(true);
  expect(primary.type).toBe("button");
  expect(secondary.className).toContain("border-slate-500");
  expect(secondary.className).toContain("enabled:hover:bg-slate-100");
  expect(secondary.disabled).toBe(false);
});

it("preserves an explicit submit type and accessible label", () => {
  act(() =>
    root.render(
      createElement(
        Button,
        { "aria-label": "Salvar", type: "submit" },
        "Salvar",
      ),
    ),
  );

  const button = container.querySelector("button");
  expect(button?.type).toBe("submit");
  expect(button?.getAttribute("aria-label")).toBe("Salvar");
});
