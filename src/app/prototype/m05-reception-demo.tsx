"use client";

import { useMemo, useState } from "react";
import { Button } from "../../components/ui/button";
import { Select, TextInput } from "../../components/ui/fields";

const people = [
  {
    id: "DEMO-A",
    name: "Pessoa demonstrativa A",
    phone: "Telefone fictício A",
  },
  {
    id: "DEMO-B",
    name: "Pessoa demonstrativa B",
    phone: "Telefone fictício B",
  },
] as const;

const forms = [
  {
    id: "F01",
    name: "Falar com Santiago",
    fields: [
      "Data do cadastro (automática)",
      "Indicação",
      "Nome (cadastro central)",
      "Endereço (cadastro central)",
      "Bairro (cadastro central)",
      "Data de nascimento (cadastro central)",
      "Telefone (cadastro central)",
    ],
  },
  {
    id: "F02",
    name: "Falar com Márcia",
    fields: [
      "Data do cadastro (automática)",
      "Indicação",
      "Nome (cadastro central)",
      "RG (restrito; não coletado)",
      "CPF (restrito; não coletado)",
      "Data de nascimento (cadastro central)",
      "Cartão SUS (restrito; não coletado)",
      "Endereço (cadastro central)",
      "Bairro (cadastro central)",
      "CEP (restrito; não coletado)",
      "Telefone (cadastro central)",
    ],
  },
  {
    id: "F03",
    name: "Currículos",
    fields: [
      "Data do cadastro (automática)",
      "Indicação",
      "Nome (cadastro central)",
      "Endereço (cadastro central)",
      "Bairro (cadastro central)",
      "Data de nascimento (cadastro central)",
      "Telefone (cadastro central)",
    ],
  },
  {
    id: "F04",
    name: "Psicologia",
    fields: [
      "Data do cadastro (automática)",
      "Indicação",
      "Nome (cadastro central)",
      "RG (restrito; não coletado)",
      "CPF (restrito; não coletado)",
      "Data de nascimento (cadastro central)",
      "Cartão SUS (restrito; não coletado)",
      "Endereço (cadastro central)",
      "Bairro (cadastro central)",
      "CEP (restrito; não coletado)",
      "Telefone (cadastro central)",
      "Profissional designado (bloqueado)",
    ],
  },
  {
    id: "F05",
    name: "Fisioterapia",
    fields: [
      "Data do cadastro (automática)",
      "Indicação",
      "Nome (cadastro central)",
      "RG (restrito; não coletado)",
      "CPF (restrito; não coletado)",
      "Data de nascimento (cadastro central)",
      "Cartão SUS (restrito; não coletado)",
      "Endereço (cadastro central)",
      "Bairro (cadastro central)",
      "CEP (restrito; não coletado)",
      "Telefone (cadastro central)",
      "Profissional designado (bloqueado)",
    ],
  },
  {
    id: "F06",
    name: "Psicologia Home Care",
    fields: [
      "Data do cadastro (automática)",
      "Indicação",
      "Nome (cadastro central)",
      "RG (restrito; não coletado)",
      "CPF (restrito; não coletado)",
      "Data de nascimento (cadastro central)",
      "Cartão SUS (restrito; não coletado)",
      "Endereço (cadastro central)",
      "Bairro (cadastro central)",
      "CEP (restrito; não coletado)",
      "Telefone (cadastro central)",
      "Profissional designado (bloqueado)",
    ],
  },
  {
    id: "F07",
    name: "Fisioterapia Home Care",
    fields: [
      "Data do cadastro (automática)",
      "Indicação",
      "Nome (cadastro central)",
      "RG (restrito; não coletado)",
      "CPF (restrito; não coletado)",
      "Data de nascimento (cadastro central)",
      "Cartão SUS (restrito; não coletado)",
      "Endereço (cadastro central)",
      "Bairro (cadastro central)",
      "CEP (restrito; não coletado)",
      "Telefone (cadastro central)",
      "Profissional designado (bloqueado)",
    ],
  },
  {
    id: "F08",
    name: "Equipamentos hospitalares",
    fields: [
      "Data do cadastro (automática)",
      "Indicação",
      "Nome (cadastro central)",
      "Endereço (cadastro central)",
      "Telefone (cadastro central)",
      "Equipamento solicitado",
    ],
  },
] as const;

