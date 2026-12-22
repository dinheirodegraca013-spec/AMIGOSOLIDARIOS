"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule, PrototypeRecord } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { TextInput } from "../../../components/ui/fields";

type M22View = "overview" | "proposals" | "stock" | "history" | "finance";

const views: ReadonlyArray<{ id: M22View; label: string }> = [
  { id: "overview", label: "Visão geral" },
  { id: "proposals", label: "Propostas" },
  { id: "stock", label: "Recebimento e estoque" },
  { id: "history", label: "Destinação e histórico" },
  { id: "finance", label: "Financeiro" },
];

function searchableText(record: PrototypeRecord) {
  return Object.values(record.values).join(" ").toLocaleLowerCase("pt-BR");
}

export function M22PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [view, setView] = useState<M22View>("overview");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flowStep, setFlowStep] = useState(0);

  const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
  const visibleRecords = useMemo(() => {
    return module.records.filter((record) => {
      const text = searchableText(record);
      const matchesQuery = !normalizedQuery || text.includes(normalizedQuery);
      if (!matchesQuery) return false;
      if (view === "stock") return /material|estoque/i.test(text);
      if (view === "finance") return /financeir|valor/i.test(text);
      return true;
    });
  }, [module.records, normalizedQuery, view]);

  const selectedRecord = module.records.find(
    (record) => record.id === selectedId,
  );
  useEffect(() => {
    if (selectedId !== null && !selectedRecord) setSelectedId(null);
  }, [selectedId, selectedRecord]);
  const currentFlow = Math.min(flowStep, module.flow.length - 1);

  return (
    <section aria-labelledby="m22-title" className="space-y-6">
      <div
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-semibold">
          Demonstração M22 — somente exemplos fictícios
        </p>
        <p className="mt-1 leading-6">
          Não informe dados pessoais, contatos, documentos, valores reais ou
          dados de beneficiários. Esta tela não envia, recebe nem salva
          informações e não formaliza doações ou parcerias.
        </p>
      </div>

      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1 className="mt-1 text-2xl font-semibold" id="m22-title">
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          {module.description}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
      </div>

      <nav
        aria-label="Seções demonstrativas do módulo M22"
        className="flex gap-2 overflow-x-auto border-b border-slate-200"
      >
        {views.map((item) => (
          <Button
            variant="custom"
            aria-current={view === item.id ? "page" : undefined}
            className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700 ${view === item.id ? "border-emerald-700 text-emerald-800" : "border-transparent text-slate-600 hover:text-slate-900"}`}
            key={item.id}
            onClick={() => {
              setView(item.id);
              setSelectedId(null);
            }}
            type="button"
          >
            {item.label}
            {(item.id === "stock" || item.id === "finance") && (
              <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                bloqueado
              </span>
            )}
          </Button>
        ))}
      </nav>

      {view === "overview" && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,1fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">Jornada candidata</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Etapas de referência para análise, ainda sem transições reais.
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
                Não homologado
              </span>
            </div>
            <ol className="mt-5 space-y-3">
              {module.flow.map((step, index) => (
                <li
                  className={`flex gap-3 rounded-xl border p-4 ${index === currentFlow ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}
                  key={step}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-xs font-semibold text-slate-700 ring-1 ring-slate-300">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-6 text-slate-700">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                variant="custom"
                className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={currentFlow >= module.flow.length - 1}
                onClick={() => setFlowStep((step) => step + 1)}
                type="button"
              >
                Avançar demonstração
              </Button>
              <Button
                variant="custom"
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                onClick={() => setFlowStep(0)}
                type="button"
              >
                Reiniciar
              </Button>
            </div>
            <p aria-live="polite" className="mt-3 text-xs text-slate-500">
              Etapa demonstrativa {currentFlow + 1} de {module.flow.length}.
              Nada foi registrado.
            </p>
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold">Dependências e limites</h3>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li className="rounded-lg bg-slate-50 p-3">
                <strong className="text-slate-800">Doação material:</strong>{" "}
                recebimento, conferência e lançamento dependem de M21 e da
                homologação do fluxo.
              </li>
              <li className="rounded-lg bg-slate-50 p-3">
                <strong className="text-slate-800">Financeiro:</strong> recibos,
                pagamentos e escrituração dependem do gate de M28 e estão
                desativados.
              </li>
              <li className="rounded-lg bg-slate-50 p-3">
                <strong className="text-slate-800">Acesso:</strong> doadores e
                parceiros não recebem conta nem acesso a dados de beneficiários.
              </li>
            </ul>
          </aside>
        </div>
      )}

      {view !== "overview" && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 p-5">
            <div>
              <h3 className="font-semibold">
                {views.find((item) => item.id === view)?.label}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                {view === "stock"
                  ? "Nenhum item foi recebido ou lançado no estoque; os dados abaixo são exemplos fictícios."
                  : view === "finance"
                    ? "Financeiro desativado. Não são exibidos valores ou lançamentos reais."
                    : "Lista demonstrativa, sem registros institucionais."}
              </p>
            </div>
            <div className="w-full sm:max-w-sm">
              <label
                className="mb-1 block text-sm font-medium text-slate-700"
                htmlFor="m22-demo-filter"
              >
                Filtrar exemplos locais
              </label>
              <TextInput
                autoComplete="off"
                className="text-sm"
                fieldSize="small"
                id="m22-demo-filter"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelectedId(null);
                }}
                placeholder="Ex.: material ou fictício"
                type="search"
                value={query}
              />
              {query && (
                <Button
                  variant="custom"
                  className="mt-2 text-sm font-medium text-emerald-800 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                  onClick={() => {
                    setQuery("");
                    setSelectedId(null);
                  }}
                  type="button"
                >
                  Limpar filtro
                </Button>
              )}
            </div>
          </div>

          {visibleRecords.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    {module.columns.map((column) => (
                      <th
                        className="px-5 py-3 font-semibold"
                        key={column.id}
                        scope="col"
                      >
                        {column.label}
                      </th>
                    ))}
                    <th className="px-5 py-3 font-semibold" scope="col">
                      Detalhe demonstrativo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleRecords.map((record) => (
                    <tr
                      className={
                        selectedId === record.id ? "bg-emerald-50/60" : ""
                      }
                      key={record.id}
                    >
                      {module.columns.map((column) => (
                        <td
                          className="px-5 py-4 text-slate-700"
                          key={column.id}
                        >
                          {record.values[column.id] ?? "—"}
                        </td>
                      ))}
                      <td className="px-5 py-4">
                        <Button
                          variant="custom"
                          aria-pressed={selectedId === record.id}
                          aria-label={`${selectedId === record.id ? "Fechar" : "Ver"} detalhes de ${record.values.reference ?? "registro demonstrativo"}`}
                          className="font-medium text-emerald-800 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                          onClick={() =>
                            setSelectedId((current) =>
                              current === record.id ? null : record.id,
                            )
                          }
                          type="button"
                        >
                          {selectedId === record.id
                            ? "Fechar detalhe"
                            : "Ver detalhe"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-slate-600" role="status">
              Nenhum exemplo corresponde ao filtro. Limpe a busca para ver os
              registros demonstrativos.
            </p>
          )}

          {selectedRecord && (
            <aside
              aria-live="polite"
              className="border-t border-emerald-100 bg-emerald-50/70 px-5 py-4"
            >
              <h4 className="font-medium text-emerald-950">
                {selectedRecord.values.reference ?? "Registro demonstrativo"}
              </h4>
              <p className="mt-1 text-sm leading-6 text-emerald-900">
                {selectedRecord.values.status ??
                  "Exemplo fictício sem transição operacional."}{" "}
                A seleção existe apenas no estado desta página.
              </p>
            </aside>
          )}

          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            {visibleRecords.length} exemplo(s) visível(is) · nenhum dado foi
            consultado ou salvo.
          </div>
        </section>
      )}

      <p className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-600">
        Esta interface é uma simulação local. Anexos, contato, aceite,
        recebimento, destinação, pagamentos, recibos e lançamentos permanecem
        indisponíveis até definição e homologação institucional.
      </p>
    </section>
  );
}
