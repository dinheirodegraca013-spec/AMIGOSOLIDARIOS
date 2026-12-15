"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";

type AvailabilityFilter = "all" | "available" | "maintenance" | "unavailable";

function availabilityGroup(value: string): Exclude<AvailabilityFilter, "all"> {
  const normalized = value.toLocaleLowerCase("pt-BR");
  if (normalized.includes("manutenção")) return "maintenance";
  if (normalized.includes("disponível")) return "available";
  return "unavailable";
}

const filterOptions: ReadonlyArray<{
  value: AvailabilityFilter;
  label: string;
}> = [
  { value: "all", label: "Todos os estados demonstrativos" },
  { value: "available", label: "Disponível — exemplo" },
  { value: "maintenance", label: "Em manutenção — exemplo" },
  { value: "unavailable", label: "Outros estados — exemplo" },
];

export function M18PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AvailabilityFilter>("all");
  const [selectedId, setSelectedId] = useState(module.records[0]?.id ?? "");
  const [showFlow, setShowFlow] = useState(false);

  const vehicles = useMemo(
    () =>
      module.records.map((record) => ({
        ...record,
        vehicle: record.values.vehicle ?? "Veículo demonstrativo",
        category: record.values.category ?? "Categoria não definida",
        availability: record.values.availability ?? "Estado não definido",
        conservation: record.values.conservation ?? "Não avaliado — exemplo",
        operation: record.values.operation ?? "Nenhuma operação ativa",
        odometer: record.values.odometer ?? "Sem leitura",
      })),
    [module.records],
  );

  const visibleVehicles = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return vehicles.filter((vehicle) => {
      const matchesFilter =
        filter === "all" || availabilityGroup(vehicle.availability) === filter;
      const matchesQuery =
        !normalizedQuery ||
        [
          vehicle.vehicle,
          vehicle.category,
          vehicle.availability,
          vehicle.conservation,
          vehicle.operation,
        ]
          .join(" ")
          .toLocaleLowerCase("pt-BR")
          .includes(normalizedQuery);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query, vehicles]);

  useEffect(() => {
    if (!visibleVehicles.some(({ id }) => id === selectedId)) {
      setSelectedId(visibleVehicles[0]?.id ?? "");
    }
  }, [selectedId, visibleVehicles]);

  const selectedVehicle = vehicles.find(({ id }) => id === selectedId);

  function clearFilters() {
    setQuery("");
    setFilter("all");
  }

  return (
    <section aria-labelledby="m18-prototype-title" className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h2 className="mt-1 text-2xl font-semibold" id="m18-prototype-title">
          {module.name}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Explore estados de disponibilidade e conservação em veículos de
          demonstração. Critérios, transições e bloqueios permanecem candidatos
          para homologação institucional.
        </p>
      </header>

      <div
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-semibold">Protótipo local — não controla a frota</p>
        <p className="mt-1 leading-6">
          Todos os veículos e estados são fictícios. Esta tela não coleta
          placas, não usa GPS ou localização, e não reserva, designa nem altera
          veículos. As escolhas abaixo mudam somente o que aparece nesta tela.
        </p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-800"
            htmlFor="m18-availability-filter"
          >
            Filtrar disponibilidade
          </label>
          <select
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            id="m18-availability-filter"
            onChange={(event) =>
              setFilter(event.target.value as AvailabilityFilter)
            }
            value={filter}
          >
            {filterOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-800"
            htmlFor="m18-vehicle-search"
          >
            Pesquisar veículos fictícios
          </label>
          <input
            autoComplete="off"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            id="m18-vehicle-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: manutenção ou vistoria"
            type="search"
            value={query}
          />
        </div>
        <button
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
          onClick={clearFilters}
          type="button"
        >
          Limpar filtros
        </button>
      </div>

      <section aria-labelledby="m18-demo-summary" className="space-y-3">
        <h3 className="font-semibold" id="m18-demo-summary">
          Resumo dos exemplos exibidos
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {(
            [
              ["all", "Todos", vehicles.length],
              [
                "available",
                "Disponíveis — exemplo",
                vehicles.filter(
                  ({ availability }) =>
                    availabilityGroup(availability) === "available",
                ).length,
              ],
              [
                "maintenance",
                "Em manutenção — exemplo",
                vehicles.filter(
                  ({ availability }) =>
                    availabilityGroup(availability) === "maintenance",
                ).length,
              ],
            ] as const
          ).map(([value, label, count]) => (
            <button
              aria-pressed={filter === value}
              className={`rounded-xl border p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700 ${filter === value ? "border-emerald-700 bg-emerald-50" : "border-slate-200 bg-white hover:border-emerald-400"}`}
              key={value}
              onClick={() => setFilter(value)}
              type="button"
            >
              <span className="block text-sm text-slate-600">{label}</span>
              <span className="mt-1 block text-xl font-semibold text-slate-900">
                {count}
              </span>
              <span className="sr-only">Filtrar exemplos por {label}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          Contagens dos registros fictícios deste protótipo; não representam a
          frota institucional.
        </p>
      </section>

      <p aria-live="polite" className="text-sm text-slate-600">
        {visibleVehicles.length} veículo(s) fictício(s) visível(is).
      </p>

      {visibleVehicles.length ? (
        <ul
          aria-label="Veículos demonstrativos"
          className="grid list-none gap-3 p-0 md:grid-cols-2 xl:grid-cols-3"
        >
          {visibleVehicles.map((vehicle) => {
            const isSelected = vehicle.id === selectedId;
            return (
              <li key={vehicle.id}>
                <button
                  aria-pressed={isSelected}
                  className={`h-full w-full rounded-xl border p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700 ${isSelected ? "border-emerald-700 bg-emerald-50" : "border-slate-200 bg-white hover:border-emerald-400"}`}
                  onClick={() => setSelectedId(vehicle.id)}
                  type="button"
                >
                  <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Veículo fictício
                  </span>
                  <span className="mt-2 block font-semibold text-slate-900">
                    {vehicle.vehicle}
                  </span>
                  <span className="mt-3 block text-sm text-slate-700">
                    Disponibilidade: {vehicle.availability}
                  </span>
                  <span className="mt-1 block text-sm text-slate-600">
                    Conservação: {vehicle.conservation}
                  </span>
                  <span className="mt-3 block text-xs text-slate-500">
                    {vehicle.category} · {vehicle.odometer}
                  </span>
                  <span className="sr-only">
                    {isSelected
                      ? "Selecionado para visualizar detalhes"
                      : "Selecionar para visualizar detalhes"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          Nenhum exemplo fictício corresponde aos filtros.
        </p>
      )}

      {selectedVehicle && (
        <aside
          aria-live="polite"
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h3 className="font-semibold">Detalhes demonstrativos</h3>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Veículo</dt>
              <dd className="mt-1 font-medium">{selectedVehicle.vehicle}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Operação</dt>
              <dd className="mt-1 font-medium">{selectedVehicle.operation}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Estado de conservação</dt>
              <dd className="mt-1 font-medium">
                {selectedVehicle.conservation}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Leitura do hodômetro</dt>
              <dd className="mt-1 font-medium">{selectedVehicle.odometer}</dd>
            </div>
          </dl>
        </aside>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">
              Fluxo previsto — sem executar operações
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Rotas e GPS não fazem parte desta demonstração.
            </p>
          </div>
          <button
            aria-expanded={showFlow}
            aria-controls="m18-proposed-flow"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            onClick={() => setShowFlow((value) => !value)}
            type="button"
          >
            {showFlow ? "Ocultar etapas" : "Ver etapas propostas"}
          </button>
        </div>
        {showFlow && (
          <ol className="mt-4 space-y-3" id="m18-proposed-flow">
            {module.flow.map((step, index) => (
              <li
                className="flex gap-3 rounded-lg bg-slate-50 p-3 text-sm"
                key={step}
              >
                <span
                  aria-hidden="true"
                  className="font-semibold text-emerald-800"
                >
                  {index + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">
        Nenhum dado operacional é consultado ou gravado. Disponibilidade,
        conservação, motoristas, reservas, checklists, rotas, abastecimento e
        manutenção aguardam definição e homologação institucional.
      </p>
    </section>
  );
}
