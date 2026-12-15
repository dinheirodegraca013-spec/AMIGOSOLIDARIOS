"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";

export function M09PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const records = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    if (!normalizedQuery) return module.records;
    return module.records.filter((record) =>
      Object.values(record.values).some((value) =>
        value.toLocaleLowerCase("pt-BR").includes(normalizedQuery),
      ),
    );
  }, [module.records, query]);
  const selectedRecord = module.records.find(({ id }) => id === selectedId);

  return (
    <main className="space-y-6">
      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5 text-blue-950">
        <p className="text-xs font-semibold uppercase tracking-wide">
          {module.group} · {module.id} · implementação candidata
        </p>
        <h1 className="mt-2 text-2xl font-semibold">{module.name}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6">{module.description}</p>
        <p className="mt-3 text-sm font-medium">
          Demonstração somente: dados fictícios, sem acesso institucional, API
          ou persistência. Não insira dados pessoais ou clínicos.
        </p>
      </section>

      <section
        aria-label="Resumo demonstrativo"
        className="grid gap-4 md:grid-cols-3"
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

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Fila demonstrativa</h2>
            <p className="mt-1 text-sm text-slate-600">
              Situações e resultados são exemplos candidatos, não registros
              reais.
            </p>
          </div>
          <div className="w-full sm:max-w-sm">
            <label
              className="mb-1 block text-sm font-medium text-slate-800"
              htmlFor="m09-demo-search"
            >
              Pesquisar exemplos
            </label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              id="m09-demo-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Serviço, unidade ou situação"
              type="search"
              value={query}
            />
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                {module.columns.map((column) => (
                  <th className="px-4 py-3 font-semibold" key={column.id}>
                    {column.label}
                  </th>
                ))}
                <th className="px-4 py-3 font-semibold">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((record) => (
                <tr
                  className={
                    selectedId === record.id ? "bg-emerald-50" : "bg-white"
                  }
                  key={record.id}
                >
                  {module.columns.map((column) => (
                    <td className="px-4 py-3" key={column.id}>
                      {record.values[column.id] ?? "—"}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <button
                      aria-pressed={selectedId === record.id}
                      className="rounded-md border border-emerald-800 px-3 py-1.5 font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                      onClick={() => {
                        setSelectedId(record.id);
                        setNotice(
                          "Detalhes demonstrativos exibidos; nenhuma operação foi executada.",
                        );
                      }}
                      type="button"
                    >
                      Ver exemplo
                    </button>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td
                    className="px-4 py-8 text-center text-slate-600"
                    colSpan={module.columns.length + 1}
                  >
                    Nenhum exemplo corresponde à busca.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500" aria-live="polite">
          {records.length} exemplo(s) visível(is) · filtragem somente nesta tela
        </p>
      </section>

      {selectedRecord && (
        <section
          aria-labelledby="m09-example-detail-title"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold" id="m09-example-detail-title">
                Detalhes do exemplo fictício
              </h2>
              <p className="mt-1 text-sm text-slate-700">
                Histórico administrativo demonstrativo; sem conteúdo clínico.
              </p>
            </div>
            <button
              className="rounded-md border border-slate-400 px-3 py-1.5 text-sm hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              onClick={() => setSelectedId(null)}
              type="button"
            >
              Fechar detalhes
            </button>
          </div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {module.columns.map((column) => (
              <div
                className="rounded-lg border border-emerald-100 bg-white p-3"
                key={column.id}
              >
                <dt className="text-xs font-medium text-slate-600">
                  {column.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-950">
                  {selectedRecord.values[column.id] ?? "—"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {notice && (
        <p
          aria-live="polite"
          className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
        >
          {notice}
        </p>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Etapas propostas — sem execução</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2">
          {module.flow.map((step, index) => (
            <li className="rounded-xl border border-slate-200 p-4" key={step}>
              <p className="text-xs font-semibold text-emerald-900">
                ETAPA {index + 1}
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{step}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-600">
          {module.notice}
        </p>
      </section>
    </main>
  );
}
