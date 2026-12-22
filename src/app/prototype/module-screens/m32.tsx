"use client";

import { useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select } from "../../../components/ui/fields";

const previewCopy: Record<string, string> = {
  "Lembrete demonstrativo — sem pessoa, data ou endereço real":
    "Este é um lembrete de demonstração do SIGS. Nenhum atendimento, data ou pessoa foi incluído.",
  "Atualização de protocolo demonstrativo — sem conteúdo pessoal":
    "Há uma atualização demonstrativa disponível para revisão interna. Este exemplo não corresponde a um protocolo real.",
  "Aviso institucional demonstrativo — texto neutro":
    "Aviso institucional de exemplo. Nenhuma informação operacional real está sendo comunicada.",
};

export function M32PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [activeScreen, setActiveScreen] = useState(
    module.screens[0] ?? "Visão geral",
  );
  const [purpose, setPurpose] = useState("");
  const [channel, setChannel] = useState("");
  const [template, setTemplate] = useState("");
  const [previewVisible, setPreviewVisible] = useState(false);
  const [notice, setNotice] = useState("");
  const effectiveScreen = module.screens.includes(activeScreen)
    ? activeScreen
    : (module.screens[0] ?? "Visão geral");

  const purposes =
    module.fields.find((field) => field.id === "purpose")?.options ?? [];
  const channels =
    module.fields.find((field) => field.id === "channel")?.options ?? [];
  const templates =
    module.fields.find((field) => field.id === "templatePreview")?.options ??
    [];

  function updateChoice(update: () => void) {
    update();
    setPreviewVisible(false);
    setNotice("");
  }

  function showPreview() {
    if (!purpose || !channel || !template) {
      setNotice(
        "Selecione uma finalidade, canal e modelo para montar a prévia fictícia.",
      );
      setPreviewVisible(false);
      return;
    }

    setPreviewVisible(true);
    setNotice(
      "Prévia criada somente nesta tela. Nenhum destinatário foi selecionado e nada foi enviado ou salvo.",
    );
  }

  function clearSelection() {
    setPurpose("");
    setChannel("");
    setTemplate("");
    setPreviewVisible(false);
    setNotice("Seleção e prévia local limpas.");
  }

  return (
    <section aria-labelledby="m32-title" className="space-y-6">
      <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950">
        DEMONSTRAÇÃO — comunicação externa e interna desativada. Não há
        destinatários, integração, fila real ou persistência.
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m32-title"
          >
            Comunicação institucional
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">{module.description}</p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-950">
          Envio desativado
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {module.metrics.map((metric) => (
          <article
            className="rounded-2xl border border-slate-200 bg-white p-4"
            key={metric.label}
          >
            <p className="text-sm text-slate-500">{metric.label}</p>
            <p className="mt-2 text-lg font-semibold">{metric.value}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {metric.note}
            </p>
          </article>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <nav
          aria-label="Seções de comunicação institucional"
          className="flex gap-2 overflow-x-auto"
        >
          {module.screens.map((screen) => (
            <Button
              variant="custom"
              aria-pressed={effectiveScreen === screen}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${effectiveScreen === screen ? "bg-emerald-800 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"}`}
              key={screen}
              onClick={() => {
                setActiveScreen(screen);
                setNotice("");
              }}
              type="button"
            >
              {screen}
            </Button>
          ))}
        </nav>
      </div>

      {effectiveScreen === module.screens[0] ? (
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <section
            aria-labelledby="m32-workspace"
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <h3 className="font-semibold" id="m32-workspace">
              Montar prévia fictícia
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              As escolhas abaixo só atualizam a demonstração no navegador.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium" htmlFor="m32-purpose">
                Finalidade candidata
                <Select
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                  id="m32-purpose"
                  onChange={(event) =>
                    updateChoice(() => setPurpose(event.target.value))
                  }
                  value={purpose}
                >
                  <option value="">Selecione uma finalidade</option>
                  {purposes.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="text-sm font-medium" htmlFor="m32-channel">
                Canal candidato
                <Select
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                  id="m32-channel"
                  onChange={(event) =>
                    updateChoice(() => setChannel(event.target.value))
                  }
                  value={channel}
                >
                  <option value="">Selecione um canal</option>
                  {channels.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </label>
              <label
                className="text-sm font-medium sm:col-span-2"
                htmlFor="m32-template"
              >
                Modelo de conteúdo demonstrativo
                <Select
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
                  id="m32-template"
                  onChange={(event) =>
                    updateChoice(() => setTemplate(event.target.value))
                  }
                  value={template}
                >
                  <option value="">Selecione um modelo</option>
                  {templates.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                variant="custom"
                className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                onClick={showPreview}
                type="button"
              >
                Gerar prévia local
              </Button>
              <Button
                variant="custom"
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                onClick={clearSelection}
                type="button"
              >
                Limpar seleção
              </Button>
              <Button
                variant="custom"
                className="cursor-not-allowed rounded-lg border border-slate-300 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-500"
                disabled
                title="Envio bloqueado até homologação institucional"
                type="button"
              >
                Enviar — indisponível
              </Button>
              <span className="text-xs text-slate-500">
                Nenhum destinatário será consultado ou escolhido.
              </span>
            </div>
            {notice && (
              <p
                aria-live="polite"
                className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-950"
              >
                {notice}
              </p>
            )}
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h3 className="font-semibold">Destinatário e integração</h3>
            <p className="mt-3 text-sm text-slate-700">
              Nenhum destinatário real ou fictício individualizado.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Provedores: não configurados. Notificação interna: desativada. A
              prévia não cria fila, agenda, protocolo ou registro.
            </p>
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
              Finalidade, base legal, conteúdo, canal, retenção, opt-out e
              supervisão precisam de homologação institucional antes de qualquer
              uso real.
            </p>
          </aside>
        </div>
      ) : effectiveScreen === module.screens[3] ? (
        <section
          aria-labelledby="m32-queue-title"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="border-b border-slate-100 p-5">
            <h3 className="font-semibold" id="m32-queue-title">
              Exemplos de fila demonstrativa
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Não existem envios em processamento; estes itens não são fila de
              mensagens.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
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
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {module.records.map((record) => (
                  <tr key={record.id}>
                    {module.columns.map((column) => (
                      <td className="px-4 py-4" key={column.id}>
                        {record.values[column.id] ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            {module.records.length} exemplos sintéticos · nenhum envio realizado
          </p>
        </section>
      ) : effectiveScreen === module.screens[4] ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-semibold">Gates para eventual homologação</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {module.flow.map((step, index) => (
              <li className="rounded-xl border border-slate-200 p-4" key={step}>
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Etapa {index + 1}
                </span>
                <p className="mt-1 text-sm text-slate-700">{step}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2">
          {effectiveScreen === module.screens[1]
            ? purposes.map((item) => (
                <article
                  className="rounded-xl border border-slate-200 bg-white p-4"
                  key={item}
                >
                  <p className="font-medium">{item}</p>
                  <p className="mt-1 text-sm text-amber-800">
                    Candidata — aguarda homologação
                  </p>
                </article>
              ))
            : templates.map((item) => (
                <article
                  className="rounded-xl border border-slate-200 bg-white p-4"
                  key={item}
                >
                  <p className="font-medium">{item}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {previewCopy[item] ??
                      "Modelo demonstrativo; sem dados reais."}
                  </p>
                  <p className="mt-2 text-xs font-medium text-amber-800">
                    Prévia fictícia — não enviada
                  </p>
                </article>
              ))}
        </section>
      )}

      {previewVisible && effectiveScreen === module.screens[0] && (
        <section
          aria-labelledby="m32-preview-title"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                Prévia local · destinatário: nenhum
              </p>
              <h3 className="mt-1 font-semibold" id="m32-preview-title">
                {purpose}
              </h3>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700">
              {channel}
            </span>
          </div>
          <p className="mt-4 max-w-2xl rounded-lg bg-white p-4 text-sm leading-6 text-slate-800">
            {previewCopy[template] ??
              "Conteúdo demonstrativo sem dados pessoais."}
          </p>
          <p className="mt-3 text-xs text-emerald-900">
            Apenas renderizado na tela atual. Não foi enviado, enfileirado ou
            persistido.
          </p>
        </section>
      )}

      <aside className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">
        <h3 className="font-semibold">Limites da demonstração</h3>
        <p className="mt-1">
          {module.notice ?? "Uso institucional desativado até homologação."}
        </p>
      </aside>
    </section>
  );
}
