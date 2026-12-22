"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

type DemoEvent = {
  id: string;
  date: string;
  time: string;
  service: string;
  unit: string;
  professional: string;
  status: string;
  detail: string;
};

const demoEvents: readonly DemoEvent[] = [
  {
    id: "agenda-demo-01",
    date: "2026-12-14",
    time: "09:00",
    service: "Psicologia — exemplo fictício",
    unit: "Unidade Centro — fictícia",
    professional: "Profissional Alfa — fictício",
    status: "Disponibilidade simulada",
    detail: "Faixa ilustrativa de manhã; não corresponde a uma reserva real.",
  },
  {
    id: "agenda-demo-02",
    date: "2026-12-16",
    time: "14:00",
    service: "Fisioterapia — exemplo fictício",
    unit: "Unidade Norte — fictícia",
    professional: "Profissional Beta — fictício",
    status: "Conflito ilustrativo",
    detail: "Cenário para revisão de conflito; nenhuma agenda foi consultada.",
  },
  {
    id: "agenda-demo-03",
    date: "2026-12-17",
    time: "10:30",
    service: "Atendimento administrativo — exemplo fictício",
    unit: "Unidade Centro — fictícia",
    professional: "Equipe demonstrativa — fictícia",
    status: "Faixa demonstrativa",
    detail: "Exemplo visual sem pessoa atendida, confirmação ou agendamento.",
  },
  {
    id: "agenda-demo-04",
    date: "2026-12-19",
    time: "08:30",
    service: "Fisioterapia — exemplo fictício",
    unit: "Unidade Norte — fictícia",
    professional: "Profissional Beta — fictício",
    status: "Faixa demonstrativa",
    detail: "Exemplo fictício para a visualização semanal.",
  },
];

const weekdayLabels = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

