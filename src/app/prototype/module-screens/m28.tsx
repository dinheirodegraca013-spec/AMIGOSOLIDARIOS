"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { TextInput } from "../../../components/ui/fields";

export function M28PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [activeScreen, setActiveScreen] = useState(
    module.screens[0] ?? "Visão geral",
  );
  const [query, setQuery] = useState("");
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const currentScreen = module.screens.includes(activeScreen)
    ? activeScreen
    : (module.screens[0] ?? "Visão geral demonstrativa");
  if (activeScreen !== currentScreen) {
    setActiveScreen(currentScreen);
    setExpandedRecordId(null);
  }

  const visibleRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return module.records.filter((record) => {
      const matchesScreen =
        currentScreen === module.screens[0] ||
        (currentScreen.startsWith("Receitas") &&
          record.values.type.startsWith("Recebimento")) ||
        (currentScreen.startsWith("Despesas") &&
          record.values.type.startsWith("Despesa")) ||
        (currentScreen.startsWith("Conciliação") &&
          record.values.type.startsWith("Conciliação")) ||
        (currentScreen.startsWith("Centros de custo") &&
          record.values.control
            .toLocaleLowerCase("pt-BR")
            .includes("centro")) ||
        (currentScreen.startsWith("Prestação de contas") &&
          record.values.type.startsWith("Prestação de contas")) ||
        (currentScreen.startsWith("Fechamento") &&
          record.values.type.startsWith("Fechamento"));
      const matchesQuery =
        !normalizedQuery ||
        Object.values(record.values).some((value) =>
          value.toLocaleLowerCase("pt-BR").includes(normalizedQuery),
        );
      return matchesScreen && matchesQuery;
    });
  }, [currentScreen, module.records, module.screens, query]);

  if (
    expandedRecordId !== null &&
    !visibleRecords.some((record) => record.id === expandedRecordId)
  ) {
    setExpandedRecordId(null);
  }

  return (
    <main className="space-y-6">
      <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
        <p className="text-xs font-semibold uppercase tracking-wide">
          {module.group} · {module.id} · protótipo não operacional
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">{module.name}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6">
              Painel demonstrativo de estrutura. Não há valores, transações ou
              dados financeiros carregados.
            </p>
          </div>
          <span className="rounded-full border border-amber-400 bg-white px-3 py-1 text-sm font-semibold">
            Operação bloqueada
          </span>
        </div>
        <p className="mt-3 text-sm leading-6">{module.notice}</p>
      </section>

      <section
        aria-label="Estado demonstrativo do módulo financeiro"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {module.metrics.map((metric) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={metric.label}
          >
            <p className="text-sm text-slate-600">{metric.label}</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">
              {metric.value}
            </p>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              {metric.note}
            </p>
          </article>
        ))}
      </section>

      <section
        aria-label="Navegação demonstrativa do módulo"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Áreas demonstrativas</legend>
          {module.screens.map((screen) => (
            <Button
              variant="custom"
              aria-pressed={currentScreen === screen}
              className={`rounded-lg border px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${
                currentScreen === screen
                  ? "border-emerald-800 bg-emerald-800 text-white"
                  : "border-slate-300 text-slate-800 hover:bg-slate-50"
              }`}
              key={screen}
              onClick={() => {
                setActiveScreen(screen);
                setExpandedRecordId(null);
              }}
              type="button"
            >
              {screen}
            </Button>
          ))}
        </fieldset>

        <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)] sm:items-end">
          <div>
            <label
              className="mb-1 block text-sm font-medium text-slate-800"
              htmlFor="m28-demo-filter"
            >
              Filtrar áreas demonstrativas
            </label>
            <TextInput
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              id="m28-demo-filter"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setExpandedRecordId(null);
              }}
              aria-describedby="m28-filter-help m28-filter-results"
              placeholder="Buscar nesta demonstração"
            />
            <p className="mt-1 text-xs text-slate-500" id="m28-filter-help">
              A busca filtra apenas os nomes e estados fictícios desta tela.
            </p>
          </div>
          <p
            className="text-sm text-slate-600"
            id="m28-filter-results"
            aria-live="polite"
            role="status"
          >
            {visibleRecords.length} áreas demonstrativas visíveis
          </p>
          <Button
            variant="custom"
            className="min-h-10 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!query && currentScreen === module.screens[0]}
            onClick={() => {
              setQuery("");
              setActiveScreen(module.screens[0] ?? "Visão geral");
              setExpandedRecordId(null);
            }}
            type="button"
          >
            Limpar filtros
          </Button>
        </div>

        <section
          className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          id="m28-demo-areas"
          aria-label="Áreas financeiras demonstrativas"
        >
          {visibleRecords.map((record) => (
            <article
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              key={record.id}
            >
              <h2 className="font-semibold text-slate-950">
                {record.values.type}
              </h2>
              <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                Situação
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {record.values.status}
              </p>
              <Button
                variant="custom"
                aria-expanded={expandedRecordId === record.id}
                aria-controls={`m28-details-${record.id}`}
                aria-label={`${expandedRecordId === record.id ? "Ocultar" : "Ver"} controles de ${record.values.type}`}
                className="mt-4 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                onClick={() =>
                  setExpandedRecordId((current) =>
                    current === record.id ? null : record.id,
                  )
                }
                type="button"
              >
                {expandedRecordId === record.id
                  ? "Ocultar controles"
                  : "Ver controles deste exemplo"}
              </Button>
              <dl
                hidden={expandedRecordId !== record.id}
                className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm"
                id={`m28-details-${record.id}`}
              >
                <div>
                  <dt className="font-medium text-slate-700">
                    Período de exemplo
                  </dt>
                  <dd className="mt-1 text-slate-600">
                    {record.values.period}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-700">
                    Controle a homologar
                  </dt>
                  <dd className="mt-1 text-slate-600">
                    {record.values.control}
                  </dd>
                </div>
                <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-950">
                  Demonstração somente informativa. Nenhum lançamento, pagamento
                  ou saldo é criado.
                </p>
              </dl>
            </article>
          ))}
          {visibleRecords.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-600 sm:col-span-2 xl:col-span-4">
              Nenhuma área demonstrativa corresponde aos filtros.
            </p>
          )}
        </section>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold">Etapas para homologação</h2>
        <p className="mt-1 text-sm text-slate-600">
          Lista informativa; nenhum fluxo financeiro pode ser iniciado nesta
          tela.
        </p>
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {module.flow.map((step, index) => (
            <li className="rounded-xl border border-slate-200 p-4" key={step}>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">
                Etapa {index + 1}
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{step}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-600">
          Sem homologação do D00-20 e aprovação dos controles aplicáveis, este
          painel não registra lançamentos, pagamentos, recebimentos ou
          conciliações.
        </p>
      </section>
    </main>
  );
}
