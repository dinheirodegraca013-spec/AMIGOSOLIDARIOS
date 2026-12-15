import Link from "next/link";
import { prototypeModules } from "@/lib/prototype/modules";

export const metadata = { title: "Protótipo visual | SIGS Amigos Solidários" };

export default function PrototypeHome() {
  const groups = [...new Set(prototypeModules.map((module) => module.group))];
  return (
    <main className="min-h-screen bg-[#f4f7f5] text-slate-900">
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-950">
        DEMONSTRAÇÃO — dados fictícios; sem banco, APIs ou serviços conectados.
        Não insira dados reais. Rascunhos existem só em memória e desaparecem ao
        sair.
      </div>
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-7">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            AMIGOS SOLIDÁRIOS
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            SIGS · Protótipo navegável
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Explore os módulos e seus fluxos demonstrativos.
          </p>
        </div>
        <Link
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
          href="/"
        >
          Voltar ao acesso interno
        </Link>
      </header>
      <section className="mx-auto max-w-7xl px-5 pb-14">
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            ["37", "módulos no escopo"],
            ["Só demonstração", "sem persistência"],
            ["Acesso real", "continua restrito"],
          ].map(([value, label]) => (
            <div
              className="rounded-2xl border border-slate-200 bg-white p-5"
              key={label}
            >
              <p className="text-xl font-semibold">{value}</p>
              <p className="mt-1 text-sm text-slate-600">{label}</p>
            </div>
          ))}
        </div>
        {groups.map((group) => (
          <div className="mb-9" key={group}>
            <h2 className="mb-3 text-lg font-semibold">{group}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {prototypeModules
                .filter((module) => module.group === group)
                .map((module) => (
                  <Link
                    className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                    href={`/prototype/${module.id.toLowerCase()}`}
                    key={module.id}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-emerald-800">
                          {module.id}
                        </p>
                        <h3 className="mt-1 font-semibold group-hover:text-emerald-800">
                          {module.name}
                        </h3>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                        {module.maturity === "base"
                          ? "Base parcial"
                          : module.maturity === "candidate"
                            ? "Candidato"
                            : "Proposto"}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                      {module.description}
                    </p>
                    <p className="mt-4 text-sm font-medium text-emerald-800">
                      Abrir demonstração →
                    </p>
                  </Link>
                ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
