// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const page = Object.values(
  import.meta.glob("./mfa-form.tsx", { eager: true }),
)[0] as typeof import("./mfa-form") | undefined;
const MfaPage = page?.default ?? (() => null);

const factorId = "4c4add60-8bcb-4ebd-a423-b90487cc66d5";
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(MfaPage)));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("does not offer a return-to-workspace link before MFA is confirmed", () => {
  expect(container.querySelector('a[href="/workspace"]')).toBeNull();
});

it("returns focus to the setup action when enrollment cannot start", async () => {
  let resolveResponse!: (response: Response) => void;
  vi.spyOn(globalThis, "fetch").mockReturnValue(
    new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    }),
  );
  const setupButton = container.querySelector<HTMLButtonElement>("button");
  if (!setupButton) throw new Error("Missing MFA setup action");

  setupButton.focus();
  act(() => setupButton.click());
  expect(setupButton.disabled).toBe(true);
  document.body.tabIndex = -1;
  document.body.focus();
  expect(document.activeElement).toBe(document.body);

  await act(async () => {
    resolveResponse(Response.json({ ok: false }, { status: 503 }));
  });

  expect(container.querySelector('[role="status"]')?.textContent).toContain(
    "Não foi possível iniciar a verificação",
  );
  expect(document.activeElement).toBe(setupButton);
});

it("cancels MFA enrollment and removes the displayed setup secret", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        factorId,
        qrCode: "data:image/svg+xml;utf-8,<svg/>",
        secret: "SYNTHETIC",
      }),
    )
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        factorId,
        qrCode: "data:image/svg+xml;utf-8,<svg/>",
        secret: "SYNTHETIC",
      }),
    );

  await act(async () => container.querySelector("button")?.click());
  expect(container.textContent).toContain("SYNTHETIC");

  const cancelButton = Array.from(container.querySelectorAll("button")).find(
    (button) => button.textContent === "Cancelar configuração",
  );
  expect(cancelButton).toBeDefined();
  await act(async () => cancelButton?.click());

  expect(container.textContent).not.toContain("SYNTHETIC");
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("form")).toBeNull();
  expect(container.textContent).toContain("Configurar ou confirmar");
  expect(document.activeElement).toBe(container.querySelector("button"));

  await act(async () => container.querySelector("button")?.click());
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(container.textContent).toContain("SYNTHETIC");
});

it("removes the unverified factor from Auth when setup is canceled", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        factorId,
        qrCode: "data:image/svg+xml;utf-8,<svg/>",
        secret: "SYNTHETIC",
      }),
    )
    .mockResolvedValueOnce(Response.json({ ok: true }));

  await act(async () => container.querySelector("button")?.click());
  const cancelButton = Array.from(container.querySelectorAll("button")).find(
    (button) => button.textContent === "Cancelar configuração",
  );
  expect(cancelButton).toBeDefined();
  await act(async () => cancelButton?.click());

  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    "/api/auth/mfa/unenroll",
    expect.objectContaining({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ factorId }),
    }),
  );
  expect(container.textContent).not.toContain("SYNTHETIC");
  expect(container.textContent).toContain("Configuração cancelada.");
});

it("only requests enrollment by user action and clears TOTP material after verifying", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({
        ok: true,
        factorId,
        qrCode: "data:image/svg+xml;utf-8,<svg/>",
        secret: "SYNTHETIC",
      }),
    )
    .mockResolvedValueOnce(Response.json({ ok: true }));
  expect(fetchMock).not.toHaveBeenCalled();

  await act(async () => container.querySelector("button")?.click());
  expect(document.activeElement).toBe(container.querySelector("#totp-code"));
  expect(fetchMock).toHaveBeenNthCalledWith(
    1,
    "/api/auth/mfa/enroll",
    expect.objectContaining({ method: "POST" }),
  );
  expect(container.textContent).toContain("SYNTHETIC");
  expect(container.querySelector("img")?.getAttribute("src")).toBe(
    "data:image/svg+xml,%3Csvg%2F%3E",
  );

  const input = container.querySelector("input");
  const form = container.querySelector("form");
  if (!input || !form) throw new Error("Missing TOTP form");
  input.value = "012345";
  await act(async () => form.requestSubmit());

  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    "/api/auth/mfa/challenge",
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ factorId, code: "012345" }),
    }),
  );
  expect(container.textContent).toContain(
    "Autenticação em duas etapas confirmada",
  );
  expect(container.textContent).not.toContain("SYNTHETIC");
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("form")).toBeNull();
  expect(document.activeElement).toBe(
    container.querySelector('a[href="/workspace"]'),
  );
});

