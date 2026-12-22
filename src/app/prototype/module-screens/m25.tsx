"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select } from "../../../components/ui/fields";

type Scope = "all" | "unit-a" | "unit-b";
type Period = "current" | "previous";
type View = "overview" | "ties" | "schedule" | "approval";

type Aggregate = {
  ties: number;
  pendingReview: number;
  schedules: number;
  absences: number;
};

const aggregates: Record<Period, Record<Scope, Aggregate>> = {
  current: {
    all: { ties: 12, pendingReview: 3, schedules: 4, absences: 2 },
    "unit-a": { ties: 7, pendingReview: 2, schedules: 2, absences: 1 },
    "unit-b": { ties: 5, pendingReview: 1, schedules: 2, absences: 1 },
  },
  previous: {
    all: { ties: 10, pendingReview: 1, schedules: 3, absences: 1 },
    "unit-a": { ties: 6, pendingReview: 1, schedules: 2, absences: 0 },
    "unit-b": { ties: 4, pendingReview: 0, schedules: 1, absences: 1 },
  },
};

const views: ReadonlyArray<{ id: View; label: string }> = [
  { id: "overview", label: "Visão geral" },
  { id: "ties", label: "Vínculos e lotação" },
  { id: "schedule", label: "Jornada e ausências" },
  { id: "approval", label: "Homologação" },
];

const scopes: ReadonlyArray<{ id: Scope; label: string }> = [
  { id: "all", label: "Todas as unidades fictícias" },
  { id: "unit-a", label: "Unidade fictícia A" },
  { id: "unit-b", label: "Unidade fictícia B" },
];

function MetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-medium text-slate-600">{label}</h3>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-950">
        {value}
      </p>
      <p className="mt-1 text-xs leading-5 text-slate-600">{detail}</p>
    </article>
  );
}

