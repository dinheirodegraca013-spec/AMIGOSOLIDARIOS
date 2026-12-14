// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { UpdatePasswordForm } from "./update-password-form";

let container: HTMLDivElement;
let root: Root;

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ ok: true, mfaFactors: [] }, { status: 200 }),
      ),
  );
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(createElement(UpdatePasswordForm)));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function submit(status: number) {
  vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
    new Response(null, { status }),
  );
  const password = container.querySelector<HTMLInputElement>("#new-password");
  const confirmation =
    container.querySelector<HTMLInputElement>("#confirm-password");
  const form = container.querySelector("form");
  if (!password || !confirmation || !form)
    throw new Error("Missing form fields");
  password.value = "senha sintetica segura";
  confirmation.value = password.value;
  await act(async () => form.requestSubmit());
}

it.each([200, 401, 403, 409])(
  "ends the flow after response %i",
  async (status) => {
    const liveRegion = container.querySelector('[role="status"]');
    expect(liveRegion).not.toBeNull();
    await submit(status);
    expect(container.querySelector("form")).toBeNull();
    expect(container.querySelector('[role="status"]')).toBe(liveRegion);
    expect(container.querySelector('[role="status"]')?.textContent).toMatch(
      /Senha alterada|Não foi possível concluir a recuperação/,
    );
    const returnLink = container.querySelector('a[href="/"]');
    expect(returnLink).not.toBeNull();
    expect(document.activeElement).toBe(returnLink);
  },
);

it("allows retry after a transient error", async () => {
  await submit(503);
  expect(container.querySelector("form")).not.toBeNull();
  expect(
    container.querySelector<HTMLButtonElement>('button[type="submit"]')
      ?.disabled,
  ).toBe(false);
  expect(container.querySelector('[role="status"]')?.textContent).toContain(
    "Não foi possível",
  );
});

it("returns focus to the new password after a retryable response", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
    new Response(null, { status: 503 }),
  );
  const password = container.querySelector<HTMLInputElement>("#new-password");
  const confirmation =
    container.querySelector<HTMLInputElement>("#confirm-password");
  const form = container.querySelector("form");
  const submitButton = container.querySelector<HTMLButtonElement>(
    'button[type="submit"]',
  );
  if (!password || !confirmation || !form || !submitButton)
    throw new Error("Missing form controls");
  password.value = confirmation.value = "senha sintetica segura";
  submitButton.focus();

  await act(async () => form.requestSubmit());

  expect(password.value).toBe("");
  expect(confirmation.value).toBe("");
  expect(document.activeElement).toBe(password);
});

it("ends the flow when the request result is unknown", async () => {
  vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("network"));
  const password = container.querySelector<HTMLInputElement>("#new-password");
  const confirmation =
    container.querySelector<HTMLInputElement>("#confirm-password");
  const form = container.querySelector("form");
  if (!password || !confirmation || !form)
    throw new Error("Missing form fields");
  password.value = confirmation.value = "senha sintetica segura";
  await act(async () => form.requestSubmit());
  expect(container.querySelector("form")).toBeNull();
  expect(container.querySelector('[role="status"]')?.textContent).toContain(
    "não foi possível confirmar",
  );
});

it("requires an authenticator code before showing password fields", async () => {
  act(() => root.unmount());
  root = createRoot(container);
  vi.mocked(fetch).mockResolvedValueOnce(
    Response.json(
      {
        ok: true,
        mfaFactors: [{ id: "factor-one", label: "Celular" }],
      },
      { status: 200 },
    ),
  );
  await act(async () => root.render(createElement(UpdatePasswordForm)));
  expect(container.querySelector("#mfa-code")).not.toBeNull();
  expect(container.querySelector("#new-password")).toBeNull();

  vi.mocked(fetch).mockResolvedValueOnce(
    new Response(JSON.stringify({ ok: true }), { status: 200 }),
  );
  const code = container.querySelector<HTMLInputElement>("#mfa-code");
  const form = container.querySelector("form");
  if (!code || !form) throw new Error("Missing MFA controls");
  code.value = "123456";
  await act(async () => form.requestSubmit());

  expect(fetch).toHaveBeenCalledWith(
    "/api/auth/recovery/mfa/challenge",
    expect.objectContaining({
      body: JSON.stringify({ factorId: "factor-one", code: "123456" }),
    }),
  );
  expect(container.querySelector("#mfa-code")).toBeNull();
  expect(container.querySelector("#new-password")).not.toBeNull();
});
