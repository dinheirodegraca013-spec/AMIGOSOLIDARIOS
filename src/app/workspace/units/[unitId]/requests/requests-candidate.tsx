"use client";

import { useEffect, useState } from "react";
import {
  type ReceptionFieldDefinition,
  type ReceptionFormId,
  receptionFormDefinitions,
} from "../../../../../lib/reception/form-definitions";
import {
  isValidUnitId,
  parseRequestsReadResponse,
  type RequestsReadState,
} from "./contract";

export function getPreviewFields(
  formId: ReceptionFormId,
): readonly ReceptionFieldDefinition[] {
  const form = receptionFormDefinitions.find((item) => item.id === formId);
  return (
    form?.fields.filter(
      (field) => !field.requiresApprovedAccess && !field.restricted,
    ) ?? []
  );
}

export function RequestsCandidate({ unitId }: { unitId: string }) {
  const [state, setState] = useState<RequestsReadState | "loading">("loading");
  const [selectedFormId, setSelectedFormId] = useState<ReceptionFormId>("F01");

  useEffect(() => {
    const controller = new AbortController();
    if (!isValidUnitId(unitId)) {
      setState("unavailable");
      return () => controller.abort();
    }

    void fetch(`/api/units/${unitId}/requests`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        let body: unknown;
        try {
          body = await response.json();
        } catch {
          body = null;
        }
        setState(parseRequestsReadResponse(response.status, body));
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("unavailable");
      });

    return () => controller.abort();
  }, [unitId]);

  const message =
    state === "loading"
      ? "Consultando disponibilidade do módulo…"
      : state === "blocked"
        ? "A consulta de solicitações permanece bloqueada até a homologação institucional das regras, campos, estados e permissões. Nenhum protocolo é gerado ou entregue."
        : "Não foi possível validar o acesso ao módulo. Nenhuma solicitação ou protocolo foi exibido.";
  const selectedForm = receptionFormDefinitions.find(
    (form) => form.id === selectedFormId,
  );

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Solicitações e protocolos</h1>
      <p role="status" aria-live="polite">
        {message}
      </p>
      <p className="text-sm text-muted-foreground">Unidade: {unitId}</p>
      <section aria-labelledby="request-form-heading" className="space-y-3">
        <h2 id="request-form-heading" className="text-lg font-medium">
          Campos previstos (visualização)
        </h2>
        <label className="block space-y-1" htmlFor="request-form">
          <span>Tipo de solicitação</span>
          <select
            className="block w-full rounded border p-2"
            id="request-form"
            value={selectedFormId}
            onChange={(event) =>
              setSelectedFormId(event.target.value as ReceptionFormId)
            }
          >
            {receptionFormDefinitions.map((form) => (
              <option key={form.id} value={form.id}>
                {form.name}
              </option>
            ))}
          </select>
        </label>
        {selectedForm && (
          <div>
            <h3 className="font-medium">{selectedForm.name}</h3>
            <ul className="list-disc pl-6">
              {getPreviewFields(selectedFormId).map((field) => (
                <li key={field.id}>
                  {field.label}
                  {field.serverGenerated ? " (gerado pelo sistema)" : ""}
                </li>
              ))}
            </ul>
          </div>
        )}
        <p id="operational-lock" className="text-sm text-muted-foreground">
          Esta tela mostra somente nomes dos campos. Consulta e envio aguardam
          homologação institucional.
        </p>
        <button
          aria-describedby="operational-lock"
          className="rounded border px-3 py-2 opacity-60"
          disabled
          type="button"
        >
          Enviar solicitação (bloqueado)
        </button>
      </section>
    </main>
  );
}
