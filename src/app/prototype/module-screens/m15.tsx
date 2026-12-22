"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { TextInput } from "../../../components/ui/fields";

type QueueFilter = "todas" | "pendentes" | "agenda";

export function M15PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [screen, setScreen] = useState(module.screens[0] ?? "Visão geral");
  const [filter, setFilter] = useState<QueueFilter>("todas");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(module.records[0]?.id ?? "");
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState("");

  const visits = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return module.records.filter((record) => {
      const status = record.values.status ?? "";
      const matchesFilter =
        filter === "todas" ||
        (filter === "pendentes" && /aguardando|pendente/i.test(status)) ||
        (filter === "agenda" && /agenda|designa/i.test(status));
      const matchesQuery =
        normalizedQuery.length === 0 ||
        Object.values(record.values).some((value) =>
          value.toLocaleLowerCase("pt-BR").includes(normalizedQuery),
        );
      return matchesFilter && matchesQuery;
    });
  }, [filter, module.records, query]);

  const selectedVisit =
    visits.find((record) => record.id === selectedId) ?? visits[0];

  useEffect(() => {
    if (selectedId && !visits.some((record) => record.id === selectedId)) {
      setSelectedId(visits[0]?.id ?? "");
    }
  }, [selectedId, visits]);

  const flow = useMemo(
    () =>
      module.flow.length
        ? module.flow
        : ["Solicitação demonstrativa", "Revisão dos gates", "Encerrar prévia"],
    [module.flow],
  );

  useEffect(() => {
    if (step >= flow.length) setStep(Math.max(0, flow.length - 1));
  }, [flow.length, step]);

  function chooseScreen(name: string) {
    setScreen(name);
    setNotice("Prévia local: nenhuma solicitação ou agenda real foi alterada.");
  }

  return (
    <main className="min-h-screen bg-[#f4f7f5] text-slate-900">
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-950">
        DEMONSTRAÇÃO M15 — dados sintéticos, sem endereço real, GPS, API ou
        persistência. Não informe dados pessoais.
      </div>

      <div className="mx-auto max-w-7xl px-5 py-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-800">
              {module.group} · {module.id}
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              {module.name}
            </h1>
            <p className="mt-2 max-w-3xl text-slate-600">
              Agenda e acompanhamento logístico demonstrativos. O fechamento
              desta tela não representa atendimento clínico ou alta.
            </p>
          </div>
          <span className="rounded-full border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-900">
            Candidato · operação bloqueada
          </span>
        </header>

        <section
          aria-label="Indicadores sintéticos"
          className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {[
            ["Solicitações de exemplo", String(module.records.length)],
            ["Endereços expostos", "0"],
            ["Integrações ativas", "0"],
            ["Aprovação institucional", "Pendente"],
          ].map(([label, value]) => (
            <article
              className="rounded-2xl border border-slate-200 bg-white p-5"
              key={label}
            >
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-xl font-semibold">{value}</p>
              <p className="mt-1 text-xs text-slate-500">Apenas demonstração</p>
            </article>
          ))}
        </section>

        <nav
          aria-label="Telas do módulo Home Care"
          className="mt-8 flex gap-2 overflow-x-auto border-b border-slate-200"
        >
          {module.screens.map((name) => (
            <Button
              variant="custom"
              aria-current={screen === name ? "page" : undefined}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${screen === name ? "border-emerald-700 text-emerald-800" : "border-transparent text-slate-600 hover:text-slate-900"}`}
              key={name}
              onClick={() => chooseScreen(name)}
              type="button"
            >
              {name}
            </Button>
          ))}
        </nav>

        {notice && (
          <p
            aria-live="polite"
            className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
            role="status"
          >
            {notice}
          </p>
        )}

        {screen === module.screens[0] || screen === "Agenda e designação" ? (
          <section className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
            <div className="rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">Fila domiciliar sintética</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Identificadores e regiões abaixo são fictícios e não
                      indicam locais reais.
                    </p>
                  </div>
                  <label className="sr-only" htmlFor="m15-search">
                    Pesquisar exemplos
                  </label>
                  <TextInput
                    className="w-full text-sm sm:max-w-xs"
                    id="m15-search"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Pesquisar exemplos"
                    type="search"
                    value={query}
                  />
                </div>
                <fieldset className="mt-4 flex flex-wrap gap-2">
                  <legend className="sr-only">
                    Filtrar fila demonstrativa
                  </legend>
                  {(
                    [
                      ["todas", "Todas"],
                      ["pendentes", "Pendentes"],
                      ["agenda", "Agenda/designação"],
                    ] as const
                  ).map(([value, label]) => (
                    <Button
                      variant="custom"
                      aria-pressed={filter === value}
                      className={`rounded-full border px-3 py-1.5 text-sm ${filter === value ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
                      key={value}
                      onClick={() => setFilter(value)}
                      type="button"
                    >
                      {label}
                    </Button>
                  ))}
                </fieldset>
              </div>

              <ul
                aria-label="Solicitações domiciliares fictícias"
                className="divide-y divide-slate-100"
              >
                {visits.map((visit) => (
                  <li key={visit.id}>
                    <Button
                      variant="custom"
                      aria-pressed={selectedVisit?.id === visit.id}
                      className={`w-full p-5 text-left transition hover:bg-slate-50 ${selectedVisit?.id === visit.id ? "bg-emerald-50" : "bg-white"}`}
                      onClick={() => setSelectedId(visit.id)}
                      type="button"
                    >
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold">
                          {visit.values.request ?? "Solicitação fictícia"}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                          {visit.values.status ?? "Etapa demonstrativa"}
                        </span>
                      </span>
                      <span className="mt-2 block text-sm text-slate-600">
                        {visit.values.location ??
                          "Região fictícia · sem endereço"}
                      </span>
                    </Button>
                  </li>
                ))}
                {visits.length === 0 && (
                  <li className="flex flex-col items-center gap-3 p-8 text-center text-sm text-slate-600">
                    <p>Nenhum exemplo corresponde à busca e aos filtros.</p>
                    <Button
                      variant="custom"
                      className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-700 hover:bg-slate-50"
                      onClick={() => {
                        setQuery("");
                        setFilter("todas");
                      }}
                      type="button"
                    >
                      Limpar busca e filtros
                    </Button>
                  </li>
                )}
              </ul>
              <p
                aria-live="polite"
                className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500"
              >
                {visits.length} exemplos visíveis · nenhum registro real
              </p>
            </div>

            <aside className="space-y-5">
              <section
                aria-labelledby="m15-detail-title"
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <h2 className="font-semibold" id="m15-detail-title">
                  Resumo da seleção
                </h2>
                {selectedVisit ? (
                  <dl className="mt-4 space-y-3 text-sm">
                    <div>
                      <dt className="text-slate-500">Solicitação</dt>
                      <dd className="font-medium">
                        {selectedVisit.values.request ?? "Exemplo fictício"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Localização</dt>
                      <dd className="font-medium">
                        {selectedVisit.values.location ??
                          "Região fictícia · sem endereço"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Situação demonstrativa</dt>
                      <dd className="font-medium">
                        {selectedVisit.values.status ?? "Pendente de definição"}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">
                    Selecione um exemplo na fila.
                  </p>
                )}
                <Button
                  variant="custom"
                  className="mt-5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  onClick={() =>
                    setNotice(
                      "Designação bloqueada: exige vínculo profissional ativo, perfil autorizado e aprovação institucional. Nenhuma atribuição foi feita.",
                    )
                  }
                  type="button"
                >
                  Simular revisão de designação
                </Button>
              </section>

              <section
                aria-labelledby="m15-gates-title"
                className="rounded-2xl border border-amber-200 bg-amber-50 p-5"
              >
                <h2
                  className="font-semibold text-amber-950"
                  id="m15-gates-title"
                >
                  Gates de uso institucional
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-amber-950">
                  <li>
                    Profissional: vínculo funcional ativo e perfil compatível
                    precisam ser verificados.
                  </li>
                  <li>
                    Acesso a endereço: finalidade, alçada, escopo e auditoria
                    aguardam homologação.
                  </li>
                  <li>
                    Agenda e operação externa: regras institucionais e
                    integração com M16 pendentes.
                  </li>
                  <li>
                    Registro clínico: permanece segregado nos módulos
                    profissionais autorizados.
                  </li>
                </ul>
              </section>
            </aside>
          </section>
        ) : (
          <section className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">{screen}</h2>
              <p className="mt-1 text-sm text-slate-500">
                Fluxo demonstrativo — nenhuma ação operacional disponível.
              </p>
              <ol
                aria-label="Etapas do fluxo Home Care"
                className="mt-5 space-y-3"
              >
                {flow.map((item, index) => (
                  <li key={item}>
                    <Button
                      variant="custom"
                      aria-current={step === index ? "step" : undefined}
                      className={`w-full rounded-xl border p-4 text-left ${step === index ? "border-emerald-300 bg-emerald-50" : "border-slate-200 hover:bg-slate-50"}`}
                      onClick={() => setStep(index)}
                      type="button"
                    >
                      <span className="block text-xs font-semibold text-slate-500">
                        ETAPA {index + 1}
                      </span>
                      <span className="mt-1 block font-medium">{item}</span>
                    </Button>
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button
                  variant="custom"
                  className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={step >= flow.length - 1}
                  onClick={() =>
                    setStep((current) => Math.min(current + 1, flow.length - 1))
                  }
                  type="button"
                >
                  Avançar etapa demonstrativa
                </Button>
                <Button
                  variant="custom"
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
                  onClick={() => setStep(0)}
                  type="button"
                >
                  Reiniciar prévia
                </Button>
              </div>
            </div>
            <aside className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h2 className="font-semibold text-amber-950">
                Sem conexão operacional
              </h2>
              <p className="mt-3 text-sm leading-6 text-amber-950">
                {module.notice ??
                  "Agenda, localização, designação profissional e tratamento de ocorrências aguardam homologação institucional."}
              </p>
              <p className="mt-4 border-t border-amber-200 pt-4 text-xs text-amber-900">
                Não há GPS, mapa, geocodificação, endereço, envio, gravação ou
                mudança de status real nesta prévia.
              </p>
            </aside>
          </section>
        )}
      </div>
    </main>
  );
}