const restrictedForms = new Set(["F02", "F04", "F05", "F06", "F07"]);
const professionalForms = new Set(["F04", "F05", "F06", "F07"]);
const equipmentOptions = [
  "Cadeira de rodas — exemplo fictício",
  "Muletas — exemplo fictício",
  "Andador — exemplo fictício",
  "Cama hospitalar — exemplo fictício",
  "Cadeira de banho — exemplo fictício",
  "Colchão hospitalar — exemplo fictício",
];

type LocalRequest = {
  protocol: string;
  personId: string;
  person: string;
  form: string;
  indication: string;
  extra: string;
};

export function M05ReceptionDemo() {
  const [query, setQuery] = useState("");
  const [personId, setPersonId] = useState("");
  const [formId, setFormId] = useState("");
  const [indication, setIndication] = useState("");
  const [equipment, setEquipment] = useState("");
  const [notice, setNotice] = useState("");
  const [requests, setRequests] = useState<LocalRequest[]>([]);
  const [requestPersonFilter, setRequestPersonFilter] = useState("all");

  const filteredPeople = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("pt-BR");
    if (!normalized) return people;
    return people.filter((person) =>
      [person.id, person.name, person.phone].some((value) =>
        value.toLocaleLowerCase("pt-BR").includes(normalized),
      ),
    );
  }, [query]);
  const selectedPerson = people.find((person) => person.id === personId);
  const selectedForm = forms.find((form) => form.id === formId);
  const isRestricted = restrictedForms.has(formId);
  const needsProfessional = professionalForms.has(formId);

  function createRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedPerson || !selectedForm) return;
    const sequence = requests.length + 1;
    setRequests((current) => [
      {
        protocol: `DEMO-${String(sequence).padStart(4, "0")}`,
        personId: selectedPerson.id,
        person: selectedPerson.name,
        form: `${selectedForm.id} — ${selectedForm.name}`,
        indication: indication || "Sem indicação informada — exemplo fictício",
        extra: selectedForm.id === "F08" ? equipment : "—",
      },
      ...current,
    ]);
    setNotice(
      `Protocolo DEMO-${String(sequence).padStart(4, "0")} criado apenas nesta sessão. Não foi enviado nem salvo.`,
    );
    setFormId("");
    setIndication("");
    setEquipment("");
  }

  const visibleRequests =
    requestPersonFilter === "all"
      ? requests
      : requests.filter((request) => request.personId === requestPersonFilter);

  return (
    <section aria-labelledby="m05-title">
      <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
        Protótipo de recepção. Use somente os exemplos fictícios abaixo. Nada é
        enviado ou persistido; não digite dados pessoais reais.
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            Operação social · M05
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m05-title"
          >
            Central de cadastros
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Localize uma pessoa demonstrativa, reutilize o cadastro central e
            abra solicitações distintas pelos formulários F01–F08.
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-medium text-amber-950">
          Envio institucional bloqueado
        </span>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {[
          ["Pessoas demonstrativas", String(people.length)],
          ["Formulários oficiais", "8 · prévia"],
          ["Solicitações nesta sessão", String(requests.length)],
        ].map(([label, value]) => (
          <div
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={label}
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section
          className="rounded-2xl border border-slate-200 bg-white p-5"
          aria-labelledby="m05-search-title"
        >
          <h2 className="font-semibold" id="m05-search-title">
            1. Pesquisar cadastro central
          </h2>
          <label
            className="mt-4 block text-sm font-medium"
            htmlFor="m05-search"
          >
            Buscar exemplo por nome, referência interna ou telefone fictício
          </label>
          <TextInput
            className="mt-1"
            id="m05-search"
            onChange={(event) => {
              setQuery(event.target.value);
              if (personId) {
                setPersonId("");
                setFormId("");
                setIndication("");
                setEquipment("");
                setNotice(
                  "A busca mudou. Selecione novamente o cadastro demonstrativo antes de continuar.",
                );
              }
            }}
            placeholder="Ex.: Pessoa demonstrativa A ou DEMO-A"
            value={query}
          />
          <ul className="mt-3 space-y-2" aria-label="Resultados demonstrativos">
            {filteredPeople.map((person) => (
              <li key={person.id}>
                <Button
                  variant="custom"
                  aria-pressed={personId === person.id}
                  className={`w-full rounded-xl border p-3 text-left ${personId === person.id ? "border-emerald-700 bg-emerald-50" : "border-slate-200 hover:bg-slate-50"}`}
                  onClick={() => {
                    setPersonId(person.id);
                    setFormId("");
                    setIndication("");
                    setEquipment("");
                    setNotice(
                      `${person.name} selecionada; escolha novamente o formulário e a indicação para este cadastro demonstrativo.`,
                    );
                  }}
                  type="button"
                >
                  <span className="block font-medium">{person.name}</span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {person.id} · {person.phone}
                  </span>
                </Button>
              </li>
            ))}
            {filteredPeople.length === 0 && (
              <li className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                Nenhum exemplo corresponde à busca. Cadastro novo não está
                disponível nesta demonstração.
              </li>
            )}
          </ul>
          {selectedPerson && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
              <p className="font-semibold">Cadastro central reutilizado</p>
              <p className="mt-1 text-slate-700">
                {selectedPerson.name} · {selectedPerson.id}
              </p>
              <p className="mt-1 text-slate-600">
                Nome, endereço, bairro, nascimento e telefone não são copiados
                nem exibidos nesta prévia.
              </p>
            </div>
          )}
        </section>

        <section
          className="rounded-2xl border border-slate-200 bg-white p-5"
          aria-labelledby="m05-form-title"
        >
          <h2 className="font-semibold" id="m05-form-title">
            2. Selecionar serviço e conferir a prévia
          </h2>
          {!selectedPerson ? (
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
              Pesquise e selecione primeiro uma pessoa demonstrativa.
            </p>
          ) : (
            <>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {forms.map((form) => (
                  <Button
                    variant="custom"
                    aria-pressed={formId === form.id}
                    className={`rounded-xl border p-3 text-left text-sm ${formId === form.id ? "border-emerald-700 bg-emerald-50 text-emerald-950" : "border-slate-200 hover:bg-slate-50"}`}
                    key={form.id}
                    onClick={() => {
                      setFormId(form.id);
                      setIndication("");
                      setEquipment("");
                      setNotice("");
                    }}
                    type="button"
                  >
                    <span className="block text-xs font-semibold text-emerald-800">
                      {form.id}
                    </span>
                    <span className="mt-1 block font-medium">{form.name}</span>
                  </Button>
                ))}
              </div>
              {selectedForm && (
                <form
                  className="mt-5 space-y-4 border-t border-slate-100 pt-5"
                  onSubmit={createRequest}
                >
                  <h3 className="font-semibold">
                    Campos previstos — {selectedForm.id}
                  </h3>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {selectedForm.fields.map((field) => (
                      <li
                        className="rounded-lg bg-slate-50 px-3 py-2 text-sm"
                        key={field}
                      >
                        {field}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-slate-500">
                    Os campos cadastrais são somente leitura e vêm do cadastro
                    central. A data é automática no sistema real.
                  </p>
                  <label
                    className="block text-sm font-medium"
                    htmlFor="m05-indication"
                  >
                    Indicação · categoria fictícia
                    <Select
                      className="mt-1 font-normal"
                      id="m05-indication"
                      onChange={(event) => setIndication(event.target.value)}
                      value={indication}
                    >
                      <option value="">
                        Selecione uma categoria demonstrativa
                      </option>
                      <option>Amigo — exemplo fictício</option>
                      <option>Familiar — exemplo fictício</option>
                      <option>Instituição — exemplo fictício</option>
                      <option>Profissional — exemplo fictício</option>
                      <option>Sem indicação — exemplo fictício</option>
                    </Select>
                  </label>
                  {isRestricted && (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                      RG, CPF, Cartão SUS e CEP não são coletados nesta prévia.
                      A finalidade e as permissões precisam de homologação.
                    </p>
                  )}
                  {needsProfessional && (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                      O profissional designado aparece como campo previsto, mas
                      a seleção fica bloqueada até validar vínculo ativo e
                      autorização.
                    </p>
                  )}
                  {formId === "F08" && (
                    <label
                      className="block text-sm font-medium"
                      htmlFor="m05-equipment"
                    >
                      Equipamento solicitado · exemplo
                      <Select
                        className="mt-1 font-normal"
                        id="m05-equipment"
                        onChange={(event) => setEquipment(event.target.value)}
                        required
                        value={equipment}
                      >
                        <option value="">
                          Selecione uma categoria fictícia
                        </option>
                        {equipmentOptions.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </Select>
                    </label>
                  )}
                  <Button
                    variant="custom"
                    className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={
                      !selectedPerson || (formId === "F08" && !equipment)
                    }
                    type="submit"
                  >
                    Gerar protocolo demonstrativo
                  </Button>
                </form>
              )}
            </>
          )}
        </section>
      </div>

      {notice && (
        <p
          aria-live="polite"
          className="mt-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
        >
          {notice}
        </p>
      )}

      <section
        className="mt-6 rounded-2xl border border-slate-200 bg-white"
        aria-labelledby="m05-requests-title"
      >
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-semibold" id="m05-requests-title">
            3. Solicitações nesta demonstração
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Pode haver mais de uma solicitação associada ao mesmo cadastro
            central.
          </p>
          <fieldset className="mt-4 flex flex-wrap gap-2">
            <legend className="sr-only">
              Filtrar solicitações por beneficiário
            </legend>
            <Button
              variant="custom"
              aria-pressed={requestPersonFilter === "all"}
              className={`rounded-full border px-3 py-1.5 text-sm ${requestPersonFilter === "all" ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-slate-300 text-slate-700"}`}
              onClick={() => setRequestPersonFilter("all")}
              type="button"
            >
              Todas as pessoas ({requests.length})
            </Button>
            {people.map((person) => {
              const count = requests.filter(
                (request) => request.personId === person.id,
              ).length;
              return (
                <Button
                  variant="custom"
                  aria-pressed={requestPersonFilter === person.id}
                  className={`rounded-full border px-3 py-1.5 text-sm ${requestPersonFilter === person.id ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-slate-300 text-slate-700"}`}
                  key={person.id}
                  onClick={() => setRequestPersonFilter(person.id)}
                  type="button"
                >
                  {person.name} ({count})
                </Button>
              );
            })}
          </fieldset>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Protocolo</th>
                <th className="px-5 py-3">Cadastro central</th>
                <th className="px-5 py-3">Formulário</th>
                <th className="px-5 py-3">Indicação demonstrativa</th>
                <th className="px-5 py-3">Complemento</th>
                <th className="px-5 py-3">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRequests.map((request) => (
                <tr key={request.protocol}>
                  <td className="px-5 py-4 font-mono">{request.protocol}</td>
                  <td className="px-5 py-4">{request.person}</td>
                  <td className="px-5 py-4">{request.form}</td>
                  <td className="px-5 py-4">{request.indication}</td>
                  <td className="px-5 py-4">{request.extra}</td>
                  <td className="px-5 py-4">Rascunho local · não enviado</td>
                </tr>
              ))}
              {visibleRequests.length === 0 && (
                <tr>
                  <td
                    className="px-5 py-8 text-center text-slate-500"
                    colSpan={6}
                  >
                    {requests.length === 0
                      ? "Nenhuma solicitação criada nesta sessão."
                      : "Nenhuma solicitação deste cadastro nesta sessão."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
