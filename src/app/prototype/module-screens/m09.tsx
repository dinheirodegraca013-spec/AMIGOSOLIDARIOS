"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextArea, TextInput } from "../../../components/ui/fields";

export function M09PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [allRecords, setAllRecords] = useState(module.records);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [service, setService] = useState("");
  const [status, setStatus] = useState("");
  const [outcome, setOutcome] = useState("");
  const [returnNeeded, setReturnNeeded] = useState("Não");
  const [submissionAttempted, setSubmissionAttempted] = useState(false);
  const [candidateFields, setCandidateFields] = useState<
    Record<string, string>
  >({});
  const [nextId, setNextId] = useState(1);
  const requiredFields = [
    { id: "m09-service", value: service, message: "Selecione o serviço." },
    { id: "m09-status", value: status, message: "Selecione a situação." },
    {
      id: "m09-outcome",
      value: outcome,
      message: "Selecione o resultado.",
    },
  ];
  const missingFields = requiredFields.filter((field) => !field.value);

  const records = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return allRecords.filter((record) => {
      const matchesQuery =
        !normalizedQuery ||
        module.columns.some((column) =>
          (record.values[column.id] ?? "")
            .toLocaleLowerCase("pt-BR")
            .includes(normalizedQuery),
        );
      const matchesStatus =
        !statusFilter || record.values.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [allRecords, module.columns, query, statusFilter]);
  const selectedRecord = records.find(({ id }) => id === selectedId);

  function addDemoRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmissionAttempted(true);
    if (missingFields.length > 0) {
      setNotice("");
      event.currentTarget
        .querySelector<HTMLElement>(`#${missingFields[0].id}`)
        ?.focus();
      return;
    }

    const id = `M09-demo-new-${nextId}`;
    setAllRecords((current) => [
      {
        id,
        values: {
          service,
          unit: "Unidade demonstrativa",
          status,
          outcome: `${outcome} · retorno: ${returnNeeded.toLowerCase()}`,
          ...candidateFields,
          updatedAt: "Agora — demonstração local",
        },
      },
      ...current,
    ]);
    setNextId((current) => current + 1);
    setSelectedId(id);
    setNotice(
      "Atendimento fictício adicionado somente nesta tela. Nenhuma pessoa real, API ou registro institucional foi alterado.",
    );
    setSubmissionAttempted(false);
    setService("");
    setStatus("");
    setOutcome("");
    setReturnNeeded("Não");
    setCandidateFields({});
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
          Demonstração somente: dados fictícios, sem acesso institucional, API
          ou persistência. Não insira dados pessoais ou clínicos.
        </p>
      </section>

      <section
        aria-label="Resumo demonstrativo"
        className="grid gap-4 md:grid-cols-3"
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
        aria-labelledby="m09-create-title"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <h2 className="text-lg font-semibold" id="m09-create-title">
          Registrar atendimento demonstrativo
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Selecione somente opções fictícias. O rascunho não grava dados nem
          envia encaminhamentos.
        </p>
        <form
          className="mt-4 grid gap-4 md:grid-cols-2"
          onSubmit={addDemoRecord}
        >
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="m09-service"
          >
            Serviço fictício
            <Select
              className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal"
              id="m09-service"
              aria-required="true"
              aria-invalid={submissionAttempted && !service ? true : undefined}
              aria-describedby={
                submissionAttempted && !service
                  ? "m09-service-error"
                  : undefined
              }
              onChange={(event) => setService(event.target.value)}
              value={service}
            >
              <option value="">Selecione um exemplo</option>
              {module.fields
                .find((field) => field.id === "serviceId")
                ?.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
            </Select>
            {submissionAttempted && !service && (
              <span
                className="mt-1 block text-sm text-rose-800"
                id="m09-service-error"
              >
                Selecione o serviço.
              </span>
            )}
          </label>
          {module.fields
            .filter(
              (field) =>
                !["serviceId", "status", "outcome", "requiresReturn"].includes(
                  field.id,
                ),
            )
            .map((field) => {
              const id = `m09-${field.id}`;
              const value = candidateFields[field.id] ?? "";
              return (
                <label
                  className="text-sm font-medium text-slate-800"
                  htmlFor={id}
                  key={field.id}
                >
                  {field.label}
                  {field.kind === "select" ? (
                    <Select
                      className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal"
                      id={id}
                      onChange={(event) =>
                        setCandidateFields((current) => ({
                          ...current,
                          [field.id]: event.target.value,
                        }))
                      }
                      value={value}
                    >
                      <option value="">Sem seleção neste rascunho</option>
                      {field.options?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                  ) : field.kind === "textarea" ? (
                    <TextArea
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                      id={id}
                      maxLength={500}
                      onChange={(event) =>
                        setCandidateFields((current) => ({
                          ...current,
                          [field.id]: event.target.value,
                        }))
                      }
                      placeholder={field.placeholder}
                      value={value}
                    />
                  ) : (
                    <TextInput
                      className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal"
                      id={id}
                      maxLength={120}
                      onChange={(event) =>
                        setCandidateFields((current) => ({
                          ...current,
                          [field.id]: event.target.value,
                        }))
                      }
                      placeholder={field.placeholder}
                      type={field.kind === "date" ? "date" : "text"}
                      value={value}
                    />
                  )}
                </label>
              );
            })}
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="m09-status"
          >
            Situação candidata
            <Select
              className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal"
              id="m09-status"
              aria-required="true"
              aria-invalid={submissionAttempted && !status ? true : undefined}
              aria-describedby={
                submissionAttempted && !status
                  ? "m09-status-error"
                  : undefined
              }
              onChange={(event) => setStatus(event.target.value)}
              value={status}
            >
              <option value="">Selecione uma situação</option>
              {module.fields
                .find((field) => field.id === "status")
                ?.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
            </Select>
            {submissionAttempted && !status && (
              <span
                className="mt-1 block text-sm text-rose-800"
                id="m09-status-error"
              >
                Selecione a situação.
              </span>
            )}
          </label>
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="m09-outcome"
          >
            Resultado administrativo candidato
            <Select
              className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal"
              id="m09-outcome"
              aria-required="true"
              aria-invalid={submissionAttempted && !outcome ? true : undefined}
              aria-describedby={
                submissionAttempted && !outcome
                  ? "m09-outcome-error"
                  : undefined
              }
              onChange={(event) => setOutcome(event.target.value)}
              value={outcome}
            >
              <option value="">Selecione um resultado</option>
              {module.fields
                .find((field) => field.id === "outcome")
                ?.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
            </Select>
            {submissionAttempted && !outcome && (
              <span
                className="mt-1 block text-sm text-rose-800"
                id="m09-outcome-error"
              >
                Selecione o resultado.
              </span>
            )}
          </label>
          {submissionAttempted && missingFields.length > 0 && (
            <div
              className="text-sm font-medium text-rose-800 md:col-span-2"
              id="m09-required-fields-error"
              role="alert"
            >
              <p>Preencha os campos obrigatórios:</p>
              <ul className="list-disc pl-5">
                {missingFields.map((field) => (
                  <li id={`${field.id}-error`} key={field.id}>
                    {field.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="m09-return-needed"
          >
            Precisa de retorno? (exemplo)
            <Select
              className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal"
              id="m09-return-needed"
              onChange={(event) => setReturnNeeded(event.target.value)}
              value={returnNeeded}
            >
              <option>Não</option>
              <option>Sim</option>
            </Select>
          </label>
          <div className="md:col-span-2">
            <Button
              size="small"
              className="py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              type="submit"
            >
              Adicionar atendimento fictício
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Fila demonstrativa</h2>
            <p className="mt-1 text-sm text-slate-600">
              Situações e resultados são exemplos candidatos, não registros
              reais.
            </p>
          </div>
          <div className="grid w-full gap-3 sm:max-w-2xl sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.7fr)]">
            <label
              className="mb-1 block text-sm font-medium text-slate-800"
              htmlFor="m09-demo-search"
            >
              Pesquisar exemplos
            </label>
            <TextInput
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              id="m09-demo-search"
              onChange={(event) => {
                setQuery(event.target.value);
                setSelectedId(null);
              }}
              placeholder="Serviço, unidade ou situação"
              type="search"
              value={query}
            />
            {query && (
              <Button
                variant="custom"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
                onClick={() => {
                  setQuery("");
                  setSelectedId(null);
                }}
                type="button"
              >
                Limpar busca
              </Button>
            )}
            <label
              className="mt-3 block text-sm font-medium text-slate-800"
              htmlFor="m09-demo-status-filter"
            >
              Filtrar por situação
              <Select
                fieldSize="small"
                className="mt-1 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal"
                id="m09-demo-status-filter"
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setSelectedId(null);
                }}
                value={statusFilter}
              >
                <option value="">Todas as situações</option>
                {[...new Set(allRecords.map((record) => record.values.status))]
                  .filter(Boolean)
                  .map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
              </Select>
            </label>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <caption className="sr-only">
              Exemplos sintéticos de atendimentos e seus detalhes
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
              {records.map((record) => (
                <tr
                  className={
                    selectedId === record.id ? "bg-emerald-50" : "bg-white"
                  }
                  key={record.id}
                >
                  {module.columns.map((column) => (
                    <td className="px-4 py-3" key={column.id}>
                      {record.values[column.id] ?? "—"}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <Button
                      variant="custom"
                      aria-pressed={selectedId === record.id}
                      className="rounded-md border border-emerald-800 px-3 py-1.5 font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                      onClick={() => {
                        setSelectedId(record.id);
                        setNotice(
                          "Detalhes demonstrativos exibidos; nenhuma operação foi executada.",
                        );
                      }}
                      type="button"
                    >
                      Ver exemplo
                    </Button>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td
                    className="px-4 py-8 text-center text-slate-600"
                    colSpan={module.columns.length + 1}
                  >
                    Nenhum exemplo corresponde à pesquisa e ao filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500" aria-live="polite">
          {records.length} exemplo(s) visível(is) · filtragem somente nesta tela
        </p>
      </section>

      {selectedRecord && (
        <section
          aria-labelledby="m09-example-detail-title"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold" id="m09-example-detail-title">
                Detalhes do exemplo fictício
              </h2>
              <p className="mt-1 text-sm text-slate-700">
                Histórico administrativo demonstrativo; sem conteúdo clínico.
              </p>
            </div>
            <Button
              variant="custom"
              className="rounded-md border border-slate-400 px-3 py-1.5 text-sm hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              onClick={() => setSelectedId(null)}
              type="button"
            >
              Fechar detalhes
            </Button>
          </div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {module.columns.map((column) => (
              <div
                className="rounded-lg border border-emerald-100 bg-white p-3"
                key={column.id}
              >
                <dt className="text-xs font-medium text-slate-600">
                  {column.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-950">
                  {selectedRecord.values[column.id] ?? "—"}
                </dd>
              </div>
            ))}
          </dl>
          {selectedRecord.id.startsWith("M09-demo-new-") && (
            <section
              aria-label="Campos administrativos candidatos do rascunho local"
              className="mt-4 border-t border-slate-100 pt-4"
            >
              <h3 className="font-semibold">
                Campos candidatos do rascunho local
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Valores apenas ilustrativos; não representam atendimento,
                vínculo ou decisão institucional.
              </p>
              <dl className="mt-2 divide-y divide-slate-100">
                {module.fields.map((field) => (
                  <div
                    className="py-2 sm:grid sm:grid-cols-[14rem_1fr] sm:gap-4"
                    key={field.id}
                  >
                    <dt className="text-sm font-medium text-slate-600">
                      {field.label}
                    </dt>
                    <dd className="mt-1 break-words text-sm text-slate-900 sm:mt-0">
                      {selectedRecord.values[field.id] || "—"}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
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

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Etapas propostas — sem execução</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2">
          {module.flow.map((step, index) => (
            <li className="rounded-xl border border-slate-200 p-4" key={step}>
              <p className="text-xs font-semibold text-emerald-900">
                ETAPA {index + 1}
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{step}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-600">
          {module.notice}
        </p>
      </section>
    </main>
  );
}
