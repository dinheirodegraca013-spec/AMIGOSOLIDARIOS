"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select } from "../../../components/ui/fields";

type DemoCategory = {
  id: string;
  label: string;
  count: number;
  note: string;
};

const demoCategories: readonly DemoCategory[] = [
  {
    id: "continuity",
    label: "Continuidade operacional",
    count: 3,
    note: "Categoria ilustrativa; taxonomia institucional pendente",
  },
  {
    id: "physical-safety",
    label: "Segurança física",
    count: 2,
    note: "Categoria ilustrativa; sem relatos reais",
  },
  {
    id: "privacy",
    label: "Privacidade — exemplo",
    count: 1,
    note: "Exemplo agregado; sem conteúdo ou identidade",
  },
];

const allCategories = "all";

export function M30PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [categoryFilter, setCategoryFilter] = useState(allCategories);
  const [showGates, setShowGates] = useState(false);

  const visibleCategories = useMemo(
    () =>
      categoryFilter === allCategories
        ? demoCategories
        : demoCategories.filter((category) => category.id === categoryFilter),
    [categoryFilter],
  );

  const visibleCount = visibleCategories.reduce(
    (total, category) => total + category.count,
    0,
  );
  const sampleCount = demoCategories.reduce(
    (total, category) => total + category.count,
    0,
  );

  function resetView() {
    setCategoryFilter(allCategories);
    setShowGates(false);
  }

  return (
    <section aria-labelledby="m30-prototype-title" className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1 className="mt-1 text-2xl font-semibold" id="m30-prototype-title">
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Painel ilustrativo de ocorrências operacionais. Os números abaixo são
          agregados fictícios para demonstrar filtros e leitura do painel.
        </p>
      </header>

      <div
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-semibold">Protótipo local — sem operação real</p>
        <p className="mt-1 leading-6">
          Esta tela não recebe relatos, denúncias ou texto livre, não consulta
          pessoas e não usa API ou persistência. As categorias e contagens são
          sintéticas e não representam indicadores institucionais. Registro,
          triagem, investigação e atribuição continuam bloqueados até
          homologação.
        </p>
      </div>

      <dl
        aria-label="Indicadores fictícios da demonstração"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {[
          ["Itens na amostra sintética", String(sampleCount)],
          ["Registros reais consultados", "Nenhum"],
          ["Fluxo operacional", "Desativado"],
        ].map(([label, value]) => (
          <div
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={label}
          >
            <dt className="text-sm font-medium text-slate-600">{label}</dt>
            <dd className="mt-2 text-xl font-semibold text-slate-900">
              {value}
              <p className="mt-1 text-xs text-slate-600">
                Demonstração local; não é dado operacional
              </p>
            </dd>
          </div>
        ))}
      </dl>

      <section
        aria-labelledby="m30-category-title"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold" id="m30-category-title">
                Categorias sintéticas agregadas
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                A seleção altera somente esta visualização temporária.
              </p>
            </div>
            <Button
              variant="custom"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              onClick={resetView}
              type="button"
            >
              Limpar filtro
            </Button>
          </div>

          <div className="mt-4 max-w-md">
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor="m30-category-filter"
            >
              Filtrar categoria demonstrativa
            </label>
            <Select
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              id="m30-category-filter"
              onChange={(event) => setCategoryFilter(event.target.value)}
              value={categoryFilter}
            >
              <option value={allCategories}>
                Todas as categorias sintéticas
              </option>
              {demoCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[38rem] text-left text-sm">
            <caption className="sr-only">
              Categorias e contagens fictícias do protótipo M30
            </caption>
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Categoria ilustrativa
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Itens fictícios
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Participação na amostra
                </th>
                <th className="px-4 py-3 font-semibold" scope="col">
                  Observação
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleCategories.map((category) => (
                <tr key={category.id}>
                  <th
                    className="px-4 py-4 font-medium text-slate-900"
                    scope="row"
                  >
                    {category.label}
                  </th>
                  <td className="px-4 py-4 text-slate-700">{category.count}</td>
                  <td className="px-4 py-4 text-slate-700">
                    <div className="flex items-center gap-3">
                      <progress
                        aria-label={`${category.label}: ${Math.round((category.count / sampleCount) * 100)}% da amostra sintética`}
                        className="h-2 w-24 accent-emerald-700"
                        max={sampleCount}
                        value={category.count}
                      />
                      <span className="tabular-nums">
                        {Math.round((category.count / sampleCount) * 100)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-slate-600">{category.note}</td>
                </tr>
              ))}
              {visibleCategories.length === 0 && (
                <tr>
                  <td
                    className="px-4 py-10 text-center text-slate-600"
                    colSpan={4}
                  >
                    Nenhuma categoria sintética corresponde ao filtro.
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
          {visibleCount} de {sampleCount} itens fictícios na visualização.
        </p>
      </section>

      <section
        aria-labelledby="m30-gates-title"
        className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold" id="m30-gates-title">
              Controles ainda pendentes
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Nenhuma etapa de registro ou resposta pode ser executada nesta
              prévia.
            </p>
          </div>
          <Button
            variant="custom"
            aria-controls="m30-gates-list"
            aria-expanded={showGates}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            onClick={() => setShowGates((current) => !current)}
            type="button"
          >
            {showGates ? "Ocultar controles" : "Ver controles pendentes"}
          </Button>
        </div>
        <ul
          className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700"
          hidden={!showGates}
          id="m30-gates-list"
        >
          <li>
            D00-05/D00-21: classificação, severidade, responsáveis e resposta.
          </li>
          <li>D00-03/D00-21: retenção, revisão e descarte.</li>
          <li>
            Definição institucional de alçadas, evidências e acesso restrito.
          </li>
        </ul>
      </section>

      <p className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-600">
        Protótipo somente no navegador: as interações filtram dados constantes
        no arquivo e desaparecem ao recarregar. Nenhuma informação digitada ou
        enviada é coletada.
      </p>
    </section>
  );
}
