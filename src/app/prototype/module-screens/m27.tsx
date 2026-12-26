"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { TextInput } from "../../../components/ui/fields";

function filterAssets(
  records: PrototypeModule["records"],
  query: string,
): PrototypeModule["records"] {
  const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
  if (!normalizedQuery) return records;
  return records.filter((record) =>
    Object.values(record.values).some((value) =>
      value.toLocaleLowerCase("pt-BR").includes(normalizedQuery),
    ),
  );
}

export function M27PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [showFieldCatalog, setShowFieldCatalog] = useState(false);
  const filteredAssets = useMemo(() => {
    return filterAssets(module.records, query);
  }, [module.records, query]);

  return (
    <main className="space-y-6">
      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5 text-blue-950">
        <p className="text-xs font-semibold uppercase tracking-wide">
          {module.group} · {module.id} · proposta demonstrativa
        </p>
        <h1 className="mt-2 text-2xl font-semibold">{module.name}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6">{module.description}</p>
        <p className="mt-3 text-sm font-medium">
          Somente exemplos fictícios. Sem cadastro, movimentação, API ou
          persistência. Não informe dados patrimoniais reais.
        </p>
      </section>

      <section
        aria-label="Indicadores demonstrativos de patrimônio"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Campos patrimoniais candidatos</h2>
            <p className="mt-1 text-sm text-slate-600">
              Consulte a proposta de cadastro sem inserir dados.
            </p>
          </div>
          <Button
            variant="custom"
            aria-expanded={showFieldCatalog}
            aria-controls="m27-field-catalog"
            className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            onClick={() => setShowFieldCatalog((current) => !current)}
            type="button"
          >
            {showFieldCatalog ? "Ocultar campos" : "Consultar campos"}
          </Button>
        </div>
        {showFieldCatalog ? (
          <ul
            className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            id="m27-field-catalog"
          >
            {module.fields.map((field) => (
              <li
                className="rounded-lg border border-slate-200 p-3"
                key={field.id}
              >
                <p className="text-sm font-medium text-slate-900">
                  {field.label}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {field.proposed
                    ? "Proposta pendente de homologação"
                    : "Campo"}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section
        aria-labelledby="m27-assets-title"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold" id="m27-assets-title">
              Ativos demonstrativos
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Classe, custódia, condição e localização são exemplos sem valor
              operacional.
            </p>
          </div>
          <div className="w-full sm:max-w-sm">
            <label
              className="mb-1 block text-sm font-medium text-slate-800"
              htmlFor="m27-asset-filter"
            >
              Filtrar exemplos
            </label>
            <TextInput
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              id="m27-asset-filter"
              type="search"
              value={query}
              onChange={(event) => {
                const nextQuery = event.target.value;
                setQuery(nextQuery);
                if (
                  selectedAssetId &&
                  !filterAssets(module.records, nextQuery).some(
                    (asset) => asset.id === selectedAssetId,
                  )
                ) {
                  setSelectedAssetId(null);
                }
              }}
              aria-describedby="m27-filter-help m27-filter-results"
              placeholder="Descrição, classe ou condição"
            />
            {query && (
              <Button
                variant="custom"
                className="mt-2 rounded-md px-2 py-1 text-sm font-medium text-emerald-900 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                onClick={() => {
                  setQuery("");
                  setSelectedAssetId(null);
                }}
                type="button"
              >
                Limpar busca
              </Button>
            )}
            <p className="mt-1 text-xs text-slate-500" id="m27-filter-help">
              Busca somente nos exemplos desta tela; não consulta o inventário.
            </p>
          </div>
        </div>

        <p
          className="mt-4 text-xs text-slate-500"
          id="m27-filter-results"
          aria-live="polite"
          role="status"
        >
          {filteredAssets.length} de {module.records.length} exemplos visíveis
        </p>

        {filteredAssets.length > 0 ? (
          <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredAssets.map((asset, index) => (
              <li
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                key={asset.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-950">
                    {asset.values.title ?? `Ativo fictício ${index + 1}`}
                  </h3>
                  <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900">
                    Demonstração
                  </span>
                </div>
                <Button
                  variant="custom"
                  aria-expanded={selectedAssetId === asset.id}
                  className="mt-3 rounded-md text-sm font-medium text-emerald-900 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                  onClick={() =>
                    setSelectedAssetId((current) =>
                      current === asset.id ? null : asset.id,
                    )
                  }
                  type="button"
                >
                  {selectedAssetId === asset.id
                    ? "Fechar ficha demonstrativa"
                    : "Ver ficha demonstrativa"}
                </Button>
                {selectedAssetId === asset.id ? (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                    Ficha visual de exemplo. Nenhuma alteração ou movimentação é
                    registrada.
                  </p>
                ) : null}
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {module.columns.map((column) => (
                    <div className="min-w-0" key={column.id}>
                      <dt className="text-xs font-medium text-slate-500">
                        {column.label}
                      </dt>
                      <dd className="mt-1 break-words text-sm text-slate-800">
                        {asset.values[column.id] ?? "—"}
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
            Nenhum exemplo fictício corresponde ao filtro.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Fluxo candidato — não executável</h2>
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
