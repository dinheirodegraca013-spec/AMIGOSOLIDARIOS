"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule, PrototypeRecord } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

type QueueRecord = PrototypeRecord & {
  values: PrototypeRecord["values"] & { status: string; professional: string };
};

const transitions: Readonly<Record<string, string>> = {
  Aguardando: "Chamado (simulação local)",
  Chamado: "Em atendimento (simulação local)",
  "Em atendimento": "Concluído (simulação local)",
};

function createQueueRecords(
  records: PrototypeModule["records"],
): QueueRecord[] {
  return records.map((record, index) => ({
    ...record,
    values: {
      ...record.values,
      status: record.values.status ?? "Aguardando",
      professional:
        record.values.professional ??
        `STAFF-DEMO-${String((index % 2) + 1).padStart(3, "0")}`,
    },
  }));
}

function getStatusGroup(status: string) {
  if (status.startsWith("Aguardando")) return "Aguardando";
  if (status.startsWith("Chamado")) return "Chamado";
  if (status.startsWith("Em atendimento")) return "Em atendimento";
  return "Encerrado";
}

export function M06PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [records, setRecords] = useState<QueueRecord[]>(() =>
    createQueueRecords(module.records),
  );
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [unitFilter, setUnitFilter] = useState("Todas");
  const [departmentFilter, setDepartmentFilter] = useState("Todos");
  const [priorityFilter, setPriorityFilter] = useState("Todas");
  const [professionalFilter, setProfessionalFilter] = useState("Todos");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState(
    "Os cartões abaixo são fictícios. Ações alteram apenas esta demonstração local.",
  );

  const units = useMemo(
    () => [
      ...new Set(
        records.map(({ values }) => values.unit ?? "Unidade não informada"),
      ),
    ],
    [records],
  );
  const priorities = useMemo(
    () => [
      ...new Set(
        records.map(({ values }) => values.priority ?? "Sem prioridade"),
      ),
    ],
    [records],
  );
  const departments = useMemo(
    () => [
      ...new Set(
        records.map(({ values }) => values.department ?? "Setor não informado"),
      ),
    ],
    [records],
  );
  const professionals = useMemo(
    () => [...new Set(records.map(({ values }) => values.professional))],
    [records],
  );
  const visibleRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return records.filter(({ values }) => {
      const statusMatches =
        statusFilter === "Todos" ||
        getStatusGroup(values.status) === statusFilter;
      const unitMatches = unitFilter === "Todas" || values.unit === unitFilter;
      const departmentMatches =
        departmentFilter === "Todos" ||
        (values.department ?? "Setor não informado") === departmentFilter;
      const priorityMatches =
        priorityFilter === "Todas" || values.priority === priorityFilter;
      const professionalMatches =
        professionalFilter === "Todos" ||
        values.professional === professionalFilter;
      const textMatches = Object.values(values)
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedQuery);
      return (
        statusMatches &&
        unitMatches &&
        departmentMatches &&
        priorityMatches &&
        professionalMatches &&
        textMatches
      );
    });
  }, [
    priorityFilter,
    departmentFilter,
    professionalFilter,
    query,
    records,
    statusFilter,
    unitFilter,
  ]);
  const hasActiveFilters =
    query.trim() !== "" ||
    statusFilter !== "Todos" ||
    unitFilter !== "Todas" ||
    departmentFilter !== "Todos" ||
    priorityFilter !== "Todas" ||
    professionalFilter !== "Todos";

  function simulateNext(record: QueueRecord) {
    const current = getStatusGroup(record.values.status);
    const next = transitions[current];
    if (!next) return;

    setRecords((currentRecords) =>
      currentRecords.map((item) =>
        item.id === record.id
          ? { ...item, values: { ...item.values, status: next } }
          : item,
      ),
    );
    setNotice(
      `${record.values.title ?? record.id}: etapa atualizada somente na demonstração local. Nenhuma chamada foi enviada ou registrada.`,
    );
  }

  function resetDemo() {
    setRecords(createQueueRecords(module.records));
    setNotice(
      "A fila voltou aos exemplos iniciais; nenhuma operação real ocorreu.",
    );
    setQuery("");
    setStatusFilter("Todos");
    setUnitFilter("Todas");
    setDepartmentFilter("Todos");
    setPriorityFilter("Todas");
    setProfessionalFilter("Todos");
  }

  function clearFilters() {
    setQuery("");
    setStatusFilter("Todos");
    setUnitFilter("Todas");
    setDepartmentFilter("Todos");
    setPriorityFilter("Todas");
    setProfessionalFilter("Todos");
    setNotice(
      "Filtros removidos; a fila demonstrativa voltou à visão completa.",
    );
  }

  const counts = ["Aguardando", "Chamado", "Em atendimento"].map((status) => ({
    status,
    count: records.filter(
      ({ values }) => getStatusGroup(values.status) === status,
    ).length,
  }));

  return (
    <section aria-labelledby="m06-queue-title" className="space-y-6">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <p className="font-semibold">Demonstração M06 — sem operação real</p>
        <p className="mt-1">
          Prioridades, ordem da fila, tempos, atribuições e transições são
          candidatos à homologação. Não há API, banco, envio de chamada nem
          persistência.
        </p>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            M06 · Operação social
          </p>
          <h1 className="mt-1 text-2xl font-semibold" id="m06-queue-title">
            Fila e triagem demonstrativas
          </h1>
          <p className="mt-1 text-sm text-slate-600">{module.description}</p>
        </div>
        <Button
          variant="custom"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          onClick={resetDemo}
          type="button"
        >
          Reiniciar demonstração
        </Button>
      </div>

      <fieldset
        aria-label="Contagens fictícias por estado"
        className="grid gap-3 sm:grid-cols-3"
      >
        {counts.map(({ status, count }) => (
          <div
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={status}
          >
            <p className="text-sm text-slate-600">{status}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{count}</p>
            <p className="text-xs text-slate-500">exemplos fictícios</p>
          </div>
        ))}
      </fieldset>

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <label className="text-sm font-medium" htmlFor="m06-search">
          Pesquisar demonstração
          <TextInput
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
            id="m06-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: M06-DEMO-001"
            type="search"
            value={query}
          />
        </label>
        <label className="text-sm font-medium" htmlFor="m06-department-filter">
          Setor demonstrativo
          <Select
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
            id="m06-department-filter"
            onChange={(event) => setDepartmentFilter(event.target.value)}
            value={departmentFilter}
          >
            <option>Todos</option>
            {departments.map((department) => (
              <option key={department}>{department}</option>
            ))}
          </Select>
        </label>
        <label className="text-sm font-medium" htmlFor="m06-unit-filter">
          Unidade demonstrativa
          <Select
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
            id="m06-unit-filter"
            onChange={(event) => setUnitFilter(event.target.value)}
            value={unitFilter}
          >
            <option>Todas</option>
            {units.map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </Select>
        </label>
        <label className="text-sm font-medium" htmlFor="m06-status-filter">
          Estado demonstrativo
          <Select
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
            id="m06-status-filter"
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            {[
              "Todos",
              "Aguardando",
              "Chamado",
              "Em atendimento",
              "Encerrado",
            ].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </Select>
        </label>
        <label className="text-sm font-medium" htmlFor="m06-priority-filter">
          Prioridade candidata
          <Select
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
            id="m06-priority-filter"
            onChange={(event) => setPriorityFilter(event.target.value)}
            value={priorityFilter}
          >
            <option>Todas</option>
            {priorities.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </Select>
        </label>
        <label
          className="text-sm font-medium"
          htmlFor="m06-professional-filter"
        >
          Profissional demonstrativo
          <Select
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
            id="m06-professional-filter"
            onChange={(event) => setProfessionalFilter(event.target.value)}
            value={professionalFilter}
          >
            <option>Todos</option>
            {professionals.map((professional) => (
              <option key={professional}>{professional}</option>
            ))}
          </Select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p aria-live="polite" className="text-slate-600">
          Exibindo {visibleRecords.length} de {records.length} registros
          demonstrativos.
        </p>
        {hasActiveFilters && (
          <Button
            variant="custom"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            onClick={clearFilters}
            type="button"
          >
            Limpar filtros
          </Button>
        )}
      </div>

      <p
        aria-live="polite"
        className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
      >
        {notice}
      </p>

      <div className="grid gap-4 lg:grid-cols-2">
        {visibleRecords.map((record) => {
          const statusGroup = getStatusGroup(record.values.status);
          const nextAction = transitions[statusGroup];
          return (
            <article
              aria-label={`Registro fictício ${record.values.title ?? record.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-5"
              key={record.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                    Protocolo fictício
                  </p>
                  <h3 className="mt-1 font-semibold">
                    {record.values.title ?? record.id}
                  </h3>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  {record.values.status}
                </span>
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Unidade / setor</dt>
                  <dd className="font-medium">
                    {record.values.unit ?? "—"} ·{" "}
                    {record.values.department ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Profissional</dt>
                  <dd className="font-medium">{record.values.professional}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Serviço</dt>
                  <dd className="font-medium">
                    {record.values.service ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Prioridade (candidata)</dt>
                  <dd className="font-medium">
                    {record.values.priority ?? "Não definida"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Espera (simulada)</dt>
                  <dd className="font-medium">
                    {record.values.waitTime ?? "Não calculada"}
                  </dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                <Button
                  variant="custom"
                  className="rounded-lg bg-emerald-800 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!nextAction}
                  onClick={() => simulateNext(record)}
                  type="button"
                >
                  Simular próxima etapa
                </Button>
                <span className="text-xs text-slate-500">
                  {nextAction
                    ? `Candidato: ${statusGroup} → ${nextAction}`
                    : "Etapa final demonstrativa"}
                </span>
              </div>
            </article>
          );
        })}
        {visibleRecords.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600 lg:col-span-2">
            Nenhum registro demonstrativo corresponde aos filtros.
          </p>
        )}
      </div>

      <p className="text-xs leading-5 text-slate-600">
        Protótipo somente em memória nesta página. A prioridade, critérios de
        ordenação, metas de espera, atribuição, transições válidas e trilha de
        auditoria exigem definição institucional e testes antes de qualquer
        operação real.
      </p>
    </section>
  );
}
