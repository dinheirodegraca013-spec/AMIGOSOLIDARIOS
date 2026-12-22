"use client";

import { useMemo, useRef, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { Button } from "../../../components/ui/button";
import { Select } from "../../../components/ui/fields";

const scenarios = [
  {
    id: "request-unassigned",
    title: "Solicitação administrativa sem responsável",
    event: "Solicitação demonstrativa criada",
    audience: "Destino não configurado",
    preview:
      "Demonstração: uma solicitação fictícia aguarda definição de responsável. Nenhuma ação foi enviada.",
  },
  {
    id: "request-stage",
    title: "Mudança de etapa de solicitação",
    event: "Etapa alterada em cenário fictício",
    audience: "Destino não configurado",
    preview:
      "Demonstração: um fluxo fictício mudou de etapa. Gatilho e público-alvo aguardam homologação.",
  },
  {
    id: "technical-outage",
    title: "Indisponibilidade técnica genérica",
    event: "Falha técnica simulada",
    audience: "Destino não configurado",
    preview:
      "Demonstração: ocorreu uma indisponibilidade técnica fictícia. Nenhum incidente real está sendo reportado.",
  },
] as const;

export function M33PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [selectedId, setSelectedId] = useState<string>(scenarios[0].id);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [notice, setNotice] = useState("");
  const [previewHistory, setPreviewHistory] = useState<
    Array<{ id: number; title: string }>
  >([]);
  const nextPreviewId = useRef(1);
  const selected = useMemo(
    () =>
      scenarios.find((scenario) => scenario.id === selectedId) ?? scenarios[0],
    [selectedId],
  );

  function showPreview() {
    setPreviewVisible(true);
    const preview = { id: nextPreviewId.current++, title: selected.title };
    setPreviewHistory((current) => [preview, ...current].slice(0, 5));
    setNotice("Prévia local exibida. Nada foi enviado, agendado ou salvo.");
  }

  return (
    <section aria-labelledby="m33-title" className="space-y-6">
      <div
        className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        role="status"
      >
        <p className="text-sm font-bold uppercase tracking-wide">
          Somente prévia local
        </p>
        <p className="mt-2 text-sm leading-6">
          M33 é uma demonstração com eventos fictícios. Não há integração com
          e-mail, SMS, push ou outros canais; nenhuma notificação é enviada ou
          persistida.
        </p>
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1
            className="mt-1 text-3xl font-semibold tracking-tight"
            id="m33-title"
          >
            Automações e notificações
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Revise exemplos de eventos internos e os critérios que ainda
            precisam de definição institucional.
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-medium text-amber-950">
          Operação bloqueada
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Cenários fictícios", String(scenarios.length)],
          ["Canal integrado", "Nenhum"],
          ["Destino configurado", "Não"],
          ["Homologação", "Pendente"],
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

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section
          aria-labelledby="m33-scenario-title"
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h2 className="font-semibold" id="m33-scenario-title">
            Pré-visualizar um cenário
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            A seleção altera somente o conteúdo exibido nesta tela.
          </p>

          <label
            className="mt-5 block text-sm font-medium"
            htmlFor="m33-scenario"
          >
            Cenário demonstrativo
            <Select
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal"
              id="m33-scenario"
              onChange={(event) => {
                setSelectedId(event.target.value);
                setPreviewVisible(false);
                setNotice("");
              }}
              value={selectedId}
            >
              {scenarios.map((scenario) => (
                <option key={scenario.id} value={scenario.id}>
                  {scenario.title} (fictício)
                </option>
              ))}
            </Select>
          </label>

          <Button
            variant="custom"
            className="mt-4 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            onClick={showPreview}
            type="button"
          >
            Exibir prévia local
          </Button>

          {previewVisible && (
            <div
              aria-live="polite"
              className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-semibold">{selected.title}</h3>
                <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-emerald-900">
                  Não enviada
                </span>
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium uppercase text-slate-500">
                    Evento fictício
                  </dt>
                  <dd className="mt-1">{selected.event}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase text-slate-500">
                    Público-alvo
                  </dt>
                  <dd className="mt-1">{selected.audience}</dd>
                </div>
              </dl>
              <p className="mt-4 border-t border-emerald-200 pt-3 text-sm leading-6">
                {selected.preview}
              </p>
            </div>
          )}

          {notice && (
            <p
              aria-live="polite"
              className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700"
            >
              {notice}
            </p>
          )}
        </section>

        <aside
          aria-labelledby="m33-gates-title"
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h2 className="font-semibold" id="m33-gates-title">
            Regras que aguardam homologação
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
            <li className="rounded-lg bg-slate-50 p-3">
              Definir finalidade, evento-gatilho e critérios para evitar avisos
              duplicados.
            </li>
            <li className="rounded-lg bg-slate-50 p-3">
              Aprovar canal, público-alvo e autorização por função e unidade.
            </li>
            <li className="rounded-lg bg-slate-50 p-3">
              Definir conteúdo mínimo, retenção, auditoria e tratamento de
              falhas.
            </li>
            <li className="rounded-lg bg-slate-50 p-3">
              Revisar requisitos de privacidade antes de qualquer mensagem
              operacional.
            </li>
          </ul>
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
            Os registros desta demonstração são exemplos sintéticos. Não inclua
            nomes, contatos nem informações sobre beneficiários.
          </p>
        </aside>
      </div>

      <section
        aria-labelledby="m33-events-title"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-semibold" id="m33-events-title">
            Exemplos de eventos internos
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Extraídos da configuração candidata; não correspondem a entregas
            reais.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Cenário</th>
                <th className="px-5 py-3 font-semibold">Gatilho</th>
                <th className="px-5 py-3 font-semibold">Destino</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {module.records.map((record) => (
                <tr key={record.id}>
                  <td className="px-5 py-4 font-medium">
                    {record.values.title ?? "Evento demonstrativo"}
                  </td>
                  <td className="px-5 py-4">
                    {record.values.event ?? "Pendente de homologação"}
                  </td>
                  <td className="px-5 py-4">
                    {record.values.recipient ?? "Não configurado"}
                  </td>
                </tr>
              ))}
              {module.records.length === 0 && (
                <tr>
                  <td className="px-5 py-6 text-slate-500" colSpan={3}>
                    Nenhum cenário fictício cadastrado no catálogo.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section
        aria-labelledby="m33-history-title"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold" id="m33-history-title">
              Histórico desta sessão
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Registra somente as prévias abertas nesta tela; desaparece ao sair
              e não representa envio ou entrega.
            </p>
          </div>
          <Button
            variant="custom"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={previewHistory.length === 0}
            onClick={() => setPreviewHistory([])}
            type="button"
          >
            Limpar histórico desta sessão
          </Button>
        </div>
        {previewHistory.length > 0 ? (
          <ol className="mt-4 space-y-2">
            {previewHistory.map(({ id, title }) => (
              <li
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"
                key={id}
              >
                <span>{title}</span>
                <span className="text-xs font-medium text-slate-600">
                  Prévia local · não enviada
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
            Nenhuma prévia foi aberta nesta sessão.
          </p>
        )}
      </section>
    </section>
  );
}
