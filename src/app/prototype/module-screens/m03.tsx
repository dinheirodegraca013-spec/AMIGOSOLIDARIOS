"use client";

import { useMemo, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";

type DemoBeneficiary = {
  reference: string;
  status: string;
  requests: string;
  version: string;
};

const demoServices = [
  "Psicologia",
  "Fisioterapia",
  "Currículo",
  "Atendimento institucional",
  "Equipamentos hospitalares",
];

const initialRecords: DemoBeneficiary[] = [
  {
    reference: "FICTÍCIO-001",
    status: "Cadastro demonstrativo",
    requests: "Psicologia · Currículo",
    version: "v1 — demonstração",
  },
  {
    reference: "FICTÍCIO-002",
    status: "Cadastro provisório demonstrativo",
    requests: "Fisioterapia",
    version: "v1 — demonstração",
  },
  {
    reference: "FICTÍCIO-003",
    status: "Cadastro demonstrativo",
    requests: "Atendimento institucional · Equipamentos",
    version: "v2 — demonstração",
  },
];

export function M03PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [query, setQuery] = useState("");
  const [records, setRecords] = useState(initialRecords);
  const [selectedReference, setSelectedReference] = useState<string | null>(
    null,
  );
  const [selectedService, setSelectedService] = useState(demoServices[0]);
  const [notice, setNotice] = useState("");
  const [newReference, setNewReference] = useState("");
  const [formError, setFormError] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    if (!normalizedQuery) return records;

    return records.filter((record) =>
      [record.reference, record.status, record.requests, record.version]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(normalizedQuery),
    );
  }, [query, records]);

  const selectedRecord = records.find(
    (record) => record.reference === selectedReference,
  );

  function addDemoRequest() {
    if (!selectedRecord) {
      setNotice("Selecione um cadastro fictício antes de vincular um serviço.");
      return;
    }

    const existingServices = selectedRecord.requests
      .split(" · ")
      .map((service) => service.trim());
    if (existingServices.includes(selectedService)) {
      setNotice(`${selectedService} já está vinculado a esta ficha fictícia.`);
      return;
    }

    setRecords((current) =>
      current.map((record) =>
        record.reference === selectedRecord.reference
          ? {
              ...record,
              requests: [...existingServices, selectedService].join(" · "),
            }
          : record,
      ),
    );
    setNotice(
      `${selectedService} foi vinculado à ficha ${selectedRecord.reference} somente nesta demonstração, sem duplicar o cadastro central.`,
    );
  }

  function addDemoBeneficiary(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reference = newReference.trim().toLocaleUpperCase("pt-BR");
    if (!/^FICTÍCIO-\d{3}$/.test(reference)) {
      setFormError("Use uma referência no formato FICTÍCIO-004.");
      return;
    }
    if (records.some((record) => record.reference === reference)) {
      setFormError("Esta referência fictícia já existe nesta demonstração.");
      return;
    }
    setRecords((current) => [
      ...current,
      {
        reference,
        status: "Novo rascunho demonstrativo",
        requests: "Nenhuma solicitação vinculada",
        version: "rascunho local — não salvo",
      },
    ]);
    setSelectedReference(reference);
    setQuery("");
    setFormError("");
    setNewReference("");
    setFormOpen(false);
    setNotice(
      `Ficha ${reference} criada somente nesta tela. Ela desaparecerá ao sair; nada foi enviado ou salvo.`,
    );
  }

  return (
    <section className="space-y-6" aria-labelledby="m03-title">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        Protótipo visual com registros fictícios. Não informe dados pessoais:
        busca por CPF, RG, telefone e endereço não está disponível. Sem API ou
        persistência.
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1 id="m03-title" className="mt-1 text-2xl font-semibold">
            CRM Social — cadastro central
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            {module.description} Pesquise a referência fictícia antes de iniciar
            uma solicitação e reutilize o cadastro central.
          </p>
        </div>
        <div className="flex min-w-0 max-w-full flex-wrap items-end gap-2">
          <Button
            variant="custom"
            type="button"
            onClick={() => {
              setFormOpen((open) => !open);
              setFormError("");
            }}
            aria-expanded={formOpen}
            aria-controls={formOpen ? "m03-create-form" : undefined}
            className="rounded-lg border border-emerald-800 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            {formOpen ? "Cancelar novo rascunho" : "Novo rascunho fictício"}
          </Button>
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="m03-request-service"
          >
            Serviço fictício
            <Select
              id="m03-request-service"
              fieldSize="default"
              className="mt-1 max-w-full text-sm"
              value={selectedService}
              onChange={(event) => setSelectedService(event.target.value)}
            >
              {demoServices.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </Select>
          </label>
          <Button
            variant="custom"
            type="button"
            onClick={addDemoRequest}
            disabled={!selectedReference}
            className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            Vincular serviço demonstrativo
          </Button>
        </div>
      </header>

      {formOpen && (
        <form
          id="m03-create-form"
          onSubmit={addDemoBeneficiary}
          className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-5"
          aria-labelledby="m03-create-title"
        >
          <h2 id="m03-create-title" className="font-semibold text-slate-900">
            Criar ficha demonstrativa
          </h2>
          <p className="text-sm text-slate-600">
            Informe apenas uma referência sintética. Não use nomes, documentos,
            contatos ou outros dados pessoais.
          </p>
          <label
            htmlFor="m03-new-reference"
            className="block text-sm font-medium text-slate-800"
          >
            Referência fictícia
          </label>
          <TextInput
            id="m03-new-reference"
            value={newReference}
            onChange={(event) => {
              setNewReference(event.target.value);
              setFormError("");
            }}
            placeholder="FICTÍCIO-004"
            autoComplete="off"
            pattern="FICTÍCIO-[0-9]{3}"
            maxLength={12}
            required
            aria-invalid={formError ? true : undefined}
            aria-describedby={formError ? "m03-create-error" : undefined}
            className="max-w-sm text-sm"
          />
          {formError && (
            <p
              id="m03-create-error"
              role="alert"
              className="text-sm text-red-700"
            >
              {formError}
            </p>
          )}
          <Button
            type="submit"
            size="small"
            className="py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            Criar rascunho nesta tela
          </Button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <label
          htmlFor="m03-demo-search"
          className="block text-sm font-medium text-slate-800"
        >
          Buscar registros demonstrativos
        </label>
        <p className="mt-1 text-xs text-slate-500">
          Pesquise somente pela referência, serviço ou situação fictícia.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <TextInput
            id="m03-demo-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedReference(null);
              setNotice("");
            }}
            placeholder="Ex.: FICTÍCIO-001 ou Psicologia"
            autoComplete="off"
            fieldSize="small"
            className="min-w-0 flex-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          />
          <Button
            variant="custom"
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedReference(null);
              setNotice("");
            }}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Limpar busca
          </Button>
        </div>
      </div>

      <p
        id="m03-action-status"
        aria-atomic="true"
        aria-live="polite"
        role="status"
        className={
          notice
            ? "rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950"
            : "sr-only"
        }
      >
        {notice}
      </p>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-semibold">Cadastros demonstrativos</h3>
          <p
            id="m03-result-count"
            className="mt-1 text-sm text-slate-500"
            role="status"
          >
            {filteredRecords.length} resultado(s) · dados fictícios
          </p>
        </div>
        {filteredRecords.length > 0 ? (
          <>
            <div className="hidden min-w-0 max-w-full overflow-x-auto sm:block">
              <table className="w-full table-fixed text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Referência fictícia
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Situação
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Solicitações vinculadas
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Versão
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Ação
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map((record) => (
                    <tr
                      key={record.reference}
                      className={
                        selectedReference === record.reference
                          ? "bg-emerald-50/70"
                          : undefined
                      }
                    >
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {record.reference}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {record.status}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {record.requests}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {record.version}
                      </td>
                      <td className="px-5 py-4">
                        <Button
                          variant="custom"
                          type="button"
                          onClick={() => {
                            setSelectedReference(record.reference);
                            setNotice(
                              "Detalhes demonstrativos selecionados. O sistema real deverá validar escopo e autorização no servidor.",
                            );
                          }}
                          className="font-medium text-emerald-800 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                          aria-pressed={selectedReference === record.reference}
                          aria-label={`Selecionar cadastro ${record.reference}`}
                        >
                          {selectedReference === record.reference
                            ? "Cadastro selecionado"
                            : "Selecionar cadastro"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-slate-100 sm:hidden">
              {filteredRecords.map((record) => (
                <li className="space-y-2 p-4" key={record.reference}>
                  <p className="font-semibold text-slate-900">
                    {record.reference}
                  </p>
                  <dl className="grid gap-2 text-sm">
                    <div>
                      <dt className="text-slate-500">Situação</dt>
                      <dd className="break-words text-slate-800">
                        {record.status}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">
                        Solicitações vinculadas
                      </dt>
                      <dd className="break-words text-slate-800">
                        {record.requests}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Versão</dt>
                      <dd className="break-words text-slate-800">
                        {record.version}
                      </dd>
                    </div>
                  </dl>
                  <Button
                    variant="custom"
                    type="button"
                    onClick={() => {
                      setSelectedReference(record.reference);
                      setNotice(
                        "Detalhes demonstrativos selecionados. O sistema real deverá validar escopo e autorização no servidor.",
                      );
                    }}
                    className="font-medium text-emerald-800 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                    aria-pressed={selectedReference === record.reference}
                    aria-label={`Selecionar cadastro ${record.reference}`}
                  >
                    {selectedReference === record.reference
                      ? "Cadastro selecionado"
                      : "Selecionar cadastro"}
                  </Button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="px-5 py-12 text-center" role="status">
            <p className="font-medium text-slate-800">
              Nenhum exemplo corresponde à busca.
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Tente uma referência ou serviço fictício, ou limpe a busca.
            </p>
          </div>
        )}
        {selectedRecord && (
          <aside className="border-t border-emerald-100 bg-emerald-50/70 px-5 py-4">
            <h4 className="font-medium text-emerald-950">
              Cadastro {selectedRecord.reference}
            </h4>
            <p className="mt-1 text-sm text-emerald-900">
              Solicitações associadas: {selectedRecord.requests}. Esta seleção
              existe somente na memória desta página.
            </p>
          </aside>
        )}
      </div>

      <p className="text-xs text-slate-600">
        Ao solicitar outro serviço no sistema real, a identidade central deverá
        ser reutilizada. Atualizações cadastrais exigem autorização,
        versionamento e trilha de auditoria sem duplicar valores pessoais.
      </p>
    </section>
  );
}
