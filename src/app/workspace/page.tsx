import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthRedirectOrigin } from "../../lib/auth/redirects";
import { isApprovedSyntheticUser } from "../../lib/auth/synthetic-user";
import { getCspDeploymentTarget } from "../../lib/security/csp";
import { createSupabaseServerComponentClient } from "../../lib/supabase/server";
import { LogoutButton } from "./logout-button";

export const instant = false;

export default async function WorkspacePage() {
  await connection();
  let access: "denied" | "allowed" | "challenge" = "denied";
  let needsMfaSetup = false;
  let mfaVerified = false;
  let sessionExpired = false;
  try {
    getAuthRedirectOrigin(
      getCspDeploymentTarget(process.env.NODE_ENV, process.env.VERCEL_ENV),
      process.env,
    );
    const client = await createSupabaseServerComponentClient();
    const { data, error } = await client.auth.getUser();
    sessionExpired = error?.code === "session_not_found";
    if (!error && isApprovedSyntheticUser(data.user?.id)) {
      const assurance = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      const currentLevel = assurance.data?.currentLevel;
      const nextLevel = assurance.data?.nextLevel;
      if (
        !assurance.error &&
        (currentLevel === "aal1" || currentLevel === "aal2") &&
        (nextLevel === "aal1" || nextLevel === "aal2")
      ) {
        needsMfaSetup = currentLevel === "aal1" && nextLevel === "aal1";
        mfaVerified = currentLevel === "aal2";
        access =
          currentLevel === "aal1" && nextLevel === "aal2"
            ? "challenge"
            : "allowed";
      }
    }
  } catch {
    access = "denied";
  }
  if (access === "challenge") redirect("/mfa");
  if (access !== "allowed")
    redirect(sessionExpired ? "/?session=expired" : "/");
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">
          Amigos Solidários · SIGS
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          Seu acesso ao sistema
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-700">
          Confira a situação da sua conta e as etapas necessárias para acessar
          os módulos institucionais.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <section
          aria-labelledby="institutional-access-heading"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-6"
        >
          <p className="text-sm font-semibold text-amber-900">
            Conta autenticada
          </p>
          <h2
            id="institutional-access-heading"
            className="mt-2 text-xl font-semibold text-slate-950"
          >
            Acesso institucional ainda não liberado
          </h2>
          <p className="mt-3 leading-7 text-slate-800">
            Sua sessão está ativa, mas esta conta ainda não tem autorização para
            consultar ou alterar dados da instituição. O acesso aos módulos
            depende de um perfil aprovado e do vínculo correto com uma unidade.
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-700">
            Até essa liberação, nenhum dado de beneficiários, atendimentos ou
            unidades é exibido nesta tela.
          </p>
        </section>

        <section
          aria-labelledby="account-security-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold text-emerald-800">
            Segurança da conta
          </p>
          <h2
            id="account-security-heading"
            className="mt-2 text-xl font-semibold text-slate-950"
          >
            Autenticação em duas etapas
          </h2>
          {needsMfaSetup ? (
            <>
              <p className="mt-3 leading-7 text-slate-700">
                Ainda não configurada nesta conta de acesso técnico.
              </p>
              <Link
                className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-emerald-800 px-4 py-2 font-medium text-white hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                href="/mfa"
              >
                Configurar autenticação em duas etapas
              </Link>
            </>
          ) : (
            <p className="mt-3 leading-7 text-slate-700">
              {mfaVerified
                ? "Autenticação em duas etapas confirmada para esta sessão."
                : "A camada de segurança da sessão foi verificada."}
            </p>
          )}
        </section>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          Se você deveria ter acesso institucional, solicite ao responsável
          autorizado que valide seu perfil e sua unidade.
        </p>
        <LogoutButton />
      </div>
    </main>
  );
}
