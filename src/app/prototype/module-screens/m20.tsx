"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";

export function M20PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [showFlow, setShowFlow] = useState(true);
  const [notice, setNotice] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stageFilter, setStageFilter] = useState("all");

  const visibleRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return module.records.filter((record) => {
      const matchesQuery = Object.values(record.values)
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedQuery);
      const matchesStage =
        stageFilter === "all" || record.values.stage === stageFilter;
      return matchesQuery && matchesStage;
    });
  }, [module.records, query, stageFilter]);
  const selectedRecord = visibleRecords.find(
    (record) => record.id === selectedId,
  );

  useEffect(() => {
    if (
      selectedId &&
      !visibleRecords.some((record) => record.id === selectedId)
    ) {
      setSelectedId(null);
    }
  }, [selectedId, visibleRecords]);

  return (
    <section aria-labelledby="m20-screen-title" className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1 className="mt-1 text-2xl font-semibold" id="m20-screen-title">
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          {module.description}
        </p>
      </header>

      <aside
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        role="note"
      >
        <h3 className="font-semibold">
          Protótipo candidato — sem operação real
        </h3>
        <p className="mt-1 leading-6">{module.notice}</p>
      </aside>

      <section
        aria-label="Indicadores demonstrativos"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {module.metrics.map((metric) => (
          <article
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={metric.label}
          >
            <h3 className="text-sm font-medium text-slate-600">
              {metric.label}
            </h3>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {metric.value}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {metric.note}
            </p>
          </article>
        ))}
      </section>

      <section
        aria-labelledby="m20-records-title"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <h3 className="font-semibold" id="m20-records-title">
            Exemplos totalmente fictícios
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            A pesquisa filtra apenas os exemplos incluídos nesta tela.
          </p>
          <label
            className="mt-4 block text-sm font-medium text-slate-700"
            htmlFor="m20-demo-search"
          >
            Pesquisar exemplos
          </label>
          <input
            autoComplete="off"
            className="mt-1 w-full max-w-xl rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            id="m20-demo-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Categoria ou etapa demonstrativa"
            type="search"
            value={query}
          />
          <label
            className="mt-4 block text-sm font-medium text-slate-700"
            htmlFor="m20-stage-filter"
          >
            Filtrar por etapa demonstrativa
          </label>
          <select
            className="mt-1 w-full max-w-xl rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            id="m20-stage-filter"
            onChange={(event) => setStageFilter(event.target.value)}
            value={stageFilter}
          >
            <option value="all">Todas as etapas</option>
            {[
              ...new Set(module.records.map((record) => record.values.stage)),
            ].map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
          <button
            className="mt-3 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!query && stageFilter === "all"}
            onClick={() => {
              setQuery("");
              setStageFilter("all");
              setSelectedId(null);
              setNotice("");
            }}
            type="button"
          >
            Limpar filtros
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[38rem] text-left text-sm">
            <caption className="sr-only">
              Solicitações sintéticas do protótipo M20
            </caption>
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                {module.columns.map((column) => (
                  <th
                    className="px-4 py-3 font-semibold"
                    key={column.id}
                    scope="col"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRecords.map((record) => (
                <tr key={record.id}>
                  {module.columns.map((column, index) => (
                    <td
                      className={`px-4 py-4 ${index === 0 ? "font-medium text-slate-900" : "text-slate-700"}`}
                      key={column.id}
                      {...(index === 0 ? { role: "rowheader" } : {})}
                    >
                      {index === 0 ? (
                        <button
                          aria-pressed={record.id === selectedId}
                          className="rounded text-left underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                          onClick={() => {
                            setSelectedId(record.id);
                            setNotice("");
                          }}
                          type="button"
                        >
                          {record.values[column.id] ?? "—"}
                        </button>
                      ) : (
                        (record.values[column.id] ?? "—")
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              {visibleRecords.length === 0 && (
                <tr>
                  <td
                    className="px-4 py-10 text-center text-slate-600"
                    colSpan={module.columns.length}
                  >
                    Nenhum exemplo corresponde à pesquisa.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p
          aria-live="polite"
          className="border-t border-slate-100 px-4 py-3 text-sm text-slate-600"
          role="status"
        >
          {visibleRecords.length} de {module.records.length} exemplos fictícios
          visíveis.
        </p>
      </section>

      {selectedRecord && (
        <section
          aria-labelledby="m20-selected-title"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3
                className="font-semibold text-emerald-950"
                id="m20-selected-title"
              >
                Detalhe do exemplo selecionado
              </h3>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                {module.columns.map((column) => (
                  <div key={column.id}>
                    <dt className="font-medium text-emerald-900">
                      {column.label}
                    </dt>
                    <dd className="mt-1 text-emerald-950">
                      {selectedRecord.values[column.id] ?? "—"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <button
              className="rounded-lg border border-emerald-700 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              onClick={() => setSelectedId(null)}
              type="button"
            >
              Fechar detalhe
            </button>
          </div>
          <p className="mt-4 border-t border-emerald-200 pt-3 text-xs leading-5 text-emerald-950">
            Exemplo fictício. Selecionar um item não avalia elegibilidade,
            registra decisão nem reserva ou entrega recurso.
          </p>
        </section>
      )}

      <section
        aria-labelledby="m20-flow-title"
        className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold" id="m20-flow-title">
              Fluxo candidato
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              As etapas são apenas uma visualização do catálogo; nenhuma ação é
              executada.
            </p>
          </div>
          <button
            aria-controls={showFlow ? "m20-candidate-flow" : undefined}
            aria-expanded={showFlow}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            onClick={() => setShowFlow((visible) => !visible)}
            type="button"
          >
            {showFlow ? "Ocultar etapas" : "Mostrar etapas"}
          </button>
        </div>

        {showFlow && (
          <ol
            className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
            id="m20-candidate-flow"
          >
            {module.flow.map((step, index) => (
              <li
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800"
                key={step}
              >
                <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-900">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        )}
      </section>

      {notice && (
        <p
          aria-live="polite"
          className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-950"
          role="status"
        >
          {notice}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {module.actions.map((action) => (
          <button
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            key={action}
            onClick={() =>
              setNotice(
                `${action}: prévia local apenas. Nenhum benefício, avaliação ou reserva foi alterado.`,
              )
            }
            type="button"
          >
            {action} (prévia)
          </button>
        ))}
      </div>
    </section>
  );
}
