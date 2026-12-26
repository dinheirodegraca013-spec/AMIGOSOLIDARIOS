"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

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

type DraftInput = {
  id: string;
  label: string;
  value: string;
  setValue: (value: string) => void;
  numeric?: boolean;
};

export function M18PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AvailabilityFilter>("all");
  const [selectedId, setSelectedId] = useState(module.records[0]?.id ?? "");
  const [showFlow, setShowFlow] = useState(false);
  const [draftIdentifier, setDraftIdentifier] = useState("");
  const [draftMake, setDraftMake] = useState("Marca fictícia A");
  const [draftModel, setDraftModel] = useState("Modelo demonstrativo");
  const [draftYear, setDraftYear] = useState("2024");
  const [draftCategory, setDraftCategory] = useState("Categoria exemplo A");
  const [draftCapacity, setDraftCapacity] = useState("4");
  const [draftOdometer, setDraftOdometer] = useState("1200");
  const [draftAvailability, setDraftAvailability] = useState("Não calculada");
  const [draftConservation, setDraftConservation] = useState("Não avaliado");
  const [draftError, setDraftError] = useState("");
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [localDrafts, setLocalDrafts] = useState<PrototypeModule["records"]>(
    [],
  );
  const draftInputs: DraftInput[] = [
    {
      id: "m18-draft-make",
      label: "Marca fictícia",
      value: draftMake,
      setValue: setDraftMake,
    },
    {
      id: "m18-draft-model",
      label: "Modelo demonstrativo",
      value: draftModel,
      setValue: setDraftModel,
    },
    {
      id: "m18-draft-year",
      label: "Ano de exemplo",
      value: draftYear,
      setValue: setDraftYear,
      numeric: true,
    },
    {
      id: "m18-draft-category",
      label: "Categoria candidata",
      value: draftCategory,
      setValue: setDraftCategory,
    },
    {
      id: "m18-draft-capacity",
      label: "Capacidade de exemplo",
      value: draftCapacity,
      setValue: setDraftCapacity,
      numeric: true,
    },
    {
      id: "m18-draft-odometer",
      label: "Hodômetro fictício",
      value: draftOdometer,
      setValue: setDraftOdometer,
      numeric: true,
    },
  ];

  const vehicles = useMemo(
    () =>
      [...module.records, ...localDrafts].map((record) => ({
        ...record,
        vehicle: record.values.vehicle ?? "Veículo demonstrativo",
        category: record.values.category ?? "Categoria não definida",
        availability: record.values.availability ?? "Estado não definido",
        conservation: record.values.conservation ?? "Não avaliado — exemplo",
        operation: record.values.operation ?? "Nenhuma operação ativa",
        odometer: record.values.odometer ?? "Sem leitura",
        year: record.values.year,
        capacity: record.values.capacity,
      })),
    [localDrafts, module.records],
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

  function addLocalDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = draftIdentifier.trim().toUpperCase();
    if (!/^VEICULO-DEMO-[A-Z0-9]{2,8}$/.test(normalized)) {
      setDraftError("Use um identificador sintético, como VEICULO-DEMO-03.");
      return;
    }
    if (
      [...module.records, ...localDrafts].some(
        (record) =>
          record.id !== editingDraftId &&
          record.values.vehicle?.split(" · ")[0] === normalized,
      )
    ) {
      setDraftError("Esse identificador de demonstração já está na lista.");
      return;
    }
    const values = {
      vehicle: `${normalized} · ${draftMake.trim()} ${draftModel.trim()}`,
      make: draftMake.trim(),
      model: draftModel.trim(),
      category: `${draftCategory.trim()} — exemplo não homologado`,
      availability: `${draftAvailability} — rascunho local`,
      conservation: `${draftConservation} — rascunho local`,
      operation: "Nenhuma operação",
      odometer: `${draftOdometer || "Sem leitura"} — valor fictício`,
      year: draftYear || "Não informado",
      capacity: draftCapacity || "Não informada",
    };
    const id = editingDraftId ?? `M18-local-${localDrafts.length + 1}`;
    setLocalDrafts((current) =>
      editingDraftId
        ? current.map((record) =>
            record.id === editingDraftId ? { ...record, values } : record,
          )
        : [...current, { id, values }],
    );
    setSelectedId(id);
    setDraftIdentifier("");
    setDraftError("");
    setEditingDraftId(null);
  }

  function editLocalDraft(id: string) {
    const record = localDrafts.find((draft) => draft.id === id);
    if (!record) return;
    const [identifier] = (record.values.vehicle ?? "").split(" · ");
    setDraftIdentifier(identifier ?? "");
    setDraftMake(record.values.make ?? "");
    setDraftModel(record.values.model ?? "");
    setDraftCategory(
      (record.values.category ?? "").replace(/ — exemplo não homologado$/, ""),
    );
    setDraftAvailability(
      (record.values.availability ?? "").replace(/ — rascunho local$/, ""),
    );
    setDraftConservation(
      (record.values.conservation ?? "").replace(/ — rascunho local$/, ""),
    );
    setDraftOdometer(
      (record.values.odometer ?? "").replace(/ — valor fictício$/, ""),
    );
    setDraftYear(record.values.year ?? "");
    setDraftCapacity(record.values.capacity ?? "");
    setEditingDraftId(id);
    setDraftError("");
  }

  return (
    <section aria-labelledby="m18-prototype-title" className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1 className="mt-1 text-2xl font-semibold" id="m18-prototype-title">
          {module.name}
        </h1>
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

      <form
        className="rounded-2xl border border-slate-200 bg-white p-5"
        onSubmit={addLocalDraft}
        aria-labelledby="m18-draft-heading"
      >
        <h2 id="m18-draft-heading" className="font-semibold">
          Rascunho de veículo fictício
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Só adiciona um exemplo temporário a esta tela. Não salva, não reserva
          e não representa cadastro ou disponibilidade institucional.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Seguro, licenciamento e documentação não são coletados; permanecem
          pendentes de definição e homologação.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="m18-draft-identifier"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Identificador sintético obrigatório
            </label>
            <TextInput
              id="m18-draft-identifier"
              value={draftIdentifier}
              onChange={(event) => {
                setDraftIdentifier(event.target.value);
                setDraftError("");
              }}
              aria-invalid={draftError ? true : undefined}
              aria-describedby={
                draftError ? "m18-draft-error" : "m18-draft-help"
              }
              autoComplete="off"
              placeholder="VEICULO-DEMO-03"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            />
            <p id="m18-draft-help" className="mt-1 text-xs text-slate-500">
              Formato aceito: VEICULO-DEMO- seguido de 2 a 8 letras ou números.
            </p>
          </div>
          {draftInputs.map(({ id, label, value, setValue, numeric }) => (
            <div key={id}>
              <label
                htmlFor={id}
                className="mb-1 block text-sm font-medium text-slate-800"
              >
                {label}
              </label>
              <TextInput
                id={id}
                value={value as string}
                onChange={(event) => setValue(event.target.value)}
                inputMode={numeric ? "numeric" : undefined}
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
              />
            </div>
          ))}
          <div>
            <label
              htmlFor="m18-draft-availability"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Estado ilustrativo
            </label>
            <Select
              id="m18-draft-availability"
              value={draftAvailability}
              onChange={(event) => setDraftAvailability(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option>Não calculada</option>
              <option>Exemplo: disponível</option>
              <option>Exemplo: em manutenção</option>
              <option>Exemplo: indisponível</option>
            </Select>
          </div>
          <div>
            <label
              htmlFor="m18-draft-conservation"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Conservação ilustrativa
            </label>
            <Select
              id="m18-draft-conservation"
              value={draftConservation}
              onChange={(event) => setDraftConservation(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option>Não avaliado</option>
              <option>Exemplo: requer vistoria</option>
              <option>Exemplo: requer manutenção</option>
            </Select>
          </div>
        </div>
        <Button
          variant="custom"
          type="submit"
          className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          {editingDraftId ? "Salvar edição local" : "Adicionar exemplo local"}
        </Button>
        {editingDraftId && (
          <Button
            variant="custom"
            type="button"
            onClick={() => {
              setEditingDraftId(null);
              setDraftIdentifier("");
              setDraftMake("Marca fictícia A");
              setDraftModel("Modelo demonstrativo");
              setDraftYear("2024");
              setDraftCategory("Categoria exemplo A");
              setDraftCapacity("4");
              setDraftOdometer("1200");
              setDraftAvailability("Não calculada");
              setDraftConservation("Não avaliado");
              setDraftError("");
            }}
          >
            Cancelar edição
          </Button>
        )}
        {draftError && (
          <p
            id="m18-draft-error"
            role="alert"
            className="mt-3 text-sm text-red-800"
          >
            {draftError}
          </p>
        )}
      </form>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-800"
            htmlFor="m18-availability-filter"
          >
            Filtrar disponibilidade
          </label>
          <Select
            className="w-full text-sm"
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
          </Select>
        </div>
        <div>
          <label
            className="mb-1 block text-sm font-medium text-slate-800"
            htmlFor="m18-vehicle-search"
          >
            Pesquisar veículos fictícios
          </label>
          <TextInput
            autoComplete="off"
            className="w-full text-sm"
            id="m18-vehicle-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: manutenção ou vistoria"
            type="search"
            value={query}
          />
        </div>
        <Button
          variant="custom"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
          onClick={clearFilters}
          type="button"
        >
          Limpar filtros
        </Button>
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
            <Button
              variant="custom"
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
            </Button>
          ))}
        </div>
        <p className="text-xs text-slate-600">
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
                <Button
                  variant="custom"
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
                  {localDrafts.some((draft) => draft.id === vehicle.id) && (
                    <Button
                      variant="custom"
                      type="button"
                      onClick={() => editLocalDraft(vehicle.id)}
                    >
                      Editar rascunho local
                    </Button>
                  )}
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
                </Button>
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
              <dt className="text-slate-500">Categoria</dt>
              <dd className="mt-1 font-medium">{selectedVehicle.category}</dd>
            </div>
            {selectedVehicle.year && (
              <div>
                <dt className="text-slate-500">Ano de exemplo</dt>
                <dd className="mt-1 font-medium">{selectedVehicle.year}</dd>
              </div>
            )}
            {selectedVehicle.capacity && (
              <div>
                <dt className="text-slate-500">Capacidade de exemplo</dt>
                <dd className="mt-1 font-medium">{selectedVehicle.capacity}</dd>
              </div>
            )}
            <div>
              <dt className="text-slate-500">Disponibilidade ilustrativa</dt>
              <dd className="mt-1 font-medium">
                {selectedVehicle.availability}
              </dd>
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
          <Button
            variant="custom"
            aria-expanded={showFlow}
            aria-controls="m18-proposed-flow"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            onClick={() => setShowFlow((value) => !value)}
            type="button"
          >
            {showFlow ? "Ocultar etapas" : "Ver etapas propostas"}
          </Button>
        </div>
        <ol
          className="mt-4 space-y-3"
          hidden={!showFlow}
          id="m18-proposed-flow"
        >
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
      </div>

      <p className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-600">
        Nenhum dado operacional é consultado ou gravado. Disponibilidade,
        conservação, motoristas, reservas, checklists, rotas, abastecimento e
        manutenção aguardam definição e homologação institucional.
      </p>
    </section>
  );
}
