"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Enrollment = { factorId: string; qrCode?: string; secret?: string };

const requestOptions = {
  method: "POST",
  mode: "same-origin",
  cache: "no-store",
  redirect: "error",
} satisfies RequestInit;

const qrPrefix = "data:image/svg+xml;utf-8,";

export default function MfaForm() {
  const [enrollment, setEnrollment] = useState<Enrollment>();
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<"verified" | "sign-in">();
  const [notice, setNotice] = useState("");
  const [focusSetupOnReturn, setFocusSetupOnReturn] = useState(false);
  const [focusCodeOnRetry, setFocusCodeOnRetry] = useState(false);
  const pendingRef = useRef(false);
  const codeRef = useRef<HTMLInputElement>(null);
  const setupButtonRef = useRef<HTMLButtonElement>(null);
  const nextActionRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (enrollment) codeRef.current?.focus();
  }, [enrollment]);

  useEffect(() => {
    if (focusCodeOnRetry && enrollment) {
      codeRef.current?.focus();
      setFocusCodeOnRetry(false);
    }
  }, [enrollment, focusCodeOnRetry]);

  useEffect(() => {
    if (outcome) nextActionRef.current?.focus();
  }, [outcome]);

  useEffect(() => {
    if (focusSetupOnReturn && !enrollment && !outcome) {
      setupButtonRef.current?.focus();
      setFocusSetupOnReturn(false);
    }
  }, [enrollment, focusSetupOnReturn, outcome]);

  function requireSignIn() {
    setEnrollment(undefined);
    setOutcome("sign-in");
    setNotice("Entre com sua senha para continuar.");
  }

  async function cancelEnrollment() {
    if (pendingRef.current || !enrollment) return;
    pendingRef.current = true;
    setPending(true);
    setNotice("");
    try {
      const response = await fetch("/api/auth/mfa/unenroll", {
        ...requestOptions,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ factorId: enrollment.factorId }),
      });
      if (response.status === 401) {
        requireSignIn();
        return;
      }
      if (!response.ok) throw new Error();
      setEnrollment(undefined);
      setNotice("Configuração cancelada.");
      setFocusSetupOnReturn(true);
    } catch {
      // Hide the secret even if the response is lost; the next setup call
      // removes any remaining unverified factor before creating another.
      setEnrollment(undefined);
      setNotice(
        "Configuração removida da tela. Não foi possível confirmar a limpeza no servidor; ao configurar novamente, a tentativa anterior será removida.",
      );
      setFocusSetupOnReturn(true);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  async function start() {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setNotice("");
    try {
      const response = await fetch("/api/auth/mfa/enroll", requestOptions);
      if (response.status === 401) {
        requireSignIn();
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (result?.ok !== true || typeof result.factorId !== "string")
        throw new Error();
      setEnrollment({
        factorId: result.factorId,
        qrCode:
          typeof result.qrCode === "string" &&
          result.qrCode.startsWith(qrPrefix)
            ? `data:image/svg+xml,${encodeURIComponent(result.qrCode.slice(qrPrefix.length))}`
            : undefined,
        secret: typeof result.secret === "string" ? result.secret : undefined,
      });
    } catch {
      setNotice("Não foi possível iniciar a verificação. Tente novamente.");
      setFocusSetupOnReturn(true);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  async function verify() {
    const code = codeRef.current?.value;
    if (pendingRef.current || !enrollment || !code || !/^[0-9]{6}$/.test(code))
      return;
    pendingRef.current = true;
    setPending(true);
    setNotice("");
    try {
      const response = await fetch("/api/auth/mfa/challenge", {
        ...requestOptions,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ factorId: enrollment.factorId, code }),
      });
      if (response.status === 401) {
        requireSignIn();
        return;
      }

      const result = await response.json();
      if (response.ok && result?.ok === true) {
        setEnrollment(undefined);
        setOutcome("verified");
        setNotice("Autenticação em duas etapas confirmada.");
      } else if (result?.ok !== false) {
        requireSignIn();
      } else if (response.status === 429) {
        setNotice("Muitas tentativas. Aguarde antes de tentar novamente.");
        setFocusCodeOnRetry(true);
      } else if (response.status === 403) {
        setNotice("Código inválido ou expirado. Tente o próximo código.");
        setFocusCodeOnRetry(true);
      } else if (response.status === 503) {
        setNotice("Não foi possível confirmar a verificação. Tente novamente.");
        setFocusCodeOnRetry(true);
      } else {
        requireSignIn();
      }
    } catch {
      requireSignIn();
    } finally {
      if (codeRef.current) codeRef.current.value = "";
      pendingRef.current = false;
      setPending(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 py-8">
      <h1 className="text-2xl font-semibold">Autenticação em duas etapas</h1>
      {!outcome && !enrollment && (
        <button
          className="min-h-11 rounded-lg bg-emerald-800 px-4 py-2 text-white enabled:hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={pending}
          onClick={() => void start()}
          ref={setupButtonRef}
          type="button"
        >
          Configurar ou confirmar
        </button>
      )}
      {enrollment && (
        <form
          className="space-y-4"
          method="post"
          onSubmit={(event) => {
            event.preventDefault();
            void verify();
          }}
        >
          {enrollment.qrCode && (
            <>
              <p>Escaneie o código QR no aplicativo autenticador.</p>
              <Image
                unoptimized
                alt="Código QR para o aplicativo autenticador"
                src={enrollment.qrCode}
                width={180}
                height={180}
              />
            </>
          )}
          {enrollment.secret && (
            <details>
              <summary>Chave de configuração manual</summary>
              <code className="break-all">{enrollment.secret}</code>
            </details>
          )}
          <label className="block" htmlFor="totp-code">
            Código de seis dígitos do aplicativo autenticador
          </label>
          <input
            autoComplete="one-time-code"
            className="block rounded-lg border border-slate-400 px-3 py-2"
            id="totp-code"
            inputMode="numeric"
            maxLength={6}
            pattern="[0-9]{6}"
            ref={codeRef}
            required
          />
          <button
            className="min-h-11 rounded-lg bg-emerald-800 px-4 py-2 text-white enabled:hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={pending}
            type="submit"
          >
            Confirmar código
          </button>
          <button
            className="min-h-11 rounded-lg border border-slate-500 px-4 py-2 text-slate-800 enabled:hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={pending}
            onClick={() => void cancelEnrollment()}
            type="button"
          >
            Cancelar configuração
          </button>
        </form>
      )}
      <p role="status">{notice}</p>
      {outcome && (
        <a
          className="block text-emerald-800 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          href={outcome === "sign-in" ? "/" : "/workspace"}
          ref={nextActionRef}
        >
          {outcome === "sign-in" ? "Entrar novamente" : "Voltar à conta"}
        </a>
      )}
    </main>
  );
}
