"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select } from "../../../components/ui/fields";

type DemoEvent = {
  id: string;
  title: string;
  type: string;
  date: string;
  stage: string;
  status: string;
};

type ViewMode = "calendar" | "list";

const initialDemoDates = ["2026-12-18", "2026-12-22", "2026-12-27"];

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}

export function M24PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [events, setEvents] = useState<DemoEvent[]>(() =>
    module.records.map((record, index) => ({
      id: record.id,
      title: record.values.title ?? "Ação fictícia",
      type: record.values.type ?? "Formato demonstrativo",
      date: initialDemoDates[index % initialDemoDates.length] ?? "2026-12-18",
      stage: record.values.stage ?? "Planejamento",
      status: record.values.status ?? "Somente demonstração",
    })),
  );
  const [monthOffset, setMonthOffset] = useState(0);
  const [mode, setMode] = useState<ViewMode>("calendar");
  const [stageFilter, setStageFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<DemoEvent | null>(null);
  const [notice, setNotice] = useState("");

  const month = useMemo(
    () => new Date(2026, 11 + monthOffset, 1),
    [monthOffset],
  );
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingDays = new Date(year, monthIndex, 1).getDay();
  const monthLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(month);

  const monthEvents = useMemo(
    () =>
      events.filter((event) =>
        event.date.startsWith(dateKey(year, monthIndex, 1).slice(0, 7)),
      ),
    [events, monthIndex, year],
  );
  const availableStages = useMemo(
    () => [...new Set(events.map((event) => event.stage))],
    [events],
  );
  const filteredEvents = useMemo(
    () =>
      monthEvents.filter((event) => {
        const matchesStage =
          stageFilter === "all" || event.stage === stageFilter;
        const matchesDate = !selectedDate || event.date === selectedDate;
        return matchesStage && matchesDate;
      }),
    [monthEvents, selectedDate, stageFilter],
  );
  const calendarCells: Array<number | null> = [
    ...Array.from({ length: leadingDays }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  function moveMonth(amount: number) {
    setMonthOffset((offset) => Math.max(-12, Math.min(12, offset + amount)));
    setSelectedDate(null);
    setSelectedEvent(null);
  }

  function addSyntheticDraft() {
    const next: DemoEvent = {
      id: `M24-demo-local-${events.length + 1}`,
      title: "Ação comunitária — exemplo fictício",
      type: "Ação comunitária",
      date: dateKey(year, monthIndex, 15),
      stage: "Rascunho demonstrativo",
      status: "Não agendada — simulação local",
    };
    setEvents((current) => [...current, next]);
    setSelectedDate(next.date);
    setSelectedEvent(next);
    setNotice(
      "Exemplo inserido somente nesta tela. Nada foi enviado ou persistido.",
    );
  }

  return (
    <main className="space-y-6">
      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5 text-blue-950">
        <p className="text-xs font-semibold uppercase tracking-wide">
          {module.group} · {module.id} · implementação candidata
        </p>
        <h1 className="mt-2 text-2xl font-semibold">{module.name}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6">{module.description}</p>
        <p className="mt-3 text-sm font-medium">
          Demonstração com cenários fictícios: sem inscrições, presença,
          comunicação, API ou persistência. Não informe dados reais.
        </p>
      </section>

      <section
        aria-label="Indicadores demonstrativos"
        className="grid gap-4 sm:grid-cols-3"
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

      <section
        aria-labelledby="m24-planner-title"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold" id="m24-planner-title">
              Agenda demonstrativa
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
              Datas e atividades são exemplos inventados. A agenda não reserva
              espaços, equipes ou recursos institucionais.
            </p>
          </div>
          <Button
            variant="custom"
            className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            onClick={addSyntheticDraft}
            type="button"
          >
            Adicionar exemplo fictício
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="custom"
              aria-label="Mês anterior"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
              disabled={monthOffset <= -12}
              onClick={() => moveMonth(-1)}
              type="button"
            >
              ←
            </Button>
            <h3
              aria-live="polite"
              className="min-w-40 text-center font-semibold capitalize"
            >
              {monthLabel}
            </h3>
            <Button
              variant="custom"
              aria-label="Próximo mês"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
              disabled={monthOffset >= 12}
              onClick={() => moveMonth(1)}
              type="button"
            >
              →
            </Button>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                className="mb-1 block text-sm font-medium"
                htmlFor="m24-stage-filter"
              >
                Filtrar etapa demonstrativa
              </label>
              <Select
                className="w-auto text-sm focus-visible:ring-emerald-800"
                fieldSize="small"
                id="m24-stage-filter"
                onChange={(event) => {
                  const nextStage = event.target.value;
                  setStageFilter(nextStage);
                  if (
                    selectedEvent &&
                    nextStage !== "all" &&
                    selectedEvent.stage !== nextStage
                  ) {
                    setSelectedEvent(null);
                  }
                }}
                value={stageFilter}
              >
                <option value="all">Todas</option>
                {availableStages.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </Select>
            </div>
            {(stageFilter !== "all" || selectedDate) && (
              <Button
                variant="custom"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
                onClick={() => {
                  setStageFilter("all");
                  setSelectedDate(null);
                  setSelectedEvent(null);
                }}
                type="button"
              >
                Limpar filtros
              </Button>
            )}
            <fieldset className="flex rounded-lg border border-slate-300 p-1">
              <legend className="sr-only">Modo de visualização</legend>
              {(["calendar", "list"] as const).map((view) => (
                <Button
                  variant="custom"
                  aria-pressed={mode === view}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800 ${mode === view ? "bg-emerald-800 text-white" : "text-slate-700 hover:bg-slate-100"}`}
                  key={view}
                  onClick={() => setMode(view)}
                  type="button"
                >
                  {view === "calendar" ? "Calendário" : "Lista"}
                </Button>
              ))}
            </fieldset>
          </div>
        </div>

        {mode === "calendar" ? (
          <div className="mt-5">
            <div
              aria-hidden="true"
              className="grid grid-cols-7 border-b border-slate-200 pb-2 text-center text-xs font-semibold uppercase text-slate-500"
            >
              {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <ol
              aria-label={`Calendário demonstrativo de ${monthLabel}`}
              className="mt-2 grid list-none grid-cols-7 gap-1 p-0"
            >
              {calendarCells.map((day, index) => {
                const key = day
                  ? dateKey(year, monthIndex, day)
                  : `blank-${index}`;
                const dayEvents = day
                  ? monthEvents.filter(
                      (event) =>
                        event.date === key &&
                        (stageFilter === "all" || event.stage === stageFilter),
                    )
                  : [];
                const activeDay = selectedDate === key;
                return (
                  <li className="min-h-24 min-w-0" key={key}>
                    {day ? (
                      <Button
                        variant="custom"
                        aria-label={`${day} de ${monthLabel}, ${dayEvents.length} ${dayEvents.length === 1 ? "exemplo fictício" : "exemplos fictícios"}`}
                        aria-pressed={activeDay}
                        className={`h-full min-h-24 w-full rounded-lg border p-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800 ${activeDay ? "border-emerald-700 bg-emerald-50" : "border-slate-200 hover:bg-slate-50"}`}
                        onClick={() => {
                          setSelectedDate(activeDay ? null : key);
                          setSelectedEvent(null);
                        }}
                        type="button"
                      >
                        <span className="text-sm font-semibold">{day}</span>
                        <span className="mt-1 block space-y-1">
                          {dayEvents.slice(0, 2).map((event) => (
                            <span
                              className="block truncate rounded bg-emerald-100 px-1.5 py-1 text-[11px] text-emerald-950"
                              key={event.id}
                            >
                              {event.title}
                            </span>
                          ))}
                          {dayEvents.length > 2 && (
                            <span className="block text-[11px] text-slate-600">
                              +{dayEvents.length - 2} exemplos
                            </span>
                          )}
                        </span>
                      </Button>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="block h-full min-h-24 rounded-lg bg-slate-50"
                      />
                    )}
                  </li>
                );
              })}
            </ol>
            <p aria-live="polite" className="mt-3 text-sm text-slate-600">
              {filteredEvents.length}{" "}
              {filteredEvents.length === 1
                ? "exemplo fictício visível"
                : "exemplos fictícios visíveis"}{" "}
              em {monthLabel}
              {selectedDate ? " na data selecionada" : ""}.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {filteredEvents.length ? (
              filteredEvents.map((event) => (
                <Button
                  variant="custom"
                  aria-pressed={selectedEvent?.id === event.id}
                  className={`w-full rounded-xl border p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800 ${selectedEvent?.id === event.id ? "border-emerald-700 bg-emerald-50" : "border-slate-200 hover:bg-slate-50"}`}
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  type="button"
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">{event.title}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                      {event.stage}
                    </span>
                  </span>
                  <span className="mt-2 block text-sm text-slate-600">
                    {formatDate(event.date)} · {event.type}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {event.status}
                  </span>
                </Button>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
                Não há exemplos fictícios nesta data e etapa.
              </p>
            )}
          </div>
        )}
      </section>

      {selectedEvent && (
        <section
          aria-labelledby="m24-detail-title"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold" id="m24-detail-title">
                Detalhes do cenário fictício
              </h2>
              <p className="mt-1 text-sm text-slate-700">
                Somente visualização; nenhum evento foi agendado.
              </p>
            </div>
            <Button
              variant="custom"
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
              onClick={() => setSelectedEvent(null)}
              type="button"
            >
              Fechar detalhes
            </Button>
          </div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Ação", selectedEvent.title],
              ["Formato", selectedEvent.type],
              ["Data do cenário", formatDate(selectedEvent.date)],
              ["Etapa ilustrativa", selectedEvent.stage],
            ].map(([label, value]) => (
              <div
                className="rounded-lg border border-emerald-100 bg-white p-3"
                key={label}
              >
                <dt className="text-xs font-medium text-slate-600">{label}</dt>
                <dd className="mt-1 text-sm font-medium text-slate-950">
                  {value}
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

      <p
        className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
        role="note"
      >
        {module.notice ?? "Demonstração visual sem operação real."}
      </p>
    </main>
  );
}
