"use client";

import { useEffect, useRef, useState } from "react";
import {
  isRecoveryPassword,
  maximumRecoveryPasswordBytes,
  minimumRecoveryPasswordLength,
} from "../../lib/auth/password-policy";

export function UpdatePasswordForm() {
  const codeRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmationRef = useRef<HTMLInputElement>(null);
  const returnLinkRef = useRef<HTMLAnchorElement>(null);
  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [terminal, setTerminal] = useState(false);
  const [mfaFactors, setMfaFactors] = useState<
    Array<{ id: string; label: string }>
  >([]);
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [mfaVerified, setMfaVerified] = useState(false);
  const [factorId, setFactorId] = useState("");
  const [focusPasswordOnRetry, setFocusPasswordOnRetry] = useState(false);
  const [focusCodeOnRetry, setFocusCodeOnRetry] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadRecoveryStatus() {
      try {
        const response = await fetch("/api/auth/recovery/mfa/status", {
          method: "GET",
          mode: "same-origin",
          cache: "no-store",
          redirect: "error",
        });
        const result = await response.json();
        if (
          !response.ok ||
          result?.ok !== true ||
          !Array.isArray(result.mfaFactors) ||
          !result.mfaFactors.every(
            (factor: unknown) =>
              typeof factor === "object" &&
              factor !== null &&
              "id" in factor &&
              typeof factor.id === "string" &&
              "label" in factor &&
              typeof factor.label === "string",
          )
        )
          throw new Error();
        if (!active) return;
        const factors = result.mfaFactors as Array<{
          id: string;
          label: string;
        }>;
        setMfaFactors(factors);
        setFactorId(factors[0]?.id ?? "");
        setMfaVerified(factors.length === 0);
        setStatusLoaded(true);
      } catch {
        if (!active) return;
        setTerminal(true);
        setNotice(
          "Não foi possível validar a recuperação. Solicite um novo link.",
        );
      }
    }
    void loadRecoveryStatus();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (terminal) returnLinkRef.current?.focus();
  }, [terminal]);

  useEffect(() => {
    if (statusLoaded && !terminal && !mfaVerified) codeRef.current?.focus();
  }, [mfaVerified, statusLoaded, terminal]);

  useEffect(() => {
    if (focusPasswordOnRetry && !terminal && mfaVerified) {
      passwordRef.current?.focus();
      setFocusPasswordOnRetry(false);
    }
  }, [focusPasswordOnRetry, mfaVerified, terminal]);

  useEffect(() => {
    if (focusCodeOnRetry && !terminal && !mfaVerified) {
      codeRef.current?.focus();
      setFocusCodeOnRetry(false);
    }
  }, [focusCodeOnRetry, mfaVerified, terminal]);

  async function verifyMfa(code: string) {
    if (pendingRef.current || !factorId || !/^[0-9]{6}$/.test(code)) return;
    pendingRef.current = true;
    setPending(true);
    setNotice("Confirmando o código…");
    try {
      const response = await fetch("/api/auth/recovery/mfa/challenge", {
        method: "POST",
        mode: "same-origin",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ factorId, code }),
      });
      if (response.ok) {
        setMfaVerified(true);
        setNotice("Verificação confirmada. Agora defina a nova senha.");
        setFocusPasswordOnRetry(true);
      } else if (response.status === 403 || response.status === 429) {
        setNotice(
          response.status === 429
            ? "Muitas tentativas. Aguarde antes de tentar novamente."
            : "Código inválido ou expirado. Tente o próximo código.",
        );
        setFocusCodeOnRetry(true);
      } else if (response.status === 503) {
        setNotice("Não foi possível confirmar o código. Tente novamente.");
        setFocusCodeOnRetry(true);
      } else {
        setTerminal(true);
        setNotice(
          "Não foi possível concluir a recuperação. Solicite um novo link.",
        );
      }
    } catch {
      setTerminal(true);
      setNotice(
        "Não foi possível confirmar a verificação. Solicite um novo link.",
      );
    } finally {
      if (codeRef.current) codeRef.current.value = "";
      pendingRef.current = false;
      setPending(false);
    }
  }

  async function updatePassword() {
    if (pendingRef.current) return;
    const password = passwordRef.current?.value;
    if (!isRecoveryPassword(password)) {
      setNotice("Confira o comprimento da nova senha.");
      passwordRef.current?.focus();
      return;
    }
    if (password !== confirmationRef.current?.value) {
      setNotice("As senhas informadas não coincidem.");
      confirmationRef.current?.focus();
      return;
    }
    pendingRef.current = true;
    setPending(true);
    setNotice("Salvando…");
    try {
      const response = await fetch("/api/auth/update-password", {
        method: "POST",
        mode: "same-origin",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (
        response.status === 401 ||
        response.status === 403 ||
        response.status === 409
      ) {
        setTerminal(true);
        setNotice(
          "Não foi possível concluir a recuperação. Volte ao início e solicite um novo link.",
        );
      } else if (response.ok) {
        setTerminal(true);
        setNotice("Senha alterada. Entre com sua nova senha.");
      } else {
        setNotice(
          "Não foi possível alterar a senha. Confira os requisitos e tente novamente.",
        );
        setFocusPasswordOnRetry(true);
      }
    } catch {
      setTerminal(true);
      setNotice(
        "Ainda não foi possível confirmar o resultado. Tente entrar ou solicite nova recuperação.",
      );
    } finally {
      if (passwordRef.current) passwordRef.current.value = "";
      if (confirmationRef.current) confirmationRef.current.value = "";
      pendingRef.current = false;
      setPending(false);
    }
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-950 focus-visible:outline-2 focus-visible:outline-emerald-700";

  return (
    <main className="min-h-screen bg-[#f3f7f4] px-4 py-8 text-slate-900 sm:py-16">
      <div className="mx-auto max-w-md rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-semibold">Redefinir senha</h1>
        <p
          aria-live="polite"
          className={notice ? "mt-6 text-sm text-slate-700" : "sr-only"}
          role="status"
        >
          {notice}
        </p>
        {!terminal && !statusLoaded && (
          <p className="mt-6 text-sm text-slate-700">
            Validando o link de recuperação…
          </p>
        )}
        {!terminal && statusLoaded && !mfaVerified && (
          <form
            method="post"
            className="mt-6 space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              void verifyMfa(codeRef.current?.value ?? "");
            }}
          >
            <p className="text-sm text-slate-700">
              Confirme sua identidade com o código do aplicativo autenticador.
            </p>
            {mfaFactors.length > 1 && (
              <>
                <label className="block font-medium" htmlFor="mfa-factor">
                  Aplicativo autenticador
                </label>
                <select
                  className={inputClass}
                  id="mfa-factor"
                  value={factorId}
                  onChange={(event) => setFactorId(event.target.value)}
                >
                  {mfaFactors.map((factor) => (
                    <option key={factor.id} value={factor.id}>
                      {factor.label}
                    </option>
                  ))}
                </select>
              </>
            )}
            <label className="block font-medium" htmlFor="mfa-code">
              Código de seis dígitos
            </label>
            <input
              autoComplete="one-time-code"
              className={inputClass}
              id="mfa-code"
              inputMode="numeric"
              maxLength={6}
              pattern="[0-9]{6}"
              ref={codeRef}
              required
            />
            <button
              className="min-h-12 rounded-xl bg-[#0b5d47] px-4 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              type="submit"
              disabled={pending}
            >
              Confirmar código
            </button>
          </form>
        )}
        {!terminal && statusLoaded && mfaVerified && (
          <>
            <p className="mt-2 text-sm text-slate-600" id="password-policy">
              Use ao menos {minimumRecoveryPasswordLength} caracteres, até{" "}
              {maximumRecoveryPasswordBytes} bytes.
            </p>
            <form
              method="post"
              className="mt-6 space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                void updatePassword();
              }}
            >
              <label className="block font-medium" htmlFor="new-password">
                Nova senha
              </label>
              <input
                className={inputClass}
                id="new-password"
                aria-describedby="password-policy"
                type="password"
                autoComplete="new-password"
                required
                ref={passwordRef}
              />
              <label className="block font-medium" htmlFor="confirm-password">
                Confirme a nova senha
              </label>
              <input
                className={inputClass}
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                ref={confirmationRef}
              />
              <button
                className="min-h-12 rounded-xl bg-[#0b5d47] px-4 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                type="submit"
                disabled={pending}
              >
                Salvar nova senha
              </button>
            </form>
          </>
        )}
        <a
          className="mt-4 inline-block text-sm font-medium text-emerald-800 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          href="/"
          ref={returnLinkRef}
        >
          Voltar para entrar
        </a>
      </div>
    </main>
  );
}