it("uses an existing factor without showing setup material", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
    Response.json({ ok: true, factorId }),
  );
  await act(async () => container.querySelector("button")?.click());
  expect(container.querySelector("form")).not.toBeNull();
  expect(container.querySelector("img")).toBeNull();
  expect(container.textContent).not.toContain("Chave de configuração");
});

it("shows a visible keyboard focus indicator on MFA actions", async () => {
  vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ ok: true, factorId }))
    .mockResolvedValueOnce(Response.json({ ok: true }));

  const setupButton = container.querySelector<HTMLButtonElement>("button");
  expect(setupButton?.className).toContain("focus-visible:ring-2");
  expect(container.querySelector('a[href="/workspace"]')).toBeNull();

  if (!setupButton) throw new Error("Missing MFA setup button");
  await act(async () => setupButton.click());

  const confirmButton = container.querySelector<HTMLButtonElement>(
    'button[type="submit"]',
  );
  expect(confirmButton?.className).toContain("focus-visible:ring-2");

  const form = container.querySelector("form");
  const input = container.querySelector<HTMLInputElement>("#totp-code");
  if (!form || !input) throw new Error("Missing TOTP form");
  input.value = "012345";
  await act(async () => form.requestSubmit());

  const exitLink = container.querySelector<HTMLAnchorElement>(
    'a[href="/workspace"]',
  );
  expect(exitLink?.className).toContain("focus-visible:ring-2");
});

async function submitChallenge(result: number | Response | Error) {
  const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
    Response.json({
      ok: true,
      factorId,
      qrCode: "data:image/svg+xml;utf-8,<svg/>",
      secret: "SYNTHETIC",
    }),
  );
  if (result instanceof Error) {
    fetchMock.mockRejectedValueOnce(result);
  } else {
    fetchMock.mockResolvedValueOnce(
      typeof result === "number"
        ? Response.json({ ok: false }, { status: result })
        : result,
    );
  }
  await act(async () => container.querySelector("button")?.click());
  const form = container.querySelector("form");
  const input = container.querySelector("input");
  if (!form || !input) throw new Error("Missing TOTP form");
  input.value = "012345";
  form.querySelector<HTMLButtonElement>('button[type="submit"]')?.focus();
  await act(async () => form.requestSubmit());
  return input;
}

it.each([
  { event: "reauthentication response", result: 401 },
  { event: "lost browser response", result: new TypeError("fetch failed") },
  {
    event: "unparseable success response",
    result: new Response("invalid JSON", { status: 200 }),
  },
  {
    event: "unparseable gateway error",
    result: new Response("<html>gateway</html>", { status: 503 }),
  },
])("clears MFA and offers sign-in after a $event", async ({ result }) => {
  const previousInput = await submitChallenge(result);
  expect(previousInput.value).toBe("");
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("form")).toBeNull();
  expect(container.querySelector("button")).toBeNull();
  expect(container.textContent).not.toContain("SYNTHETIC");
  const signIn = container.querySelector('a[href="/"]');
  expect(signIn?.textContent).toBe("Entrar novamente");
  expect(document.activeElement).toBe(signIn);
});

it("allows retry for the expected temporary-unavailability response", async () => {
  const input = await submitChallenge(503);
  expect(input.value).toBe("");
  expect(document.activeElement).toBe(input);
  expect(container.querySelector("form")).not.toBeNull();
  expect(container.querySelector('[role="status"]')?.textContent).toContain(
    "Tente novamente",
  );
});

it("asks the user to wait when Auth limits attempts", async () => {
  const input = await submitChallenge(429);
  expect(input.value).toBe("");
  expect(document.activeElement).toBe(input);
  expect(container.querySelector("form")).not.toBeNull();
  expect(container.querySelector('[role="status"]')?.textContent).toContain(
    "Muitas tentativas",
  );
});

it("returns focus to the code field after an invalid or expired code", async () => {
  const input = await submitChallenge(403);
  expect(input.value).toBe("");
  expect(document.activeElement).toBe(input);
  expect(container.querySelector("form")).not.toBeNull();
  expect(container.querySelector('[role="status"]')?.textContent).toContain(
    "inválido ou expirado",
  );
});
