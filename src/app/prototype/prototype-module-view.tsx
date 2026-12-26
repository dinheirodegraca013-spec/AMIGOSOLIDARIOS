"use client";

import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Select, TextArea, TextInput } from "../../components/ui/fields";

export function PrototypeModuleView({ module }: { module: PrototypeModule }) {
  const [screen, setScreen] = useState(module.screens[0] ?? "Visão geral");
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [records, setRecords] = useState(module.records);
  const [stage, setStage] = useState(0);
  const [selectedForm, setSelectedForm] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const dialogTriggerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (dialogOpen) {
      const focusable = dialogRef.current?.querySelector<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      (focusable ?? dialogRef.current)?.focus();
      return;
    }

    dialogTriggerRef.current?.focus();
    dialogTriggerRef.current = null;
  }, [dialogOpen]);

  function openDialog(trigger: HTMLElement | null = null) {
    dialogTriggerRef.current =
      trigger ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    setDialogOpen(true);
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setDialogOpen(false);
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) {
      event.preventDefault();
      dialogRef.current?.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  const rows = useMemo(
    () =>
      records.filter((record) =>
        Object.values(record.values)
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [records, search],
  );
  const flow = module.flow.length
    ? module.flow
    : ["Explorar a tela", "Revisar exemplo fictício", "Encerrar demonstração"];
  const visibleFields =
    module.id === "M05"
      ? module.fields.filter(
          (field) =>
            ![
              "restrictedIdentityPreview",
              "professionalPreview",
              "centralProfilePreview",
              "extraWorkflowFields",
            ].includes(field.id) &&
            (field.id !== "equipmentRequested" ||
              selectedForm.startsWith("F08")),
        )
      : module.fields;
  const selectedFormId = selectedForm.match(/^F\d{2}/)?.[0] ?? "";

  function submitDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      visibleFields.map((field) => [
        field.id,
        String(data.get(field.id) ?? "").trim(),
      ]),
    );
    const draftValues = Object.fromEntries(
      module.columns.map((column) => [
        column.id,
        values[column.id] ||
          (module.id === "M05" && column.id === "title"
            ? values.beneficiaryId || "Cadastro demonstrativo"
            : module.id === "M05" && column.id === "form"
              ? selectedForm || "Formulário demonstrativo"
              : column.id === "status"
                ? "Rascunho local — não enviado"
                : column.id.toLowerCase().includes("updated")
                  ? "—"
                  : "Rascunho demonstrativo"),
      ]),
    );
    setRecords((current) => [
      ...current,
      { id: `demo-${current.length + 1}`, values: draftValues },
    ]);
    setDialogOpen(false);
    setNotice(
      "Rascunho criado somente nesta tela. Nada foi enviado ou salvo; ele desaparecerá ao sair.",
    );
    event.currentTarget.reset();
  }

  function runDemoAction(action: string, trigger: HTMLElement) {
    const unavailable =
      /desativad|pendente|bloquead|aguardando|indisponível/i.test(action);
    setNotice(
      unavailable
        ? `${action}: permanece indisponível; nenhuma operação foi executada.`
        : `${action}: simulação local; nada foi enviado ao servidor ou persistido.`,
    );
    if (unavailable) return;

    if (/buscar|pesquisar|consultar|filtrar/i.test(action)) {
      const target =
        module.screens.find(
          (item, index) =>
            index > 0 &&
            /busca|pesquisa|consulta|lista|fila|cadastro/i.test(item),
        ) ?? module.screens[1];
      if (target) setScreen(target);
    }

    if (
      /rascunho|formulário|prévia|cadastro|registrar|adicionar|criar/i.test(
        action,
      )
    ) {
      openDialog(trigger);
    }
  }

  return (
    <>
      <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
        Protótipo visual ·{" "}
        {module.maturity === "base"
          ? "módulo parcialmente implementado"
          : module.maturity === "candidate"
            ? "implementação candidata"
            : "módulo proposto"}
        . Esta tela não libera operação institucional.
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
        </div>
        <button
          className="rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
          onClick={(event) => {
            openDialog(event.currentTarget);
            setNotice("");
          }}
          type="button"
        >
          {module.fields.length ? "Novo rascunho" : "Explorar fluxo"}
        </button>
      </div>
      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {module.metrics.map((metric) => (
          <div
            className="rounded-2xl border border-slate-200 bg-white p-5"
            key={metric.label}
          >
            <p className="text-sm text-slate-500">{metric.label}</p>
            <p className="mt-2 text-xl font-semibold">{metric.value}</p>
            <p className="mt-1 text-xs text-slate-500">{metric.note}</p>
          </div>
        ))}
      </div>
      {module.actions.length > 0 && (
        <section
          aria-label="Ações da demonstração"
          className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h2 className="font-semibold">Ações da demonstração</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {module.actions.map((action) => (
              <button
                className="rounded-lg border border-emerald-800 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
                key={action}
                onClick={(event) => runDemoAction(action, event.currentTarget)}
                type="button"
              >
                {action}
              </button>
            ))}
          </div>
        </section>
      )}
      <nav
        aria-label="Telas do módulo"
        className="mt-8 flex gap-2 overflow-x-auto border-b border-slate-200 pb-px"
      >
        {module.screens.map((item) => (
          <button
            aria-current={screen === item ? "page" : undefined}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${screen === item ? "border-emerald-700 text-emerald-800" : "border-transparent text-slate-600 hover:text-slate-900"}`}
            key={item}
            onClick={() => {
              setScreen(item);
              setNotice("");
            }}
            type="button"
          >
            {item}
          </button>
        ))}
      </nav>
      {notice && (
        <p
          aria-live="polite"
          className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {notice}
        </p>
      )}
      {screen === module.screens[0] ? (
        <section className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">Fluxo demonstrativo</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                Simulação local
              </span>
            </div>
            <ol className="mt-5 grid gap-3 sm:grid-cols-2">
              {flow.map((item, index) => (
                <li
                  className={`rounded-xl border p-4 ${index === stage ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}
                  key={item}
                >
                  <p className="text-xs font-semibold text-slate-500">
                    ETAPA {index + 1}
                  </p>
                  <p className="mt-1 font-medium">{item}</p>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                disabled={stage >= flow.length - 1}
                onClick={() =>
                  setStage((value) => Math.min(value + 1, flow.length - 1))
                }
                type="button"
              >
                Avançar etapa
              </button>
              <button
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
                onClick={() => setStage(0)}
                type="button"
              >
                Reiniciar
              </button>
            </div>
          </div>
          <aside className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Limites da demonstração</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {module.notice ??
                "Sem conexão de backend ou persistência. Decisões pendentes permanecem fechadas."}
            </p>
            <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
              Os valores desta página são ilustrativos e não representam dados
              institucionais.
            </p>
          </aside>
        </section>
      ) : (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold">{screen}</h2>
              <p className="mt-1 text-sm text-slate-500">
                Registros sintéticos de demonstração
              </p>
            </div>
            <label className="sr-only" htmlFor="prototype-search">
              Pesquisar demonstrações
            </label>
            <TextInput
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm sm:max-w-xs"
              id="prototype-search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pesquisar demonstrações"
              value={search}
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {module.columns.map((column) => (
                    <th className="px-5 py-3 font-semibold" key={column.id}>
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((record) => (
                  <tr key={record.id}>
                    {module.columns.map((column) => (
                      <td className="px-5 py-4" key={column.id}>
                        {record.values[column.id] ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td
                      className="px-5 py-8 text-center text-slate-500"
                      colSpan={module.columns.length}
                    >
                      Nenhum exemplo corresponde à busca.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            {rows.length} exemplos visíveis · não são registros institucionais
          </div>
        </section>
      )}
      {dialogOpen && (
        <div
          aria-labelledby="demo-dialog-title"
          aria-modal="true"
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4"
          onKeyDown={handleDialogKeyDown}
          ref={dialogRef}
          role="dialog"
          tabIndex={-1}
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold" id="demo-dialog-title">
                  {module.fields.length
                    ? "Criar rascunho demonstrativo"
                    : "Fluxo demonstrativo"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Nada será enviado ao servidor ou persistido.
                </p>
              </div>
              <button
                aria-label="Fechar"
                className="rounded-lg px-3 py-1 text-xl text-slate-500 hover:bg-slate-100"
                onClick={() => setDialogOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <form className="mt-5 space-y-4" onSubmit={submitDraft}>
              {visibleFields.length ? (
                visibleFields.map((field) => (
                  <label
                    className="block text-sm font-medium"
                    htmlFor={field.id}
                    key={field.id}
                  >
                    {field.label}
                    {field.proposed && (
                      <span className="ml-2 text-xs font-normal text-amber-700">
                        proposta
                      </span>
                    )}
                    {field.kind === "textarea" ? (
                      <TextArea
                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                        id={field.id}
                        name={field.id}
                        required={field.required}
                        placeholder={field.placeholder}
                      />
                    ) : field.kind === "select" ? (
                      <Select
                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                        id={field.id}
                        name={field.id}
                        required={field.required}
                        value={field.id === "formId" ? selectedForm : undefined}
                        onChange={
                          field.id === "formId"
                            ? (event) => setSelectedForm(event.target.value)
                            : undefined
                        }
                      >
                        <option value="" disabled>
                          Selecione uma opção demonstrativa
                        </option>
                        {(field.options ?? []).map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </Select>
                    ) : (
                      <TextInput
                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                        id={field.id}
                        name={field.id}
                        required={field.required}
                        placeholder={field.placeholder}
                        type={
                          field.kind === "date" || field.kind === "number"
                            ? field.kind
                            : "text"
                        }
                      />
                    )}
                  </label>
                ))
              ) : (
                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
                  Não há formulário homologado neste módulo. Explore as telas
                  demonstrativas.
                </div>
              )}
              {module.id === "M05" && selectedFormId && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
                  <p className="font-semibold">
                    Campos previstos para {selectedFormId}
                  </p>
                  <p className="mt-2 text-slate-700">
                    {selectedFormId === "F08"
                      ? "Data automática, indicação, nome, endereço, telefone já cadastrados e equipamento solicitado."
                      : "Data automática, indicação e dados já cadastrados de nome, endereço, bairro, nascimento e telefone."}
                  </p>
                  {["F02", "F04", "F05", "F06", "F07"].includes(
                    selectedFormId,
                  ) && (
                    <p className="mt-2 rounded-lg bg-white p-3 text-amber-900">
                      RG, CPF, Cartão SUS e CEP estão bloqueados nesta
                      demonstração; autorização e finalidade não foram
                      validadas.
                    </p>
                  )}
                  {["F04", "F05", "F06", "F07"].includes(selectedFormId) && (
                    <p className="mt-2 rounded-lg bg-white p-3 text-amber-900">
                      Profissional designado: campo previsto, sem seleção
                      enquanto vínculo ativo e autorização não forem
                      verificados.
                    </p>
                  )}
                </div>
              )}
              {module.id === "M05" && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
                  Os dados do cadastro central são somente leitura e não são
                  copiados nesta demonstração. Use exemplos fictícios.
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                  onClick={() => setDialogOpen(false)}
                  type="button"
                >
                  Cancelar
                </button>
                {visibleFields.length > 0 && (
                  <button
                    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white"
                    type="submit"
                  >
                    Criar rascunho local
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
