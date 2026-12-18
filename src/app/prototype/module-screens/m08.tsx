"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PrototypeModule, PrototypeRecord } from "@/lib/prototype/types";

export function M08PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [notice, setNotice] = useState(
    "Demonstração local: os encaminhamentos e retornos são fictícios; nada é enviado ou persistido.",
  );

  const statuses = useMemo(
    () => [...new Set(module.records.map(({ values }) => values.status ?? ""))],
    [module.records],
  );
  const visibleRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return module.records.filter(({ values }) => {
      const isExternal = Boolean(
        values.externalDestination && values.externalDestination !== "—",
      );
      const destinationMatches =
        destinationFilter === "all" ||
        (destinationFilter === "external" && isExternal) ||
        (destinationFilter === "internal" && !isExternal);
      const statusMatches =
        statusFilter === "all" || values.status === statusFilter;
      const queryMatches = Object.values(values)
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedQuery);
      return destinationMatches && statusMatches && queryMatches;
    });
  }, [destinationFilter, module.records, query, statusFilter]);

  const selected =
    visibleRecords.find((record) => record.id === selectedId) ?? null;

  useEffect(() => {
    if (selectedId && !selected) {
      setSelectedId(null);
      setNotice(
        "O detalhe foi fechado porque o registro não corresponde mais aos filtros atuais.",
      );
    }
  }, [selected, selectedId]);

  useEffect(() => {
    if (!selected) return;

    function handleDialogKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedId(null);
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.tabIndex >= 0);
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (active === last || !dialog.contains(active))
      ) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleDialogKeydown);
    return () => window.removeEventListener("keydown", handleDialogKeydown);
  }, [selected]);

  useEffect(() => {
    if (selected) {
      closeButtonRef.current?.focus();
      return;
    }

    if (!selectedId && triggerRef.current?.isConnected) {
      triggerRef.current.focus();
    }
  }, [selected, selectedId]);

  function openDetails(record: PrototypeRecord, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    setSelectedId(record.id);
    setNotice(
      "Detalhe aberto somente para consulta dos exemplos sintéticos. Nenhum encaminhamento foi realizado.",
    );
  }

  return (
    <section aria-labelledby="m08-title" className="space-y-6">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <p className="font-semibold">Demonstração M08 — operação desativada</p>
        <p className="mt-1">
          Encaminhamentos, autorização, compartilhamento externo, prazos e
          retorno são exemplos candidatos. Não há envio, API ou persistência.
        </p>
      </div>

      <header>
        <p className="text-sm font-semibold text-emerald-800">
          {module.group} · {module.id}
        </p>
        <h2 className="mt-1 text-2xl font-semibold" id="m08-title">
          Encaminhamentos e acompanhamento demonstrativos
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          {module.description}
        </p>
      </header>

      <fieldset
        aria-label="Resumo dos exemplos"
        className="grid gap-3 sm:grid-cols-3"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Exemplos visíveis</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {visibleRecords.length}
          </p>
          <p className="text-xs text-slate-500">sem registros operacionais</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Envio externo</p>
          <p className="mt-1 text-lg font-semibold">Desativado</p>
          <p className="text-xs text-slate-500">autorização não homologada</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Retornos</p>
          <p className="mt-1 text-lg font-semibold">Somente demonstração</p>
          <p className="text-xs text-slate-500">
            retorno não significa serviço realizado
          </p>
        </div>
      </fieldset>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1fr)_minmax(12rem,1fr)_auto] md:items-end">
        <label className="text-sm font-medium" htmlFor="m08-search">
          Pesquisar exemplos
          <input
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
            id="m08-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Protocolo ou destino fictício"
            type="search"
            value={query}
          />
        </label>
        <label className="text-sm font-medium" htmlFor="m08-destination">
          Tipo de destino
          <select
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
            id="m08-destination"
            onChange={(event) => setDestinationFilter(event.target.value)}
            value={destinationFilter}
          >
            <option value="all">Todos</option>
            <option value="internal">Interno</option>
            <option value="external">Externo</option>
          </select>
        </label>
        <label className="text-sm font-medium" htmlFor="m08-status">
          Etapa demonstrativa
          <select
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
            id="m08-status"
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option value="all">Todas</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <button
          className="min-h-10 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={
            !query && destinationFilter === "all" && statusFilter === "all"
          }
          onClick={() => {
            setQuery("");
            setDestinationFilter("all");
            setStatusFilter("all");
            setSelectedId(null);
            setNotice("Filtros da demonstração removidos.");
          }}
          type="button"
        >
          Limpar filtros
        </button>
      </div>

      <p
        aria-live="polite"
        className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
      >
        {notice}
      </p>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <caption className="sr-only">
            Encaminhamentos sintéticos para demonstração M08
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
                Ação local
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRecords.map((record) => (
              <tr key={record.id}>
                {module.columns.map((column) => (
                  <td className="px-4 py-3 align-top" key={column.id}>
                    {record.values[column.id] ?? "—"}
                  </td>
                ))}
                <td className="px-4 py-3 align-top">
                  <button
                    aria-label={`Abrir detalhes de ${record.values.protocol ?? record.id}`}
                    className="rounded-lg border border-emerald-800 px-3 py-2 font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                    onClick={(event) =>
                      openDetails(record, event.currentTarget)
                    }
                    type="button"
                  >
                    Abrir detalhes
                  </button>
                </td>
              </tr>
            ))}
            {visibleRecords.length === 0 && (
              <tr>
                <td
                  className="px-4 py-8 text-center text-slate-600"
                  colSpan={module.columns.length + 1}
                >
                  Nenhum exemplo corresponde aos filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-semibold">Etapas do fluxo candidato</h3>
        <ol className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
          {module.flow.map((step, index) => (
            <li className="flex gap-3" key={step}>
              <span className="font-semibold text-emerald-800">
                {index + 1}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {selected && (
        <div
          aria-labelledby="m08-detail-title"
          aria-modal="true"
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4"
          ref={dialogRef}
          role="dialog"
          tabIndex={-1}
        >
          <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold" id="m08-detail-title">
                  Detalhes do exemplo {selected.values.protocol ?? "M08"}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Consulta local de valores fictícios. Sem envio, gravação ou
                  compartilhamento.
                </p>
              </div>
              <button
                aria-label="Fechar detalhes"
                className="rounded-lg px-3 py-1 text-xl text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800"
                onClick={() => setSelectedId(null)}
                ref={closeButtonRef}
                type="button"
              >
                ×
              </button>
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
                    {selected.values[column.id] ?? "—"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      )}

      <p className="text-xs leading-5 text-slate-600">{module.notice}</p>
    </section>
  );
}
