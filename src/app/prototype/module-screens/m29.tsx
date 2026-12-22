"use client";

import { useEffect, useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

export function M29PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [documentType, setDocumentType] = useState("all");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const documentTypes = useMemo(
    () =>
      [...new Set(module.records.map(({ values }) => values.documentType))]
        .filter(Boolean)
        .sort(),
    [module.records],
  );
  const statuses = useMemo(
    () =>
      [...new Set(module.records.map(({ values }) => values.status))]
        .filter(Boolean)
        .sort(),
    [module.records],
  );
  const records = useMemo(
    () =>
      module.records.filter(({ values }) => {
        const matchesType =
          documentType === "all" || values.documentType === documentType;
        const matchesStatus = status === "all" || values.status === status;
        const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
        const searchableText = [
          values.title,
          values.documentType,
          values.scope,
          values.review,
          values.status,
          values.retention,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase("pt-BR");
        const matchesQuery = searchableText.includes(normalizedQuery);
        return matchesType && matchesStatus && matchesQuery;
      }),
    [documentType, module.records, query, status],
  );
  const selectedRecord = records.find(({ id }) => id === selectedId);
  useEffect(() => {
    if (selectedId !== null && !selectedRecord) {
      setSelectedId(null);
      setNotice("");
    }
  }, [selectedId, selectedRecord]);

  return (
    <section aria-labelledby="m29-title" className="space-y-6">
      <div
        className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        role="status"
      >
        Demonstração com metadados fictícios. Nenhum arquivo, anexo ou conteúdo
        documental está disponível. O envio de arquivos permanece desativado.
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m29-title"
          >
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            {module.description} Consulte somente registros sintéticos e
            metadados candidatos.
          </p>
        </div>
        <Button
          variant="custom"
          aria-describedby="m29-upload-help"
          className="cursor-not-allowed rounded-lg border border-slate-300 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700"
          disabled
          type="button"
        >
          Enviar arquivo — desativado
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Exemplos", String(module.records.length)],
          ["Arquivos anexados", "0"],
          ["Uso institucional", "Bloqueado"],
        ].map(([label, value]) => (
          <div
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={label}
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-1 font-semibold text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      <section
        aria-label="Filtros locais do catálogo demonstrativo"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <h2 className="font-semibold">Catálogo demonstrativo</h2>
        <p className="mt-1 text-sm text-slate-600">
          Os filtros operam somente nestes exemplos no navegador. A busca não
          consulta arquivos nem dados pessoais.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label
            className="block text-sm font-medium text-slate-800"
            htmlFor="m29-query"
          >
            Buscar metadados fictícios
            <TextInput
              aria-label="Buscar metadados fictícios"
              id="m29-query"
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              onChange={(event) => {
                setQuery(event.target.value);
                setSelectedId(null);
                setNotice("");
              }}
              placeholder="Título, tipo ou estado"
              type="search"
              value={query}
            />
          </label>
          <label
            className="block text-sm font-medium text-slate-800"
            htmlFor="m29-document-type"
          >
            Tipo documental fictício
            <Select
              id="m29-document-type"
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              onChange={(event) => {
                setDocumentType(event.target.value);
                setSelectedId(null);
                setNotice("");
              }}
              value={documentType}
            >
              <option value="all">Todos os tipos</option>
              {documentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </label>
          <label
            className="block text-sm font-medium text-slate-800"
            htmlFor="m29-status"
          >
            Estado demonstrativo
            <Select
              id="m29-status"
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              onChange={(event) => {
                setStatus(event.target.value);
                setSelectedId(null);
                setNotice("");
              }}
              value={status}
            >
              <option value="all">Todos os estados</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p
            aria-live="polite"
            className="text-sm text-slate-600"
            role="status"
          >
            {records.length} de {module.records.length} exemplos fictícios
          </p>
          <Button
            variant="custom"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            onClick={() => {
              setDocumentType("all");
              setStatus("all");
              setQuery("");
              setSelectedId(null);
              setNotice("");
            }}
            type="button"
          >
            Limpar busca e filtros
          </Button>
        </div>
      </section>

      {notice && (
        <p
          aria-live="polite"
          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950"
          role="status"
        >
          {notice}
        </p>
      )}

      <section
        aria-label="Lista de documentos demonstrativos"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
      >
        <ul className="divide-y divide-slate-100">
          {records.map((record) => (
            <li className="p-5" key={record.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    {record.values.title ?? "Documento fictício"}
                  </h2>
                  <dl className="mt-3 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                    {[
                      ["Tipo", record.values.documentType],
                      ["Escopo", record.values.scope],
                      ["Revisão", record.values.review],
                      ["Estado", record.values.status],
                      ["Retenção", record.values.retention],
                    ]
                      .filter(([, value]) => Boolean(value))
                      .map(([label, value]) => (
                        <div className="flex gap-2" key={label}>
                          <dt className="font-medium text-slate-600">
                            {label}:
                          </dt>
                          <dd className="text-slate-800">{value}</dd>
                        </div>
                      ))}
                  </dl>
                </div>
                <Button
                  variant="custom"
                  aria-pressed={selectedId === record.id}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                  onClick={() => {
                    setSelectedId((current) =>
                      current === record.id ? null : record.id,
                    );
                    setNotice(
                      "Somente metadados fictícios foram selecionados; nenhum conteúdo de arquivo foi aberto.",
                    );
                  }}
                  type="button"
                >
                  {selectedId === record.id
                    ? "Fechar metadados"
                    : "Ver metadados"}
                </Button>
              </div>
            </li>
          ))}
          {records.length === 0 && (
            <li
              className="p-8 text-center text-sm text-slate-600"
              role="status"
            >
              Nenhum exemplo corresponde aos filtros. Limpe os filtros para
              visualizar os metadados fictícios.
            </li>
          )}
        </ul>
      </section>

      {selectedRecord && (
        <aside
          aria-label="Metadados do exemplo selecionado"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        >
          <h2 className="font-semibold text-emerald-950">
            {selectedRecord.values.title ?? "Documento fictício"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-emerald-950">
            Esta demonstração mostra apenas metadados. Não há conteúdo,
            visualização, download ou anexo para este exemplo.
          </p>
        </aside>
      )}

      <p id="m29-upload-help" className="text-xs text-slate-600">
        Upload, Storage, exposição, retenção e descarte dependem de homologação
        institucional e do gate 14B; nenhum arquivo real deve ser inserido aqui.
      </p>
    </section>
  );
}
