// @vitest-environment happy-dom

import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { signOutAction } = vi.hoisted(() => ({ signOutAction: vi.fn() }));
vi.mock("./actions", () => ({ signOutAction }));

import { LogoutButton } from "./logout-button";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  signOutAction.mockReset();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(LogoutButton)));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("submits logout through a Server Action form", () => {
  const form = container.querySelector("form");
  expect(form).not.toBeNull();
  expect(form?.querySelector("button")?.type).toBe("submit");
});

it("returns to login after confirmed logout", async () => {
  signOutAction.mockResolvedValue("signed-out");
  const navigate = vi
    .spyOn(window.location, "assign")
    .mockImplementation(() => {});
  const button = container.querySelector<HTMLButtonElement>("button");
  expect(button?.className).toContain("focus-visible:ring-2");
  expect(button?.className).toContain("min-h-11");

  await act(async () => container.querySelector("button")?.click());

  expect(signOutAction).toHaveBeenCalledOnce();
  expect(navigate).toHaveBeenCalledExactlyOnceWith("/");
  expect(container.querySelector('[role="status"]')?.textContent).toBe("");
});

it("keeps the error visible when the local session was not cleared", async () => {
  signOutAction.mockResolvedValue("failed");
  const navigate = vi
    .spyOn(window.location, "assign")
    .mockImplementation(() => {});

  await act(async () => container.querySelector("button")?.click());

  expect(signOutAction).toHaveBeenCalledOnce();
  expect(navigate).not.toHaveBeenCalled();
  expect(container.querySelector('[role="status"]')?.textContent).toContain(
    "Não foi possível sair",
  );
});