function getMonday(date: Date) {
  const monday = new Date(date);
  const day = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - day);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatWeek(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatWeekRange(start: Date) {
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  return `${formatter.format(start)} a ${formatter.format(end)}`;
}

export function M11PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [weekStart, setWeekStart] = useState(() =>
    getMonday(new Date(2026, 11, 14)),
  );
  const [range, setRange] = useState<"day" | "week" | "month">("week");
  const [layout, setLayout] = useState<"calendar" | "list">("calendar");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [unitFilter, setUnitFilter] = useState("all");
  const [professionalFilter, setProfessionalFilter] = useState("all");
  const [selectedEvent, setSelectedEvent] = useState<DemoEvent | null>(null);
  const [notice, setNotice] = useState("");
  const [proposalEventId, setProposalEventId] = useState("");
  const [proposal, setProposal] = useState<DemoEvent | null>(null);
  const [proposalModality, setProposalModality] = useState("");
  const [proposalResource, setProposalResource] = useState("");
  const [proposalStatus, setProposalStatus] = useState("");
  const modalityField = module.fields.find((field) => field.id === "modality");
  const resourceField = module.fields.find((field) => field.id === "resource");
  const statusField = module.fields.find((field) => field.id === "status");

  const services = useMemo(
    () => [...new Set(demoEvents.map((event) => event.service))],
    [],
  );
  const units = useMemo(
    () => [...new Set(demoEvents.map((event) => event.unit))],
    [],
  );
  const professionals = useMemo(
    () => [...new Set(demoEvents.map((event) => event.professional))],
    [],
  );
  const filteredEvents = useMemo(
    () =>
      demoEvents.filter(
        (event) =>
          (serviceFilter === "all" || event.service === serviceFilter) &&
          (unitFilter === "all" || event.unit === unitFilter) &&
          (professionalFilter === "all" ||
            event.professional === professionalFilter),
      ),
    [serviceFilter, unitFilter, professionalFilter],
  );
  const rangeStart = new Date(weekStart);
  const rangeEnd = new Date(weekStart);
  if (range === "day") rangeEnd.setDate(rangeStart.getDate() + 1);
  if (range === "week") rangeEnd.setDate(rangeStart.getDate() + 7);
  if (range === "month") {
    rangeStart.setDate(1);
    rangeEnd.setFullYear(
      rangeStart.getFullYear(),
      rangeStart.getMonth() + 1,
      1,
    );
  }
  const weekDays = useMemo(() => {
    const count =
      range === "day"
        ? 1
        : range === "month"
          ? new Date(
              weekStart.getFullYear(),
              weekStart.getMonth() + 1,
              0,
            ).getDate()
          : 7;
    const start =
      range === "month"
        ? new Date(weekStart.getFullYear(), weekStart.getMonth(), 1)
        : new Date(weekStart);
    return Array.from({ length: count }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [range, weekStart]);
  const visibleEvents = filteredEvents.filter(
    (event) =>
      dateKey(rangeStart) <= event.date && event.date < dateKey(rangeEnd),
  );

  function moveRange(amount: number) {
    setWeekStart((current) => {
      const next = new Date(current);
      if (range === "day") next.setDate(next.getDate() + amount);
      else if (range === "week") next.setDate(next.getDate() + amount * 7);
      else {
        next.setDate(1);
        next.setMonth(next.getMonth() + amount);
      }
      return next;
    });
    setSelectedEvent(null);
    setNotice("");
  }

  function showEvent(event: DemoEvent) {
    setSelectedEvent(event);
    setNotice(
      "Detalhes de um cenário fictício; nenhuma agenda foi consultada.",
    );
  }

  return (
    <main className="space-y-6 text-slate-900">
      <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <strong>DEMONSTRAÇÃO.</strong> Todos os compromissos e profissionais são
        fictícios. Esta tela não cria, confirma ou altera agendamentos e não se
        conecta a APIs nem salva dados.
      </div>

      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          {module.name}
        </h1>
        <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
      </header>

      <section
        aria-label="Filtros demonstrativos da agenda"
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2"
      >
        <label className="text-sm font-medium" htmlFor="m11-service-filter">
          Serviço
          <Select
            className="mt-1 font-normal"
            id="m11-service-filter"
            onChange={(event) => {
              setServiceFilter(event.target.value);
              setSelectedEvent(null);
              setNotice("");
            }}
            value={serviceFilter}
          >
            <option value="all">Todos os serviços demonstrativos</option>
            {services.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </Select>
        </label>
        <label className="text-sm font-medium" htmlFor="m11-unit-filter">
          Unidade
          <Select
            className="mt-1 font-normal"
            id="m11-unit-filter"
            onChange={(event) => {
              setUnitFilter(event.target.value);
              setSelectedEvent(null);
              setNotice("");
            }}
            value={unitFilter}
          >
            <option value="all">Todas as unidades demonstrativas</option>
            {units.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </Select>
        </label>
      </section>

      <section
        aria-label="Filtro demonstrativo de profissional"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <label
          className="text-sm font-medium"
          htmlFor="m11-professional-filter"
        >
          Profissional fictício
          <Select
            className="mt-1 font-normal"
            id="m11-professional-filter"
            onChange={(event) => {
              setProfessionalFilter(event.target.value);
              setSelectedEvent(null);
              setNotice("");
            }}
            value={professionalFilter}
          >
            <option value="all">Todos os profissionais demonstrativos</option>
            {professionals.map((professional) => (
              <option key={professional} value={professional}>
                {professional}
              </option>
            ))}
          </Select>
        </label>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-4 sm:p-5">
          <div>
            <h2 className="text-lg font-semibold">Agenda demonstrativa</h2>
            <p aria-live="polite" className="mt-1 text-sm text-slate-600">
              {range === "day"
                ? `Dia ${formatWeek(weekStart)}`
                : range === "week"
                  ? `Semana ${formatWeekRange(weekStart)}`
                  : `Mês ${new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(weekStart)}`}{" "}
              · {visibleEvents.length} exemplos
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="custom"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
              onClick={() => moveRange(-1)}
              type="button"
            >
              {range === "day"
                ? "Dia anterior"
                : range === "week"
                  ? "Semana anterior"
                  : "Mês anterior"}
            </Button>
            <Button
              variant="custom"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
              onClick={() => {
                setWeekStart(new Date(2026, 11, 14));
                setSelectedEvent(null);
                setNotice("");
              }}
              type="button"
            >
              {range === "week"
                ? "Semana demonstrativa"
                : "Período demonstrativo"}
            </Button>
            <Button
              variant="custom"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
              onClick={() => moveRange(1)}
              type="button"
            >
              {range === "day"
                ? "Próximo dia"
                : range === "week"
                  ? "Próxima semana"
                  : "Próximo mês"}
            </Button>
          </div>
        </div>

        <fieldset
          aria-label="Período demonstrativo"
          className="flex gap-2 px-4 pt-3 sm:px-5"
        >
          {(["day", "week", "month"] as const).map((value) => (
            <Button
              variant="custom"
              key={value}
              type="button"
              aria-pressed={range === value}
              onClick={() => {
                if (value === "week") setWeekStart(getMonday(weekStart));
                setRange(value);
                setSelectedEvent(null);
                setNotice("");
              }}
              className={`rounded-lg px-3 py-2 text-sm ${range === value ? "bg-emerald-800 text-white" : "border border-slate-300"}`}
            >
              {value === "day" ? "Dia" : value === "week" ? "Semana" : "Mês"}
            </Button>
          ))}
        </fieldset>

        <div className="flex gap-2 px-4 pt-4 sm:px-5">
          <Button
            variant="custom"
            aria-pressed={layout === "calendar"}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${layout === "calendar" ? "bg-emerald-800 text-white" : "border border-slate-300 hover:bg-slate-50"}`}
            onClick={() => setLayout("calendar")}
            type="button"
          >
            Calendário
          </Button>
          <Button
            variant="custom"
            aria-pressed={layout === "list"}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${layout === "list" ? "bg-emerald-800 text-white" : "border border-slate-300 hover:bg-slate-50"}`}
            onClick={() => setLayout("list")}
            type="button"
          >
            Lista
          </Button>
        </div>

        {layout === "calendar" ? (
          <div className="grid grid-cols-1 gap-px bg-slate-200 p-px sm:grid-cols-2 lg:grid-cols-7">
            {range === "month" &&
              Array.from(
                { length: ((weekDays[0]?.getDay() ?? 0) + 6) % 7 },
                (_, index) => `leading-${index}`,
              ).map((blank) => (
                <div
                  aria-hidden="true"
                  className="min-h-36 bg-white"
                  key={blank}
                />
              ))}
            {weekDays.map((day) => {
              const events = visibleEvents.filter(
                (event) => event.date === dateKey(day),
              );
              return (
                <section
                  aria-label={`${weekdayLabels[(day.getDay() + 6) % 7]} ${day.getDate()} de ${formatWeek(day)}`}
                  className="min-h-36 bg-white p-3"
                  key={dateKey(day)}
                >
                  <h3 className="flex items-center justify-between text-sm font-semibold">
                    <span>{weekdayLabels[(day.getDay() + 6) % 7]}</span>
                    <time dateTime={dateKey(day)}>{day.getDate()}</time>
                  </h3>
                  <div className="mt-3 space-y-2">
                    {events.map((event) => (
                      <Button
                        variant="custom"
                        aria-label={`${event.time}, ${event.service}, ${event.status}. Ver detalhes demonstrativos`}
                        className="block w-full rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-left text-xs text-emerald-950 hover:border-emerald-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                        key={event.id}
                        onClick={() => showEvent(event)}
                        type="button"
                      >
                        <span className="font-semibold">{event.time}</span>
                        <span className="mt-1 block">{event.service}</span>
                        <span className="mt-1 block text-emerald-800">
                          {event.status}
                        </span>
                      </Button>
                    ))}
                    {events.length === 0 && (
                      <p className="text-xs text-slate-600">Sem exemplos</p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto p-4 sm:p-5">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Exemplos fictícios na semana selecionada
              </caption>
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-3">Data e hora</th>
                  <th className="px-3 py-3">Serviço</th>
                  <th className="px-3 py-3">Unidade</th>
                  <th className="px-3 py-3">Profissional fictício</th>
                  <th className="px-3 py-3">Estado demonstrativo</th>
                  <th className="px-3 py-3">Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleEvents.map((event) => (
                  <tr key={event.id}>
                    <td className="whitespace-nowrap px-3 py-3">
                      <time dateTime={`${event.date}T${event.time}`}>
                        {event.date} · {event.time}
                      </time>
                    </td>
                    <td className="px-3 py-3">{event.service}</td>
                    <td className="px-3 py-3">{event.unit}</td>
                    <td className="px-3 py-3">{event.professional}</td>
                    <td className="px-3 py-3">{event.status}</td>
                    <td className="px-3 py-3">
                      <Button
                        variant="custom"
                        className="font-medium text-emerald-800 underline-offset-2 hover:underline"
                        onClick={() => showEvent(event)}
                        type="button"
                      >
                        Ver exemplo
                      </Button>
                    </td>
                  </tr>
                ))}
                {visibleEvents.length === 0 && (
                  <tr>
                    <td
                      className="px-3 py-8 text-center text-slate-500"
                      colSpan={6}
                    >
                      Nenhum exemplo nesta semana para os filtros selecionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedEvent && (
        <section
          aria-labelledby="m11-demo-detail-heading"
          className="rounded-2xl border border-blue-200 bg-blue-50 p-5"
        >
          <h2 className="font-semibold" id="m11-demo-detail-heading">
            Detalhe do exemplo — não é um agendamento
          </h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-slate-600">Serviço</dt>
              <dd className="font-medium">{selectedEvent.service}</dd>
            </div>
            <div>
              <dt className="text-slate-600">Unidade</dt>
              <dd className="font-medium">{selectedEvent.unit}</dd>
            </div>
            <div>
              <dt className="text-slate-600">Profissional</dt>
              <dd className="font-medium">{selectedEvent.professional}</dd>
            </div>
            <div>
              <dt className="text-slate-600">Faixa ilustrativa</dt>
              <dd className="font-medium">
                {selectedEvent.date} · {selectedEvent.time}
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Estado de demonstração</dt>
              <dd className="font-medium">{selectedEvent.status}</dd>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="text-slate-600">Observação</dt>
              <dd className="font-medium">{selectedEvent.detail}</dd>
            </div>
          </dl>
        </section>
      )}

      {notice && (
        <p aria-live="polite" className="text-sm text-emerald-900">
          {notice}
        </p>
      )}

      <section
        aria-labelledby="m11-proposal-title"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <h2 className="font-semibold" id="m11-proposal-title">
          Prévia de proposta fictícia
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Escolha uma faixa de demonstração para revisar os dados. Isto não
          consulta disponibilidade nem cria ou confirma um agendamento.
        </p>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          onSubmit={(event) => {
            event.preventDefault();
            const selected = demoEvents.find(
              (item) => item.id === proposalEventId,
            );
            if (!selected) return;
            setProposal(selected);
          }}
        >
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="m11-proposal-event"
          >
            Faixa sintética
            <Select
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              id="m11-proposal-event"
              onChange={(event) => setProposalEventId(event.target.value)}
              required
              value={proposalEventId}
            >
              <option value="">Selecione um exemplo</option>
              {demoEvents.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.date} · {item.time} · {item.service}
                </option>
              ))}
            </Select>
          </label>
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="m11-proposal-modality"
          >
            {modalityField?.label}
            <Select
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              id="m11-proposal-modality"
              onChange={(event) => setProposalModality(event.target.value)}
              value={proposalModality}
            >
              <option value="">Não informado</option>
              {modalityField?.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </label>
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="m11-proposal-resource"
          >
            {resourceField?.label}
            <TextInput
              autoComplete="off"
              className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              id="m11-proposal-resource"
              onChange={(event) => setProposalResource(event.target.value)}
              placeholder={resourceField?.placeholder}
              value={proposalResource}
            />
          </label>
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="m11-proposal-status"
          >
            {statusField?.label}
            <Select
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              id="m11-proposal-status"
              onChange={(event) => setProposalStatus(event.target.value)}
              value={proposalStatus}
            >
              <option value="">Não informado</option>
              {statusField?.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </label>
          <div className="flex flex-wrap items-end gap-2">
            <Button size="small" type="submit">
              Gerar prévia
            </Button>
            {proposal && (
              <Button
                onClick={() => {
                  setProposal(null);
                  setProposalEventId("");
                  setProposalModality("");
                  setProposalResource("");
                  setProposalStatus("");
                }}
                size="small"
                type="button"
                variant="secondary"
              >
                Limpar prévia
              </Button>
            )}
          </div>
        </form>
        {proposal && (
          <div
            aria-live="polite"
            className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
            role="status"
          >
            <p className="font-semibold">Proposta fictícia em memória</p>
            <p className="mt-1">
              {proposal.date} · {proposal.time} · {proposal.service} ·{" "}
              {proposal.unit} · {proposal.professional}
            </p>
            <dl className="mt-3 grid gap-2 sm:grid-cols-3">
              <div>
                <dt className="font-medium">{modalityField?.label}</dt>
                <dd>{proposalModality || "Não informado"}</dd>
              </div>
              <div>
                <dt className="font-medium">{resourceField?.label}</dt>
                <dd>{proposalResource || "Não informado"}</dd>
              </div>
              <div>
                <dt className="font-medium">{statusField?.label}</dt>
                <dd>{proposalStatus || "Não informado"}</dd>
              </div>
            </dl>
            <p className="mt-2">
              Nenhuma vaga foi reservada. Disponibilidade, conflitos, fuso e
              permissões continuam sem validação institucional.
            </p>
          </div>
        )}
      </section>

      <aside className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <h2 className="font-semibold">Regras ainda não homologadas</h2>
        <p className="mt-2 leading-6">
          Grade, duração, fuso, capacidade, recursos, conflitos concorrentes,
          cancelamentos, reagendamentos, notificações e permissões aguardam
          definição institucional. Nenhum controle desta demonstração reserva
          uma vaga ou altera uma agenda.
        </p>
      </aside>
    </main>
  );
}