function AggregateComparison({ scope }: { scope: Scope }) {
  const current = aggregates.current[scope];
  const previous = aggregates.previous[scope];
  const rows: ReadonlyArray<{
    id: keyof Aggregate;
    label: string;
  }> = [
    { id: "ties", label: "Vínculos" },
    { id: "pendingReview", label: "Revisões pendentes" },
    { id: "schedules", label: "Jornadas em análise" },
    { id: "absences", label: "Ausências" },
  ];

  return (
    <div
      aria-label="Comparação fictícia entre os períodos atual e anterior"
      className="rounded-2xl border border-slate-200 bg-white p-5"
      role="img"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">
            Comparação por período
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Contagens agregadas para o escopo selecionado
          </p>
        </div>
        <div aria-hidden="true" className="flex gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-700" />
            Atual
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" />
            Anterior
          </span>
        </div>
      </div>
      <div className="mt-5 space-y-4">
        {rows.map(({ id, label }) => {
          const max = Math.max(current[id], previous[id], 1);
          return (
            <div className="grid gap-2 sm:grid-cols-[10rem_1fr]" key={id}>
              <p className="self-center text-sm font-medium text-slate-700">
                {label}
              </p>
              <div className="space-y-1.5">
                {(
                  [
                    ["Atual", current[id], "bg-emerald-700"],
                    ["Anterior", previous[id], "bg-slate-400"],
                  ] as const
                ).map(([periodLabel, value, colorClass]) => (
                  <div
                    className="flex items-center gap-2"
                    key={`${id}-${periodLabel}`}
                  >
                    <div
                      aria-hidden="true"
                      className="h-2.5 min-w-1 flex-1 overflow-hidden rounded-full bg-slate-100"
                    >
                      <div
                        className={`h-full rounded-full ${colorClass}`}
                        style={{ width: `${(value / max) * 100}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-xs tabular-nums text-slate-600">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function M25PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [view, setView] = useState<View>("overview");
  const [scope, setScope] = useState<Scope>("all");
  const [period, setPeriod] = useState<Period>("current");
  const [notice, setNotice] = useState("");
  const aggregate = useMemo(() => aggregates[period][scope], [period, scope]);

  function resetFilters() {
    setScope("all");
    setPeriod("current");
    setNotice("Filtros da demonstração reiniciados; nenhum dado foi salvo.");
  }

  return (
    <section aria-labelledby="m25-title" className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1 className="mt-1 text-2xl font-semibold" id="m25-title">
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Visão agregada demonstrativa de vínculos funcionais, lotação,
            jornada e pendências de homologação.
          </p>
        </div>
        <Button
          variant="custom"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          onClick={resetFilters}
          type="button"
        >
          Limpar filtros
        </Button>
      </header>

      <div
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-semibold">Somente números fictícios e agregados</p>
        <p className="mt-1 leading-6">
          Esta demonstração não exibe nem coleta dados de funcionários. Os
          números não representam a equipe, unidades ou operações reais. Não há
          conexão com API, banco ou armazenamento; não informe dados pessoais.
        </p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-800"
            htmlFor="m25-scope"
          >
            Escopo demonstrativo
          </label>
          <Select
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
            id="m25-scope"
            onChange={(event) => setScope(event.target.value as Scope)}
            value={scope}
          >
            {scopes.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-800"
            htmlFor="m25-period"
          >
            Período demonstrativo
          </label>
          <Select
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
            id="m25-period"
            onChange={(event) => setPeriod(event.target.value as Period)}
            value={period}
          >
            <option value="current">Período fictício atual</option>
            <option value="previous">Período fictício anterior</option>
          </Select>
        </div>
        <p aria-live="polite" className="text-sm text-slate-600">
          {scope === "all"
            ? "Visão agregada de demonstração"
            : "Recorte de uma unidade fictícia"}
        </p>
      </div>

      <nav
        aria-label="Telas demonstrativas de RH"
        className="flex flex-wrap gap-2"
      >
        {views.map((item) => (
          <Button
            variant="custom"
            aria-current={view === item.id ? "page" : undefined}
            className={`rounded-lg border px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${view === item.id ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
            key={item.id}
            onClick={() => {
              setView(item.id);
              setNotice("");
            }}
            type="button"
          >
            {item.label}
          </Button>
        ))}
      </nav>

      {notice && (
        <p
          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950"
          role="status"
        >
          {notice}
        </p>
      )}

      {view === "overview" && (
        <section aria-labelledby="m25-overview-heading" className="space-y-4">
          <h3
            className="font-semibold text-slate-900"
            id="m25-overview-heading"
          >
            Indicadores agregados fictícios
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Vínculos de demonstração"
              value={aggregate.ties}
              detail="Não são vínculos funcionais reais"
            />
            <MetricCard
              label="Revisões pendentes (simulação)"
              value={aggregate.pendingReview}
              detail="Aprovações ainda não foram definidas"
            />
            <MetricCard
              label="Jornadas em análise (simulação)"
              value={aggregate.schedules}
              detail="Escalas e regras não estão homologadas"
            />
            <MetricCard
              label="Ausências (simulação)"
              value={aggregate.absences}
              detail="Sem motivo, pessoa ou evento individual"
            />
          </div>
          <AggregateComparison scope={scope} />
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold">Resumo por categoria fictícia</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-medium">Vínculo e função</p>
                <p className="mt-1 text-sm text-slate-600">
                  Categorias e efeitos aguardam definição institucional.
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-medium">Unidade e jornada</p>
                <p className="mt-1 text-sm text-slate-600">
                  Valores agregados desta tela são exemplos locais, não escala
                  nem lotação real.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {view === "ties" && (
        <section className="space-y-4" aria-labelledby="m25-ties-heading">
          <h3 className="font-semibold text-slate-900" id="m25-ties-heading">
            Vínculos funcionais e lotação — proposta
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <MetricCard
              label="Registros funcionais de demonstração"
              value={aggregate.ties}
              detail="Contagem fictícia, sem nomes ou identificadores"
            />
            <MetricCard
              label="Itens aguardando revisão (simulação)"
              value={aggregate.pendingReview}
              detail="A alçada de aprovação depende de homologação"
            />
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="font-medium">Campos ainda candidatos</h4>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">
              <li>Unidade de referência e função institucional.</li>
              <li>Tipo, início, alteração e encerramento de vínculo.</li>
              <li>
                Autoria, histórico, retenção e responsabilidade de revisão.
              </li>
            </ul>
            <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
              Função institucional não equivale a papel, grupo ou permissão do
              SIGS. Contas, MFA e acessos pertencem ao M01.
            </p>
          </div>
        </section>
      )}

      {view === "schedule" && (
        <section className="space-y-4" aria-labelledby="m25-schedule-heading">
          <h3
            className="font-semibold text-slate-900"
            id="m25-schedule-heading"
          >
            Jornada e ausências — proposta
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <MetricCard
              label="Jornadas em análise (simulação)"
              value={aggregate.schedules}
              detail="Sem horários ou escalas individualizadas"
            />
            <MetricCard
              label="Ausências (simulação)"
              value={aggregate.absences}
              detail="Sem motivo ou dado de saúde"
            />
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="font-medium">
              Decisões necessárias antes de operar
            </h4>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">
              <li>Política de jornada, escalas, feriados e fuso horário.</li>
              <li>Tipos de ausência e aprovação institucional.</li>
              <li>Retenção e auditoria de alterações.</li>
              <li>Separação de qualquer documento ou informação clínica.</li>
            </ul>
          </div>
        </section>
      )}

      {view === "approval" && (
        <section className="space-y-4" aria-labelledby="m25-approval-heading">
          <h3
            className="font-semibold text-slate-900"
            id="m25-approval-heading"
          >
            Homologação e bloqueios
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              ["D00-21", "Escopo, campos e finalidade de RH"],
              ["M01", "Papel, autenticação e concessão de acesso"],
              ["Privacidade", "Retenção, documentos e acesso aos dados"],
              ["Operação", "Aprovação de vínculo, jornada e ausências"],
            ].map(([id, label]) => (
              <li
                className="rounded-xl border border-amber-200 bg-amber-50 p-4"
                key={id}
              >
                <p className="font-semibold text-amber-950">{id}</p>
                <p className="mt-1 text-sm text-amber-900">{label}</p>
                <p className="mt-2 text-xs font-medium text-amber-800">
                  Pendente · nenhuma ação habilitada
                </p>
              </li>
            ))}
          </ul>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h4 className="font-medium">Limites do protótipo</h4>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              A tela não cadastra funcionários, cria contratos, controla ponto,
              aprova ausências, armazena documentos nem libera ou revoga
              credenciais. Esses processos dependem de requisitos aprovados,
              backend, testes e homologação institucional.
            </p>
          </div>
        </section>
      )}

      <footer className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-600">
        {module.notice ??
          "Protótipo sem backend ou persistência. Todos os números são fictícios e agregados."}
        <span className="mt-1 block">
          Filtros e navegação alteram somente o estado local desta página; nada
          é enviado ou armazenado.
        </span>
      </footer>
    </section>
  );
}
