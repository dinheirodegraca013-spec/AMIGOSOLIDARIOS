"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule, PrototypeRecord } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select } from "../../../components/ui/fields";

function countFrom(record: PrototypeRecord) {
  const match = record.values.count?.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

export function M31PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");

  const categories = useMemo(
    () => [
      ...new Set(
        module.records.map(
          (record) => record.values.category ?? "Categoria não definida",
        ),
      ),
    ],
    [module.records],
  );
  const periods = useMemo(
    () => [
      ...new Set(
        module.records.map(
          (record) => record.values.period ?? "Período não definido",
        ),
      ),
    ],
    [module.records],
  );
  const effectiveCategoryFilter = categories.includes(categoryFilter)
    ? categoryFilter
    : "all";
  const effectivePeriodFilter = periods.includes(periodFilter)
    ? periodFilter
    : "all";
  const filteredRecords = useMemo(
    () =>
      module.records.filter((record) => {
        const category = record.values.category ?? "Categoria não definida";
        const period = record.values.period ?? "Período não definido";
        return (
          (effectiveCategoryFilter === "all" ||
            category === effectiveCategoryFilter) &&
          (effectivePeriodFilter === "all" || period === effectivePeriodFilter)
        );
      }),
    [effectiveCategoryFilter, effectivePeriodFilter, module.records],
  );
  const filteredTotal = filteredRecords.reduce(
    (total, record) => total + countFrom(record),
    0,
  );
  const maximum = Math.max(...filteredRecords.map(countFrom), 1);
  const hasFilters =
    effectiveCategoryFilter !== "all" || effectivePeriodFilter !== "all";

  function resetFilters() {
    setCategoryFilter("all");
    setPeriodFilter("all");
  }

  return (
    <section aria-labelledby="m31-title" className="space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        Demonstração M31: indicadores agregados fictícios. Não há dados
        pessoais, clínicos ou segmentação política; filtros atuam somente nesta
        tela.
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m31-title"
          >
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Revise a distribuição demonstrativa por categoria e período. Os
            valores não representam registros, resultados ou pesquisa
            institucional.
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-medium text-amber-950">
          Recebimento real desativado
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {module.metrics.map((metric) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={metric.label}
          >
            <p className="text-sm text-slate-500">{metric.label}</p>
            <p className="mt-2 text-2xl font-semibold">{metric.value}</p>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              {metric.note}
            </p>
          </article>
        ))}
      </div>

      <section
        aria-labelledby="m31-indicators-title"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold" id="m31-indicators-title">
              Distribuição ilustrativa
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Contagens sintéticas; filtros não consultam nem alteram dados.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label
              className="text-sm font-medium"
              htmlFor="m31-category-filter"
            >
              Categoria
              <Select
                className="mt-1 block min-w-52 rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m31-category-filter"
                onChange={(event) => setCategoryFilter(event.target.value)}
                value={effectiveCategoryFilter}
              >
                <option value="all">Todas as categorias</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
            </label>
            <label className="text-sm font-medium" htmlFor="m31-period-filter">
              Período
              <Select
                className="mt-1 block min-w-48 rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                id="m31-period-filter"
                onChange={(event) => setPeriodFilter(event.target.value)}
                value={effectivePeriodFilter}
              >
                <option value="all">Todos os períodos</option>
                {periods.map((period) => (
                  <option key={period} value={period}>
                    {period}
                  </option>
                ))}
              </Select>
            </label>
            <Button
              variant="custom"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!hasFilters}
              onClick={resetFilters}
              type="button"
            >
              Limpar filtros
            </Button>
          </div>
        </div>

        <div
          aria-live="polite"
          className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600"
        >
          {filteredRecords.length} categorias visíveis · total demonstrativo de{" "}
          {filteredTotal}
          {hasFilters ? " após filtros locais" : " sem filtros"}
        </div>

        {filteredRecords.length > 0 ? (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {filteredRecords.map((record) => {
              const count = countFrom(record);
              const category =
                record.values.category ?? "Categoria não definida";
              const percentage = Math.round((count / maximum) * 100);
              return (
                <article
                  className="rounded-xl border border-slate-200 p-4"
                  key={record.id}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-medium">{category}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {record.values.period ?? "Período demonstrativo"}
                      </p>
                    </div>
                    <p className="shrink-0 text-lg font-semibold">
                      {count}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        fictício
                      </span>
                    </p>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"
                  >
                    <div
                      className="h-full rounded-full bg-emerald-700"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    {record.values.state ??
                      "Demonstração agregada; sem registros individuais"}
                  </p>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-5 rounded-xl border border-dashed border-slate-300 px-5 py-8 text-center text-sm text-slate-600">
            Nenhuma categoria demonstrativa corresponde aos filtros.
          </p>
        )}
      </section>

      <aside className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">O que falta homologar</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Categorias, protocolo, fluxo de triagem, alçadas, fonte e período dos
          indicadores, regras de contagem, retenção e pesquisa de satisfação
          seguem pendentes. Nenhum relato individual é recebido e nenhuma
          resposta ou notificação é enviada nesta demonstração.
        </p>
      </aside>
    </section>
  );
}
