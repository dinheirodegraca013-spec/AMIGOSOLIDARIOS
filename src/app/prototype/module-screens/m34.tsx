"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PrototypeModule, PrototypeRecord } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

const illustrativeBars = [
  { id: "A", height: 24 },
  { id: "B", height: 42 },
  { id: "C", height: 33 },
  { id: "D", height: 58 },
  { id: "E", height: 46 },
  { id: "F", height: 68 },
  { id: "G", height: 39 },
] as const;

export function M34PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [activeScreen, setActiveScreen] = useState(
    module.screens[0] ?? "Painel",
  );
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("Período demonstrativo");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dialogCloseButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [notice, setNotice] = useState(
    "Demonstração: indicadores sem valores calculados e sem conexão com dados institucionais.",
  );
  const effectiveScreen = module.screens.includes(activeScreen)
    ? activeScreen
    : (module.screens[0] ?? "Painel");

  useEffect(() => {
    if (!selectedId) return;

    dialogCloseButtonRef.current?.focus();
    return () => openerRef.current?.focus();
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedId(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedId]);

  const visibleIndicators = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return module.records.filter(({ values }) =>
      Object.values(values)
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedQuery),
    );
  }, [module.records, query]);
  const selectedIndicator = module.records.find(({ id }) => id === selectedId);
  if (selectedId !== null && !selectedIndicator) {
    setSelectedId(null);
  }
  const restrictedScreen = effectiveScreen
    .toLocaleLowerCase("pt-BR")
    .includes("bloqueado");

  function changePeriod(value: string) {
    setPeriod(value);
    setNotice(
      `${value} selecionado apenas para visualizar o controle. Nenhum período foi consultado nem calculado.`,
    );
  }

  function openIndicator(record: PrototypeRecord) {
    openerRef.current = document.activeElement as HTMLElement | null;
    setSelectedId(record.id);
    setNotice(
      "Detalhes do catálogo abertos localmente. Fonte, fórmula e escopo ainda não foram homologados.",
    );
  }

  return (
    <section aria-labelledby="m34-title" className="space-y-6">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <p className="font-semibold">
          M34 — painel demonstrativo, sem resultados reais
        </p>
        <p className="mt-1 leading-6">
          Cartões e gráfico mostram somente a estrutura visual. Não exibem,
          consultam ou calculam dados da instituição. Indicadores de saúde,
          finanças e território permanecem bloqueados; nenhum dado político é
          usado.
        </p>
      </div>

      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h1 className="mt-1 text-2xl font-semibold" id="m34-title">
          Business Intelligence — estrutura de indicadores
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          {module.description}
        </p>
      </header>

      <fieldset className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_1fr_auto]">
        <legend className="sr-only">Controles locais do painel</legend>
        <label className="text-sm font-medium" htmlFor="m34-period">
          Período de demonstração
          <Select
            className="mt-1 font-normal"
            id="m34-period"
            onChange={(event) => changePeriod(event.target.value)}
            value={period}
          >
            <option>Período demonstrativo</option>
            <option>Janela A — exemplo</option>
            <option>Janela B — exemplo</option>
            <option>Janela C — exemplo</option>
          </Select>
        </label>
        <label className="text-sm font-medium" htmlFor="m34-search">
          Pesquisar catálogo
          <TextInput
            className="mt-1 font-normal"
            id="m34-search"
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedId(null);
            }}
            placeholder="Nome ou fonte do indicador"
            type="search"
            value={query}
          />
        </label>
        <Button
          variant="custom"
          className="self-end rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          onClick={() => {
            setQuery("");
            changePeriod("Período demonstrativo");
          }}
          type="button"
        >
          Limpar filtros
        </Button>
      </fieldset>

      <p
        aria-live="polite"
        className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
      >
        {notice}
      </p>

      <nav
        aria-label="Telas demonstrativas de BI"
        className="flex gap-2 overflow-x-auto border-b border-slate-200"
      >
        {module.screens.map((screen) => (
          <Button
            variant="custom"
            aria-current={effectiveScreen === screen ? "page" : undefined}
            className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium ${effectiveScreen === screen ? "border-emerald-700 text-emerald-900" : "border-transparent text-slate-600 hover:text-slate-900"}`}
            key={screen}
            onClick={() => {
              setActiveScreen(screen);
              setSelectedId(null);
              setNotice(
                `${screen}: visualização local do catálogo. Nenhum resultado foi consultado ou calculado.`,
              );
            }}
            type="button"
          >
            {screen}
          </Button>
        ))}
      </nav>

      {restrictedScreen ? (
        <section
          aria-labelledby="m34-restricted-title"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-6"
        >
          <h3
            className="text-lg font-semibold text-amber-950"
            id="m34-restricted-title"
          >
            Recorte indisponível para demonstração
          </h3>
          <p className="mt-2 text-sm leading-6 text-amber-950">
            {effectiveScreen} permanece bloqueado. Nenhum indicador, gráfico ou
            dado foi consultado. A definição de finalidade, permissões,
            agregação mínima e homologação institucional é necessária antes de
            qualquer integração.
          </p>
        </section>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {module.metrics.map((metric) => (
              <article
                className="rounded-2xl border border-slate-200 bg-white p-5"
                key={metric.label}
              >
                <h3 className="text-sm font-medium text-slate-600">
                  {metric.label}
                </h3>
                <p className="mt-2 text-2xl font-semibold tabular-nums">—</p>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  {metric.note}
                </p>
                <span className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                  Sem cálculo
                </span>
              </article>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
            <figure className="rounded-2xl border border-slate-200 bg-white p-5">
              <figcaption>
                <h3 className="font-semibold">Gráfico demonstrativo</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {period} · barras decorativas, sem escala nem valor de
                  atendimento.
                </p>
              </figcaption>
              <div
                aria-label="Barras ilustrativas sem valores mensuráveis"
                className="mt-6 flex h-44 items-end justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3"
                role="img"
              >
                {illustrativeBars.map(({ height, id }) => (
                  <span
                    aria-hidden="true"
                    className="w-full max-w-10 rounded-t-md bg-emerald-700/60"
                    key={id}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-600">
                Forma visual arbitrária. Não representa volume, tendência, meta,
                resultado, unidade ou intervalo temporal.
              </p>
            </figure>

            <aside className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-semibold">
                Governança antes de qualquer cálculo
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
                <li>Definir fonte autorizada e evento de origem.</li>
                <li>Homologar unidade de contagem, fórmula, período e fuso.</li>
                <li>Validar filtros por instituição, unidade e setor.</li>
                <li>
                  Bloquear recortes clínicos, financeiros e territoriais até
                  aprovação.
                </li>
                <li>Verificar agregação mínima e risco de reidentificação.</li>
              </ul>
              <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-600">
                Indicadores de pessoas únicas, visitas, solicitações e
                atendimentos continuam sem valores porque suas definições e
                fontes não foram homologadas.
              </p>
            </aside>
          </div>

          <section
            aria-labelledby="m34-catalog-title"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-100 p-5">
              <h3 className="font-semibold" id="m34-catalog-title">
                Catálogo de indicadores candidatos
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                {visibleIndicators.length} itens · nenhuma métrica calculada
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <caption className="sr-only">
                  Indicadores candidatos e gates de uso
                </caption>
                <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    {module.columns.map((column) => (
                      <th
                        className="px-4 py-3 font-semibold"
                        key={column.id}
                        scope="col"
                      >
                        {column.label}
                      </th>
                    ))}
                    <th className="px-4 py-3 font-semibold" scope="col">
                      Detalhes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleIndicators.map((record) => (
                    <tr key={record.id}>
                      {module.columns.map((column) => (
                        <td className="px-4 py-3 align-top" key={column.id}>
                          {record.values[column.id] ?? "—"}
                        </td>
                      ))}
                      <td className="px-4 py-3 align-top">
                        <Button
                          variant="custom"
                          className="rounded-lg border border-emerald-800 px-3 py-2 font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                          onClick={() => openIndicator(record)}
                          type="button"
                        >
                          Revisar definição
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {visibleIndicators.length === 0 && (
                    <tr>
                      <td
                        className="px-4 py-8 text-center text-slate-600"
                        colSpan={module.columns.length + 1}
                      >
                        Nenhum indicador corresponde à busca.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {selectedIndicator && (
            <div
              aria-labelledby="m34-detail-title"
              aria-modal="true"
              className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4"
              role="dialog"
            >
              <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold" id="m34-detail-title">
                      Definição candidata do indicador
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Revisão somente visual; não existe fórmula ativa.
                    </p>
                  </div>
                  <Button
                    variant="custom"
                    aria-label="Fechar detalhes"
                    className="rounded-lg px-3 py-1 text-xl text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
                    onClick={() => setSelectedId(null)}
                    ref={dialogCloseButtonRef}
                    type="button"
                  >
                    ×
                  </Button>
                </div>
                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  {module.columns.map((column) => (
                    <div
                      className="rounded-xl border border-slate-200 p-3"
                      key={column.id}
                    >
                      <dt className="text-xs font-semibold text-slate-600">
                        {column.label}
                      </dt>
                      <dd className="mt-1 text-sm text-slate-900">
                        {selectedIndicator.values[column.id] ?? "—"}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
                  Fonte, fórmula, escopo, agregação mínima e permissão continuam
                  pendentes de homologação institucional.
                </p>
              </section>
            </div>
          )}
        </>
      )}

      <p className="text-xs leading-5 text-slate-600">{module.notice}</p>
    </section>
  );
}
