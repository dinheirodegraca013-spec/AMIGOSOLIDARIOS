"use client";

import { useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select } from "../../../components/ui/fields";

type View = "overview" | "agenda" | "fields" | "gates";
type ModalityFilter = "Todas" | "Presencial" | "Domiciliar";

const views: { id: View; label: string }[] = [
  { id: "overview", label: "Visão geral" },
  { id: "agenda", label: "Agenda fictícia" },
  { id: "fields", label: "Campos candidatos" },
  { id: "gates", label: "Gates" },
];

const agendaExamples = [
  {
    id: "demo-slot-1",
    label: "Bloco demonstrativo 01",
    modality: "Presencial",
  },
  {
    id: "demo-slot-2",
    label: "Bloco demonstrativo 02",
    modality: "Domiciliar",
  },
  {
    id: "demo-slot-3",
    label: "Bloco demonstrativo 03",
    modality: "Presencial",
  },
];

export function M14PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [view, setView] = useState<View>("overview");
  const [modalityFilter, setModalityFilter] = useState<ModalityFilter>("Todas");
  const [expandedAgendaExampleId, setExpandedAgendaExampleId] = useState<
    string | null
  >(null);
  const visibleAgendaExamples = agendaExamples.filter(
    (item) => modalityFilter === "Todas" || item.modality === modalityFilter,
  );

  return (
    <section aria-labelledby="m14-title" className="space-y-6">
      <div
        className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        role="status"
      >
        <p className="text-sm font-bold uppercase tracking-wide">
          Fisioterapia demonstrativa — acesso clínico bloqueado
        </p>
        <p className="mt-2 text-sm leading-6">
          Não informe dados pessoais ou clínicos. Esta tela não coleta nem
          armazena informações, não acessa prontuários e não cria atendimentos.
          Agenda e cartões são exemplos visuais sem vínculo com pessoas reais.
        </p>
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m14-title"
          >
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
        </div>
        <span className="rounded-full bg-rose-100 px-3 py-1.5 text-sm font-semibold text-rose-900">
          Gate profissional fechado
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {module.metrics.map((metric) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={metric.label}
          >
            <p className="text-sm text-slate-500">{metric.label}</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">
              {metric.value}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              {metric.note}
            </p>
          </article>
        ))}
      </div>

      <nav
        aria-label="Navegação demonstrativa de fisioterapia"
        className="flex gap-2 overflow-x-auto border-b border-slate-200"
      >
        {views.map((item) => (
          <Button
            variant="custom"
            aria-pressed={view === item.id}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${view === item.id ? "border-emerald-700 text-emerald-800" : "border-transparent text-slate-600 hover:text-slate-900"}`}
            key={item.id}
            onClick={() => {
              setView(item.id);
              setExpandedAgendaExampleId(null);
            }}
            type="button"
          >
            {item.label}
          </Button>
        ))}
      </nav>

      {view === "agenda" ? (
        <section aria-labelledby="m14-agenda-title" className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold" id="m14-agenda-title">
              Agenda demonstrativa
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Cartões estáticos para demonstrar a navegação; não representam
              disponibilidade, horários aprovados ou sessões agendadas.
            </p>
            <label
              className="mt-4 block max-w-xs text-sm font-medium text-slate-800"
              htmlFor="m14-modality-filter"
            >
              Filtrar exemplos por modalidade
              <Select
                className="mt-1 w-full"
                id="m14-modality-filter"
                onChange={(event) => {
                  setModalityFilter(event.target.value as ModalityFilter);
                  setExpandedAgendaExampleId(null);
                }}
                value={modalityFilter}
              >
                <option value="Todas">Todas</option>
                <option value="Presencial">Presencial</option>
                <option value="Domiciliar">Domiciliar</option>
              </Select>
            </label>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {visibleAgendaExamples.map((item) => (
              <li
                className="rounded-2xl border border-slate-200 bg-white p-5"
                key={item.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Exemplo fictício · sem agendamento
                    </p>
                    <h3 className="mt-2 font-semibold text-slate-900">
                      {item.label}
                    </h3>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {item.modality}
                  </span>
                </div>
                <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-600">
                  Nenhuma pessoa, profissional ou sessão está vinculada.
                </p>
                <Button
                  variant="custom"
                  aria-expanded={expandedAgendaExampleId === item.id}
                  aria-controls={
                    expandedAgendaExampleId === item.id
                      ? `m14-example-details-${item.id}`
                      : undefined
                  }
                  className="mt-4 rounded-lg border border-emerald-700 px-3 py-2 text-sm font-medium text-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  onClick={() =>
                    setExpandedAgendaExampleId((current) =>
                      current === item.id ? null : item.id,
                    )
                  }
                  type="button"
                >
                  {expandedAgendaExampleId === item.id
                    ? "Ocultar explicação"
                    : "Ver explicação"}
                </Button>
                {expandedAgendaExampleId === item.id && (
                  <p
                    className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm leading-5 text-emerald-950"
                    id={`m14-example-details-${item.id}`}
                  >
                    Este cartão existe apenas para demonstrar a interface. Não é
                    um horário, reserva ou compromisso disponível.
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p aria-live="polite" className="text-sm text-slate-600">
            {visibleAgendaExamples.length} exemplos fictícios visíveis. Isso não
            representa horários disponíveis.
          </p>
        </section>
      ) : view === "fields" ? (
        <section
          aria-labelledby="m14-fields-title"
          className="rounded-2xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-xl font-semibold" id="m14-fields-title">
            Campos previstos no escopo
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Rótulos apresentados para revisão visual. Todos permanecem
            candidatos; nenhum campo abaixo é um formulário editável ou recebe
            conteúdo clínico.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {module.fields.map((field) => (
              <li
                className="rounded-xl border border-amber-200 bg-amber-50/50 p-4"
                key={field.id}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-slate-900">
                    {field.label}
                  </span>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">
                    Candidato
                  </span>
                </div>
                {field.options && (
                  <p className="mt-2 text-xs text-slate-600">
                    Opções propostas: {field.options.join(" / ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : view === "gates" ? (
        <section
          aria-labelledby="m14-gates-title"
          className="rounded-2xl border border-rose-200 bg-white p-6"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-rose-800">
            Nenhum acesso profissional foi concedido
          </p>
          <h2 className="mt-2 text-xl font-semibold" id="m14-gates-title">
            Condições para uma etapa futura
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li>
              Homologar protocolos e campos com profissionais habilitados.
            </li>
            <li>
              Definir vínculo assistencial, finalidade e autorização por escopo.
            </li>
            <li>
              Aprovar autoria, correções, retenção, materiais e critérios de
              alta.
            </li>
            <li>
              Implementar e testar segregação clínica, auditoria e controles de
              acesso.
            </li>
          </ul>
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
            A direção, gerência e papéis administrativos não recebem conteúdo
            clínico por hierarquia. Esta navegação local não altera permissões.
          </p>
        </section>
      ) : (
        <section
          aria-labelledby="m14-overview-title"
          className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(16rem,1fr)]"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold" id="m14-overview-title">
              Fisioterapia — estrutura candidata
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              O escopo relaciona avaliação inicial e funcional, plano,
              procedimentos, sessões, materiais, evolução, reavaliações, faltas,
              retornos e alta. A tela mostra apenas esses títulos; não define
              protocolos ou conteúdo clínico.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {module.fields.slice(0, 4).map((field) => (
                <article
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  key={field.id}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                    Campo candidato
                  </p>
                  <h3 className="mt-2 font-medium text-slate-900">
                    {field.label}
                  </h3>
                </article>
              ))}
            </div>
          </div>
          <aside className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="font-semibold text-amber-950">
              Antes de qualquer uso
            </h2>
            <p className="mt-3 text-sm leading-6 text-amber-950">
              É necessário profissional habilitado, vínculo assistencial e
              autorização explícita. Protocolos, campos clínicos, autoria,
              retenção e critérios de alta aguardam homologação.
            </p>
            <Button
              variant="custom"
              className="mt-5 rounded-lg border border-amber-400 bg-white px-4 py-2 text-sm font-medium text-amber-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
              onClick={() => setView("gates")}
              type="button"
            >
              Ver condições do gate
            </Button>
          </aside>
        </section>
      )}

      <p className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-600">
        Protótipo visual somente. A navegação é local; não há coleta, API,
        persistência, acesso a prontuário ou agendamento. Todos os campos e
        fluxos são candidatos até homologação profissional e institucional.
      </p>
    </section>
  );
}
