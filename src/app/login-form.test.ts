// @vitest-environment happy-dom

import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emailAutocompleteFor, LoginForm } from "./login-form";

let container: HTMLDivElement;
let root: Root;

function renderLoginForm(props: Record<string, boolean> = {}) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(createElement(LoginForm, props as never)));
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
});

afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("email autocomplete mode", () => {
  it("uses username for sign-in and email for account recovery", () => {
    expect(emailAutocompleteFor("sign-in")).toBe("username");
    expect(emailAutocompleteFor("recovery")).toBe("email");
  });
});

describe("LoginForm", () => {
  it("provides a clearly labeled link to the synthetic module prototype", () => {
    renderLoginForm();

    const link = container.querySelector<HTMLAnchorElement>(
      'a[href="/prototype"]',
    );
    expect(link?.textContent).toBe("Explorar o protótipo do SIGS");
    expect(container.textContent).toContain(
      "Demonstração com dados fictícios, sem persistência. Não informe dados reais.",
    );
  });

  it("explains that sign-in accepts only the authorized synthetic test account", () => {
    renderLoginForm({ signInConfigured: true, recoveryConfigured: false });

    expect(container.textContent).toContain(
      "Este acesso de teste aceita somente a conta sintética autorizada em DEV/Preview.",
    );
    expect(container.textContent).toContain(
      "Somente conta de teste autorizada",
    );
    expect(container.textContent).not.toContain(
      "Use suas credenciais institucionais",
    );
    expect(container.textContent).not.toContain(
      "Acesso concedido pela instituição",
    );
  });

  it("disables password visibility when sign-in is unavailable", () => {
    renderLoginForm({
      signInConfigured: false,
      recoveryConfigured: false,
    });

    const visibility = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Mostrar",
    );

    expect(visibility?.disabled).toBe(true);
  });

  it("explains when the synthetic account is unavailable and prevents submissions", () => {
    renderLoginForm({
      signInConfigured: false,
      recoveryConfigured: false,
    });

    const notice = container.querySelector<HTMLElement>('[role="status"]');
    const submit = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    const recovery = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Esqueci minha senha",
    );
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    expect(notice?.textContent).toContain(
      "A conta de teste ainda não foi configurada",
    );
    expect(notice?.textContent).not.toContain(
      "O acesso ao SIGS ainda não foi habilitado neste ambiente",
    );
    expect(submit?.disabled).toBe(true);
    expect(recovery?.disabled).toBe(true);
    act(() => submit?.click());
    act(() => recovery?.click());
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("does not describe Production access as a missing test account", () => {
    renderLoginForm({
      signInConfigured: false,
      recoveryConfigured: false,
      productionEnvironment: true,
    });

    const notice = container.querySelector<HTMLElement>('[role="status"]');
    expect(notice?.textContent).toContain(
      "O acesso ao SIGS ainda não foi habilitado neste ambiente",
    );
    expect(notice?.textContent).not.toContain("conta de teste");
  });

  it("does not show test-only labels anywhere in Production", () => {
    renderLoginForm({
      signInConfigured: false,
      recoveryConfigured: false,
      productionEnvironment: true,
    });

    expect(container.textContent).not.toContain("teste");
    expect(container.textContent).toContain("Acesso interno");
    expect(container.textContent).toContain(
      "Acesso restrito a pessoas autorizadas pela instituição.",
    );
  });

  it("shows a notice when only local logout was confirmed", () => {
    window.history.replaceState({}, "", "/?logout=local-only");
    renderLoginForm();

    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "o serviço não confirmou o encerramento da sessão",
    );
    expect(window.location.search).toBe("");
    window.history.replaceState({}, "", "/");
  });

  it("explains that Auth ended an existing session and removes the UI-only flag", () => {
    window.history.replaceState({}, "", "/?session=expired");
    renderLoginForm();

    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "Sua sessão terminou. Entre novamente.",
    );
    expect(window.location.search).toBe("");
    window.history.replaceState({}, "", "/");
  });

  it("reports Auth unavailability separately from invalid credentials", async () => {
    renderLoginForm();
    const form = container.querySelector<HTMLFormElement>("form");
    const email = container.querySelector<HTMLInputElement>("#email");
    const password = container.querySelector<HTMLInputElement>("#password");
    if (!form || !email || !password)
      throw new Error("Missing sign-in controls");
    email.value = "teste@example.org";
    password.value = "senha-sintetica";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ ok: false }, { status: 503 }),
    );

    await act(async () => form.requestSubmit());

    const notice = container.querySelector<HTMLElement>('[role="status"]');
    expect(notice?.textContent).toContain(
      "Serviço de autenticação indisponível",
    );
    expect(notice?.textContent).not.toContain("Verifique suas credenciais");
    expect(password.value).toBe("");
  });

  it("asks the user to wait when sign-in attempts are rate-limited", async () => {
    renderLoginForm();
    const form = container.querySelector<HTMLFormElement>("form");
    const email = container.querySelector<HTMLInputElement>("#email");
    const password = container.querySelector<HTMLInputElement>("#password");
    if (!form || !email || !password)
      throw new Error("Missing sign-in controls");
    email.value = "teste@example.org";
    password.value = "senha-sintetica";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ ok: false }, { status: 429 }),
    );

    await act(async () => form.requestSubmit());

    const notice = container.querySelector<HTMLElement>('[role="status"]');
    expect(notice?.textContent).toContain("Muitas tentativas");
    expect(notice?.textContent).not.toContain("Verifique suas credenciais");
    expect(password.value).toBe("");
  });

  it.each([401, 429, 503])(
    "returns focus to the password field after a retryable %s response",
    async (status) => {
      renderLoginForm();
      const form = container.querySelector<HTMLFormElement>("form");
      const email = container.querySelector<HTMLInputElement>("#email");
      const password = container.querySelector<HTMLInputElement>("#password");
      const submit = container.querySelector<HTMLButtonElement>(
        'button[type="submit"]',
      );
      if (!form || !email || !password || !submit)
        throw new Error("Missing sign-in controls");
      email.value = "teste@example.org";
      password.value = "senha-sintetica";
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        Response.json({ ok: false }, { status }),
      );

      submit.focus();
      await act(async () => form.requestSubmit());

      expect(password.value).toBe("");
      expect(document.activeElement).toBe(password);
    },
  );

  it("reports a failed connection as service unavailability", async () => {
    renderLoginForm();
    const form = container.querySelector<HTMLFormElement>("form");
    const email = container.querySelector<HTMLInputElement>("#email");
    const password = container.querySelector<HTMLInputElement>("#password");
    if (!form || !email || !password)
      throw new Error("Missing sign-in controls");
    email.value = "teste@example.org";
    password.value = "senha-sintetica";
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));

    await act(async () => form.requestSubmit());

    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "Serviço de autenticação indisponível",
    );
    expect(password.value).toBe("");
    expect(document.activeElement).toBe(password);
  });

  it("mounts the polite status region before any result is announced", () => {
    renderLoginForm();

    const status = container.querySelector<HTMLElement>('[role="status"]');
    expect(status).not.toBeNull();
    expect(status?.getAttribute("aria-live")).toBe("polite");
    expect(status?.textContent).toBe("");
  });

  it("renders an accessible login without exposing credentials to native serialization", () => {
    const markup = renderToStaticMarkup(createElement(LoginForm));
    const text = markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    const emailInput = markup.match(/<input\b(?=[^>]*\bid="email")[^>]*>/)?.[0];
    const transitionElements = [
      ...markup.matchAll(/<[^>]+class="([^"]*\btransition\b[^"]*)"[^>]*>/g),
    ];

    expect(markup).toContain('type="email"');
    expect(emailInput).toContain('autoCapitalize="none"');
    expect(emailInput).toContain('autoComplete="username"');
    expect(emailInput).toContain('autoCorrect="off"');
    expect(emailInput).toContain('spellCheck="false"');
    expect(markup).toContain('type="password"');
    const passwordVisibilityButton = markup.match(
      /<button[^>]*>Mostrar<\/button>/,
    )?.[0];
    const submitButton = markup.match(/<button[^>]*type="submit"[^>]*>/)?.[0];
    expect(submitButton).toContain("enabled:hover:bg-[#084b3a]");
    expect(submitButton).toContain("disabled:cursor-not-allowed");
    expect(submitButton).toContain("disabled:bg-slate-200");
    expect(passwordVisibilityButton).toBeDefined();
    expect(passwordVisibilityButton).toContain(
      "enabled:hover:text-emerald-950",
    );
    expect(passwordVisibilityButton).toContain("disabled:cursor-not-allowed");
    expect(passwordVisibilityButton).toContain("disabled:text-slate-400");
    expect(passwordVisibilityButton).toContain('aria-label="Mostrar senha"');
    expect(passwordVisibilityButton).not.toContain("aria-pressed=");
    const recoveryLink = markup.match(
      /<button[^>]*>Esqueci minha senha<\/button>/,
    )?.[0];
    expect(recoveryLink).toContain("min-h-6");
    expect(recoveryLink).toContain("whitespace-nowrap");
    expect(recoveryLink).toContain("enabled:hover:underline");
    expect(recoveryLink).toContain("disabled:cursor-not-allowed");
    expect(recoveryLink).toContain("disabled:no-underline");
    const accessActions = markup.match(
      /<div class="([^"]*)">\s*<span class="text-slate-600">[\s\S]*?Esqueci minha senha<\/button><\/div>/,
    )?.[1];
    expect(accessActions).toContain("flex-wrap");
    expect(markup).toContain("placeholder:text-slate-500");
    const primaryHeading = markup.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1];
    expect(primaryHeading).toContain("Entre na sua conta");
    expect(markup).toMatch(/<h1[^>]*tabindex="-1"/);
    expect(text).toContain("Entre na sua conta");
    expect(text).toContain("Acesso de teste");
    expect(markup).toContain('class="relative text-xs text-emerald-100/80"');
    expect(transitionElements).toHaveLength(3);
    expect(
      transitionElements.every(([, classes]) =>
        classes.split(" ").includes("motion-reduce:transition-none"),
      ),
    ).toBe(true);
    expect(markup).toContain("motion-reduce:active:translate-y-0");
    expect(text).not.toContain("Criar conta");
    expect(markup).toMatch(/<form[^>]*method="post"/i);
    expect(markup).not.toMatch(/<form[^>]*\saction=/i);
    expect(markup).toContain('type="submit"');
    expect(
      markup.match(/<input\b[^>]*>/g)?.every((input) => !/\sname=/.test(input)),
    ).toBe(true);
  });

  it("submits recovery by POST, moves focus, and clears the password", async () => {
    renderLoginForm();
    const email = container.querySelector<HTMLInputElement>("#email");
    const password = container.querySelector<HTMLInputElement>("#password");
    const visibilityToggle = container.querySelector<HTMLButtonElement>(
      'button[type="button"]',
    );

    expect(email).not.toBeNull();
    expect(password).not.toBeNull();
    expect(visibilityToggle).not.toBeNull();

    if (!email || !password || !visibilityToggle) return;
    password.value = "senha-sintetica";
    expect(visibilityToggle.getAttribute("aria-label")).toBe("Mostrar senha");
    visibilityToggle.focus();
    act(() => visibilityToggle.click());
    expect(password.type).toBe("text");
    expect(visibilityToggle.textContent).toBe("Ocultar");
    expect(visibilityToggle.getAttribute("aria-label")).toBe("Ocultar senha");
    expect(document.activeElement).toBe(visibilityToggle);

    const openRecovery = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Esqueci minha senha",
    );
    expect(openRecovery).toBeDefined();
    if (!openRecovery) return;

    act(() => openRecovery.click());
    expect(container.querySelector("h1")?.textContent).toBe("Recuperar acesso");
    expect(document.activeElement).toBe(container.querySelector("h1"));
    expect(container.querySelector("#password")).toBeNull();
    expect(email.autocomplete).toBe("email");
    expect(password.value).toBe("");

    email.value = "teste@example.org";
    const submitRecovery = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    expect(submitRecovery).not.toBeNull();
    if (!submitRecovery) return;

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ ok: true }, { status: 202 }));
    await act(async () => {
      submitRecovery.click();
    });
    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "Caso a recuperação esteja disponível",
    );
    expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
      "/api/auth/recover",
      expect.objectContaining({
        method: "POST",
        mode: "same-origin",
        redirect: "error",
        body: JSON.stringify({ email: "teste@example.org" }),
      }),
    );

    const returnToLogin = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Voltar para entrar",
    );
    expect(returnToLogin).toBeDefined();
    if (!returnToLogin) return;

    act(() => returnToLogin.click());
    expect(container.querySelector("h1")?.textContent).toBe(
      "Entre na sua conta",
    );
    expect(document.activeElement).toBe(container.querySelector("h1"));
    expect(
      container.querySelector<HTMLInputElement>("#email")?.autocomplete,
    ).toBe("username");
    expect(container.querySelector<HTMLInputElement>("#password")?.value).toBe(
      "",
    );
  });

  it("does not show a recovery result for an invalid email", () => {
    renderLoginForm();
    const openRecovery = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Esqueci minha senha",
    );
    expect(openRecovery).toBeDefined();
    if (!openRecovery) return;

    act(() => openRecovery.click());
    const email = container.querySelector<HTMLInputElement>("#email");
    const submit = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    expect(email).not.toBeNull();
    expect(submit).not.toBeNull();
    if (!email || !submit) return;

    email.value = "invalido";
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    act(() => submit.click());

    expect(container.querySelector('[role="status"]')?.textContent).toBe("");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("reports a generic sign-in error without rendering the provider message", async () => {
    renderLoginForm();
    const form = container.querySelector<HTMLFormElement>("form");
    const email = container.querySelector<HTMLInputElement>("#email");
    const password = container.querySelector<HTMLInputElement>("#password");
    expect(form).not.toBeNull();
    expect(email).not.toBeNull();
    expect(password).not.toBeNull();
    if (!form || !email || !password) return;

    email.value = "teste@example.org";
    password.value = "senha-sintetica";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ error: "provider details" }, { status: 401 }),
    );
    await act(async () => form.requestSubmit());

    const notice = container.querySelector<HTMLElement>('[role="status"]');
    expect(notice?.textContent).toContain("Não foi possível entrar");
    expect(notice?.textContent).not.toContain("provider details");
    expect(password.value).toBe("");
    expect(notice?.getAttribute("aria-live")).toBe("polite");
  });

  it("announces a generic recovery result through a polite live region", async () => {
    renderLoginForm();
    const openRecovery = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Esqueci minha senha",
    );
    expect(openRecovery).toBeDefined();
    if (!openRecovery) return;

    act(() => openRecovery.click());
    const form = container.querySelector<HTMLFormElement>("form");
    const email = container.querySelector<HTMLInputElement>("#email");
    expect(form).not.toBeNull();
    expect(email).not.toBeNull();
    if (!form || !email) return;

    email.value = "teste@example.org";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ ok: true }, { status: 202 }),
    );
    await act(async () => form.requestSubmit());

    const notice = container.querySelector<HTMLElement>('[role="status"]');
    expect(notice?.textContent).toContain(
      "Caso a recuperação esteja disponível",
    );
    expect(notice?.getAttribute("aria-live")).toBe("polite");
  });

  it("returns focus to the email field when recovery can be retried", async () => {
    renderLoginForm();
    const openRecovery = [...container.querySelectorAll("button")].find(
      (button) => button.textContent?.trim() === "Esqueci minha senha",
    );
    if (!openRecovery) throw new Error("Missing recovery action");
    act(() => openRecovery.click());

    const form = container.querySelector<HTMLFormElement>("form");
    const email = container.querySelector<HTMLInputElement>("#email");
    const submit = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    if (!form || !email || !submit)
      throw new Error("Missing recovery controls");
    email.value = "teste@example.org";
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));

    submit.focus();
    await act(async () => form.requestSubmit());

    expect(email.value).toBe("teste@example.org");
    expect(document.activeElement).toBe(email);
    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "Não foi possível processar a solicitação",
    );
  });

  it("requires valid email and password before starting a request", () => {
    renderLoginForm();
    const email = container.querySelector<HTMLInputElement>("#email");
    const password = container.querySelector<HTMLInputElement>("#password");
    const submit = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );
    expect(email).not.toBeNull();
    expect(password).not.toBeNull();
    expect(submit).not.toBeNull();
    if (!email || !password || !submit) return;

    const fetchSpy = vi.spyOn(globalThis, "fetch");
    act(() => submit.click());
    expect(container.querySelector('[role="status"]')?.textContent).toBe("");

    email.value = "teste@example.org";
    act(() => submit.click());
    expect(container.querySelector('[role="status"]')?.textContent).toBe("");

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("POSTs credentials only in JSON and navigates to the local workspace on success", async () => {
    renderLoginForm();
    const form = container.querySelector<HTMLFormElement>("form");
    const email = container.querySelector<HTMLInputElement>("#email");
    const password = container.querySelector<HTMLInputElement>("#password");
    if (!form || !email || !password)
      throw new Error("Missing sign-in controls");
    email.value = "teste@example.org";
    password.value = "senha-sintetica";
    let resolveResponse!: (response: Response) => void;
    const pendingResponse = new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    });
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockReturnValue(pendingResponse);
    const navigate = vi
      .spyOn(window.location, "assign")
      .mockImplementation(() => {});

    act(() => form.requestSubmit());
    expect(container.querySelector('[role="status"]')?.textContent).toBe(
      "Entrando…",
    );
    expect(
      container.querySelector<HTMLButtonElement>('button[type="submit"]')
        ?.disabled,
    ).toBe(true);
    act(() => form.requestSubmit());
    expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
      "/api/auth/sign-in",
      expect.objectContaining({
        method: "POST",
        mode: "same-origin",
        redirect: "error",
        body: JSON.stringify({
          email: "teste@example.org",
          password: "senha-sintetica",
        }),
      }),
    );
    expect(new FormData(form).has("email")).toBe(false);
    expect(new FormData(form).has("password")).toBe(false);

    await act(async () => resolveResponse(Response.json({ ok: true })));
    expect(navigate).toHaveBeenCalledExactlyOnceWith("/workspace");
    expect(password.value).toBe("");
  });

  it("does not navigate when sign-in returns HTTP success with an unsuccessful result", async () => {
    renderLoginForm();
    const form = container.querySelector<HTMLFormElement>("form");
    const email = container.querySelector<HTMLInputElement>("#email");
    const password = container.querySelector<HTMLInputElement>("#password");
    if (!form || !email || !password)
      throw new Error("Missing sign-in controls");
    email.value = "teste@example.org";
    password.value = "senha-sintetica";
    const navigate = vi
      .spyOn(window.location, "assign")
      .mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ ok: false }, { status: 200 }),
    );

    await act(async () => form.requestSubmit());

    expect(navigate).not.toHaveBeenCalled();
    expect(password.value).toBe("");
    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "Não foi possível entrar",
    );
  });

  it("does not navigate when sign-in returns an unreadable success response", async () => {
    renderLoginForm();
    const form = container.querySelector<HTMLFormElement>("form");
    const email = container.querySelector<HTMLInputElement>("#email");
    const password = container.querySelector<HTMLInputElement>("#password");
    if (!form || !email || !password)
      throw new Error("Missing sign-in controls");
    email.value = "teste@example.org";
    password.value = "senha-sintetica";
    const navigate = vi
      .spyOn(window.location, "assign")
      .mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 200 }),
    );

    await act(async () => form.requestSubmit());

    expect(navigate).not.toHaveBeenCalled();
    expect(password.value).toBe("");
    expect(container.querySelector('[role="status"]')?.textContent).toContain(
      "Não foi possível entrar",
    );
  });
});
