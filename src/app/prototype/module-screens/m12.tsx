"use client";

import { useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";

type View = "overview" | "medicine" | "nursing" | "acceptance";

const views: { id: View; label: string }[] = [
  { id: "overview", label: "Visão geral" },
  { id: "medicine", label: "Medicina" },
  { id: "nursing", label: "Enfermagem" },
  { id: "acceptance", label: "Homologação" },
];

const clinicalAreas = [
  {
    id: "medicine",
    label: "Medicina",
    title: "Espaço clínico indisponível",
    detail:
      "Prontuários, anotações, diagnósticos, exames e condutas não são exibidos nem coletados neste protótipo.",
  },
  {
    id: "nursing",
    label: "Enfermagem",
    title: "Espaço clínico indisponível",
    detail:
      "Registros de enfermagem, sinais vitais, prescrições e procedimentos não são exibidos nem coletados neste protótipo.",
  },
] as const;

export function M12PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [view, setView] = useState<View>("overview");
  const [notice, setNotice] = useState("");
  const activeArea = clinicalAreas.find((area) => area.id === view);

  function showClinicalArea(areaId: (typeof clinicalAreas)[number]["id"]) {
    setView(areaId);
    setNotice("");
    document.getElementById(`m12-tab-${areaId}`)?.focus();
  }

  return (
    <section aria-labelledby="m12-title">
      <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <p className="font-semibold">
          Demonstração somente — uso clínico bloqueado
        </p>
        <p className="mt-1">
          Esta tela usa conteúdo fictício. Não informe dados pessoais nem
          clínicos; nada é enviado ou armazenado.
        </p>
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m12-title"
          >
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
        </div>
        <span className="rounded-full bg-rose-100 px-3 py-1.5 text-sm font-semibold text-rose-900">
          Acesso clínico bloqueado
        </span>
      </header>

      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {module.metrics.map((metric) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={metric.label}
          >
            <p className="text-sm text-slate-500">{metric.label}</p>
            <p className="mt-2 text-xl font-semibold">{metric.value}</p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              {metric.note}
            </p>
          </article>
        ))}
      </div>

      <div
        aria-label="Áreas demonstrativas de medicina e enfermagem"
        className="mt-8 flex gap-2 overflow-x-auto border-b border-slate-200"
        role="tablist"
      >
        {views.map((item) => (
          <Button
            variant="custom"
            aria-controls="m12-tabpanel"
            aria-selected={view === item.id}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${view === item.id ? "border-emerald-700 text-emerald-800" : "border-transparent text-slate-600 hover:text-slate-900"}`}
            id={`m12-tab-${item.id}`}
            key={item.id}
            onClick={() => {
              setView(item.id);
              setNotice("");
            }}
            onKeyDown={(event) => {
              const currentIndex = views.findIndex(
                (candidate) => candidate.id === item.id,
              );
              let nextIndex: number | null = null;

              if (event.key === "ArrowRight")
                nextIndex = (currentIndex + 1) % views.length;
              if (event.key === "ArrowLeft")
                nextIndex = (currentIndex - 1 + views.length) % views.length;
              if (event.key === "Home") nextIndex = 0;
              if (event.key === "End") nextIndex = views.length - 1;

              if (nextIndex !== null) {
                event.preventDefault();
                const nextView = views[nextIndex];
                setView(nextView.id);
                setNotice("");
                document.getElementById(`m12-tab-${nextView.id}`)?.focus();
              }
            }}
            role="tab"
            tabIndex={view === item.id ? 0 : -1}
            type="button"
          >
            {item.label}
          </Button>
        ))}
      </div>

      {notice && (
        <p
          aria-live="polite"
          className="mt-4 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-950"
        >
          {notice}
        </p>
      )}

      {activeArea ? (
        <div
          aria-labelledby={`${activeArea.id}-locked-title`}
          className="mt-6 rounded-2xl border border-rose-200 bg-white p-6"
          id="m12-tabpanel"
          role="tabpanel"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-rose-800">
                {activeArea.label} · acesso não habilitado
              </p>
              <h2
                className="mt-2 text-xl font-semibold"
                id={`${activeArea.id}-locked-title`}
              >
                {activeArea.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                {activeArea.detail}
              </p>
            </div>
            <span className="rounded-full bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-900">
              BLOQUEADO
            </span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-medium">Vínculo profissional</h3>
              <p className="mt-1 text-sm text-slate-600">
                Não configurado nem verificado nesta demonstração.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-medium">Permissão explícita</h3>
              <p className="mt-1 text-sm text-slate-600">
                Não concedida. Nenhuma permissão é herdada automaticamente.
              </p>
            </div>
          </div>
          <Button
            variant="custom"
            className="mt-5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            onClick={() =>
              setNotice(
                `A área de ${activeArea.label.toLowerCase()} permanece bloqueada; nenhum atendimento ou dado clínico foi acessado.`,
              )
            }
            type="button"
          >
            Verificar estado demonstrativo
          </Button>
        </div>
      ) : view === "acceptance" ? (
        <div
          aria-labelledby="m12-tab-acceptance"
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-6"
          id="m12-tabpanel"
          role="tabpanel"
        >
          <h2 className="text-xl font-semibold">{module.screens[3]}</h2>
          <p className="mt-2 text-sm text-slate-600">
            Itens para revisão institucional e profissional antes de qualquer
            operação. Esta lista não libera acesso.
          </p>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {module.flow.map((step, index) => (
              <li className="rounded-xl border border-slate-200 p-4" key={step}>
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Etapa {index + 1}
                </span>
                <p className="mt-1 text-sm leading-6 text-slate-800">{step}</p>
              </li>
            ))}
          </ol>
          <Button
            variant="custom"
            className="mt-5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            onClick={() =>
              setNotice(
                "Checklist de homologação demonstrativo. Não altera permissões nem libera acesso clínico.",
              )
            }
            type="button"
          >
            Revisar checklist
          </Button>
        </div>
      ) : (
        <div
          aria-labelledby="m12-tab-overview"
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-6"
          id="m12-tabpanel"
          role="tabpanel"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">Áreas profissionais</h2>
              <p className="mt-1 text-sm text-slate-600">
                Os cartões abaixo não representam profissionais nem atendimentos
                reais.
              </p>
            </div>
            <span className="rounded-full bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-900">
              0 registros clínicos carregados
            </span>
          </div>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {clinicalAreas.map((area) => (
              <li
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                key={area.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{area.label}</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Sem profissional ou paciente identificado.
                    </p>
                  </div>
                  <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-900">
                    Bloqueado
                  </span>
                </div>
                <Button
                  variant="custom"
                  className="mt-4 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-100"
                  onClick={() => showClinicalArea(area.id)}
                  type="button"
                >
                  Ver gate de {area.label.toLowerCase()}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-6 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-600">
        Maturidade: candidata. A implementação clínica exige protocolos
        aprovados, profissionais habilitados e vinculados, permissões
        específicas, segregação, auditoria e homologação institucional. A
        navegação desta página é somente local e demonstrativa.
      </p>
    </section>
  );
}
