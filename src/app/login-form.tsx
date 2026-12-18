"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type LoginView = "sign-in" | "recovery";
type LoginFormProps = {
  signInConfigured?: boolean;
  recoveryConfigured?: boolean;
  productionEnvironment?: boolean;
};

export function emailAutocompleteFor(view: LoginView): "username" | "email" {
  return view === "recovery" ? "email" : "username";
}

export function LoginForm({
  signInConfigured = true,
  recoveryConfigured = true,
  productionEnvironment = false,
}: LoginFormProps = {}) {
  const [view, setView] = useState<LoginView>("sign-in");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [focusPasswordOnRetry, setFocusPasswordOnRetry] = useState(false);
  const [focusEmailOnRetry, setFocusEmailOnRetry] = useState(false);
  const [notice, setNotice] = useState(
    signInConfigured
      ? ""
      : productionEnvironment
        ? "O acesso ao SIGS ainda não foi habilitado neste ambiente. Procure o administrador do SIGS."
        : "A conta de teste ainda não foi configurada. Procure o administrador do SIGS.",
  );
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousViewRef = useRef<LoginView>(view);

  useEffect(() => {
    const url = new URL(window.location.href);
    const localLogout = url.searchParams.get("logout") === "local-only";
    const expiredSession = url.searchParams.get("session") === "expired";
    if (!localLogout && !expiredSession) return;

    setNotice(
      expiredSession
        ? "Sua sessão terminou. Entre novamente."
        : "Saída concluída neste navegador, mas o serviço não confirmou o encerramento da sessão. Se necessário, avise o administrador.",
    );
    url.searchParams.delete("logout");
    url.searchParams.delete("session");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, []);

  useEffect(() => {
    if (previousViewRef.current === view) return;

    previousViewRef.current = view;
    headingRef.current?.focus();
  }, [view]);

  useEffect(() => {
    if (focusPasswordOnRetry && view === "sign-in") {
      passwordRef.current?.focus();
      setFocusPasswordOnRetry(false);
    }
  }, [focusPasswordOnRetry, view]);

  useEffect(() => {
    if (focusEmailOnRetry && view === "recovery") {
      emailRef.current?.focus();
      setFocusEmailOnRetry(false);
    }
  }, [focusEmailOnRetry, view]);

  async function handleSignIn() {
    if (!signInConfigured) return;
    const form = emailRef.current?.form;
    if (pendingRef.current || !form?.reportValidity()) return;
    const email = emailRef.current?.value;
    const password = passwordRef.current?.value;
    if (!email || !password) return;
    pendingRef.current = true;
    setPending(true);
    setNotice("Entrando…");
    let serviceUnavailable = false;
    let rateLimited = false;
    try {
      let response: Response;
      try {
        response = await fetch("/api/auth/sign-in", {
          method: "POST",
          mode: "same-origin",
          redirect: "error",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
      } catch {
        serviceUnavailable = true;
        throw new Error("Sign-in service unavailable");
      }
      if (response.status === 429) rateLimited = true;
      if (response.status >= 500) serviceUnavailable = true;
      if (!response.ok) throw new Error("Sign-in failed");
      const result: unknown = await response.json();
      if (
        !result ||
        typeof result !== "object" ||
        !("ok" in result) ||
        result.ok !== true
      ) {
        throw new Error("Sign-in failed");
      }
      if (passwordRef.current) passwordRef.current.value = "";
      window.location.assign("/workspace");
    } catch {
      if (passwordRef.current) passwordRef.current.value = "";
      setNotice(
        rateLimited
          ? "Muitas tentativas. Aguarde um pouco antes de tentar novamente."
          : serviceUnavailable
            ? "Serviço de autenticação indisponível. Tente novamente."
            : "Não foi possível entrar. Verifique suas credenciais e tente novamente.",
      );
      setFocusPasswordOnRetry(true);
      pendingRef.current = false;
      setPending(false);
    }
  }

  async function handleRecovery() {
    if (!recoveryConfigured) return;
    if (pendingRef.current || !emailRef.current?.reportValidity()) return;
    const email = emailRef.current?.value;
    if (!email) return;
    pendingRef.current = true;
    setPending(true);
    setNotice("Processando solicitação…");
    try {
      const response = await fetch("/api/auth/recover", {
        method: "POST",
        mode: "same-origin",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) throw new Error("Recovery request failed");
      setNotice(
        "Caso a recuperação esteja disponível, confira seu e-mail. Se não receber instruções, procure o administrador.",
      );
    } catch {
      setNotice("Não foi possível processar a solicitação. Tente novamente.");
      setFocusEmailOnRetry(true);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  function openRecovery() {
    if (pendingRef.current || !recoveryConfigured) return;
    setNotice("");
    setPasswordVisible(false);
    if (passwordRef.current) passwordRef.current.value = "";
    setView("recovery");
  }

  function returnToSignIn() {
    if (pendingRef.current) return;
    setNotice("");
    setPasswordVisible(false);
    setView("sign-in");
    if (passwordRef.current) passwordRef.current.value = "";
  }

  const recovery = view === "recovery";

  return (
    <main className="min-h-screen bg-[#f3f7f4] px-4 py-5 text-slate-900 sm:px-6 sm:py-8">
      <div className="mx-auto grid min-h-[calc(100vh-2.5rem)] w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_-32px_rgba(15,68,50,0.25)] sm:min-h-[calc(100vh-4rem)] lg:grid-cols-[1fr_1.05fr]">
        <aside className="relative hidden overflow-hidden bg-[#0b5d47] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
            <div className="absolute -right-32 -top-32 size-[28rem] rounded-full border border-white/10" />
            <div className="absolute -right-20 -top-20 size-[21rem] rounded-full border border-white/10" />
            <div className="absolute -bottom-48 -left-36 size-[34rem] rounded-full bg-[#2d8168]/50" />
          </div>

          <div className="relative flex items-center gap-3">
            <BrandMark />
            <div>
              <p className="text-sm font-semibold tracking-wide">
                Amigos Solidários
              </p>
              <p className="mt-0.5 text-xs text-emerald-100/80">
                Sistema Integrado de Gestão Social
              </p>
            </div>
          </div>

          <div className="relative max-w-md py-16">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">
              Acesso interno
            </p>
            <p className="mt-5 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Cuidado social, organizado em equipe.
            </p>
            <p className="mt-6 text-base leading-7 text-emerald-50/85">
              Um espaço de trabalho para conectar as equipes e unidades do
              Amigos Solidários.
            </p>
          </div>

          <p className="relative text-xs text-emerald-100/80">
            {productionEnvironment
              ? "Acesso restrito a pessoas autorizadas pela instituição."
              : "Ambiente de teste: somente a conta sintética autorizada pode entrar."}
          </p>
        </aside>

        <section className="flex flex-col justify-center px-6 py-9 sm:px-12 sm:py-12 lg:px-14 xl:px-20">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <BrandMark light />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Amigos Solidários
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Sistema Integrado de Gestão Social
              </p>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 ring-1 ring-inset ring-emerald-700/10">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-emerald-700"
              />
              {productionEnvironment ? "Acesso interno" : "Acesso de teste"}
            </div>

            <h1
              className="text-3xl font-semibold tracking-tight text-slate-950 outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4 sm:text-[2.1rem]"
              ref={headingRef}
              tabIndex={-1}
            >
              {recovery ? "Recuperar acesso" : "Entre na sua conta"}
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {recovery
                ? "Informe o e-mail institucional associado à sua conta."
                : productionEnvironment
                  ? "Acesso interno destinado a pessoas autorizadas pela instituição."
                  : "Este acesso de teste aceita somente a conta sintética autorizada em DEV/Preview."}
            </p>

            <form
              aria-label={recovery ? "Recuperar acesso" : "Entrar no SIGS"}
              className="mt-8 space-y-5"
              method="post"
              onSubmit={(event) => {
                event.preventDefault();
                if (recovery) void handleRecovery();
                else void handleSignIn();
              }}
            >
              <div>
                <label
                  className="mb-2 block text-sm font-medium text-slate-800"
                  htmlFor="email"
                >
                  E-mail institucional
                </label>
                <input
                  autoCapitalize="none"
                  autoComplete={emailAutocompleteFor(view)}
                  autoCorrect="off"
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-950 outline-none transition motion-reduce:transition-none placeholder:text-slate-500 hover:border-slate-400 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
                  id="email"
                  placeholder="nome@instituicao.org.br"
                  ref={emailRef}
                  disabled={
                    pending ||
                    (recovery ? !recoveryConfigured : !signInConfigured)
                  }
                  required
                  spellCheck={false}
                  type="email"
                />
              </div>

              {!recovery && (
                <div>
                  <label
                    className="mb-2 block text-sm font-medium text-slate-800"
                    htmlFor="password"
                  >
                    Senha
                  </label>
                  <div className="relative">
                    <input
                      autoComplete="current-password"
                      className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 pr-20 text-base text-slate-950 outline-none transition motion-reduce:transition-none placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
                      id="password"
                      ref={passwordRef}
                      disabled={pending || !signInConfigured}
                      required
                      type={passwordVisible ? "text" : "password"}
                    />
                    <button
                      aria-controls="password"
                      aria-label={`${passwordVisible ? "Ocultar" : "Mostrar"} senha`}
                      className="absolute inset-y-0 right-3 rounded-md px-2 text-xs font-semibold text-emerald-800 outline-none enabled:hover:text-emerald-950 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:text-slate-400"
                      disabled={pending || !signInConfigured}
                      onClick={() => setPasswordVisible((visible) => !visible)}
                      type="button"
                    >
                      {passwordVisible ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                </div>
              )}

              <p
                aria-live="polite"
                className={
                  notice
                    ? "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm leading-5 text-slate-700"
                    : "sr-only"
                }
                role="status"
              >
                {notice}
              </p>

              <button
                className="flex h-12 w-full items-center justify-center rounded-xl bg-[#0b5d47] px-4 text-sm font-semibold text-white shadow-sm transition motion-reduce:transition-none enabled:hover:bg-[#084b3a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/25 enabled:active:translate-y-px motion-reduce:active:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 disabled:shadow-none"
                disabled={
                  pending ||
                  (recovery ? !recoveryConfigured : !signInConfigured)
                }
                type="submit"
              >
                {pending
                  ? recovery
                    ? "Processando…"
                    : "Entrando…"
                  : recovery
                    ? "Solicitar recuperação"
                    : "Entrar"}
              </button>
            </form>

            <div className="mt-5 flex min-h-6 flex-wrap items-center justify-between gap-4 text-sm">
              {recovery ? (
                <button
                  className="min-h-6 whitespace-nowrap rounded px-1 text-sm font-medium text-emerald-800 underline-offset-4 enabled:hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:text-slate-500 disabled:no-underline"
                  disabled={pending}
                  onClick={returnToSignIn}
                  type="button"
                >
                  Voltar para entrar
                </button>
              ) : (
                <span className="text-slate-600">
                  {productionEnvironment
                    ? "Acesso institucional"
                    : "Somente conta de teste autorizada"}
                </span>
              )}
              {!recovery && (
                <button
                  className="min-h-6 whitespace-nowrap rounded px-1 text-sm font-medium text-emerald-800 underline-offset-4 enabled:hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:text-slate-500 disabled:no-underline"
                  disabled={pending || !recoveryConfigured}
                  onClick={openRecovery}
                  type="button"
                  aria-describedby={
                    !recoveryConfigured ? "recovery-unavailable" : undefined
                  }
                >
                  Esqueci minha senha
                </button>
              )}
            </div>

            {signInConfigured && !recoveryConfigured && !recovery && (
              <p
                className="mt-3 text-xs leading-5 text-slate-600"
                id="recovery-unavailable"
              >
                Recuperação de senha indisponível neste ambiente. Procure o
                administrador.
              </p>
            )}

            <p className="mt-8 border-t border-slate-200 pt-6 text-sm leading-6 text-slate-600">
              Ainda não tem acesso? Procure o administrador da sua instituição.
              O SIGS não oferece cadastro público.
            </p>
            {!recovery && (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <Link
                  className="font-semibold text-emerald-900 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                  href="/prototype"
                >
                  Explorar o protótipo do SIGS
                </Link>
                <p className="mt-1 text-sm leading-5 text-emerald-950">
                  Demonstração com dados fictícios, sem persistência. Não
                  informe dados reais.
                </p>
              </div>
            )}
          </div>

          <p className="mx-auto mt-12 w-full max-w-md text-xs leading-5 text-slate-500">
            Amigos Solidários · Sistema Integrado de Gestão Social
          </p>
        </section>
      </div>
    </main>
  );
}

function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`grid size-11 shrink-0 place-items-center rounded-2xl ${light ? "bg-[#0b5d47] text-white" : "bg-white/15 text-white ring-1 ring-white/20"}`}
    >
      <svg
        aria-hidden="true"
        className="size-6"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          d="M20.4 5.8a5.1 5.1 0 0 0-7.2 0L12 7l-1.2-1.2a5.1 5.1 0 1 0-7.2 7.2l1.2 1.2L12 21l7.2-6.8 1.2-1.2a5.1 5.1 0 0 0 0-7.2Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}
