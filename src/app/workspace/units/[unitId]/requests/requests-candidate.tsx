"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  type ReceptionFieldDefinition,
  type ReceptionFormId,
  receptionFormDefinitions,
} from "../../../../../lib/reception/form-definitions";
import {
  isWithinRequestTextLimit,
  MAX_REQUEST_TEXT_CHARACTERS,
} from "../../../../../lib/requests/input";
import {
  isValidUnitId,
  isValidUuid,
  parseRequestHistoryResponse,
  parseRequestsCreateResponse,
  parseRequestsReadResponse,
  type RequestHistoryState,
  type RequestsReadState,
} from "./contract";

type HistoryState = RequestHistoryState | { type: "loading" };

const statusLabels: Record<string, string> = {
  open: "Aberta",
  triage: "Em triagem",
  analysis: "Em análise",
  awaiting_documentation: "Aguardando documentação",
  awaiting_availability: "Aguardando disponibilidade",
  awaiting_third_parties: "Aguardando terceiros",
  in_progress: "Em execução",
  partially_fulfilled: "Parcialmente atendida",
  resolved: "Resolvida",
  denied: "Indeferida",
  cancelled: "Cancelada",
  reopened: "Reaberta",
};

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

export function RequestsCandidate({
  unitId,
  initialBeneficiaryId,
  invalidBeneficiaryLink = false,
}: {
  unitId: string;
  initialBeneficiaryId?: string;
  invalidBeneficiaryLink?: boolean;
}) {
  const activeUnitId = useRef(unitId);
  const unitGeneration = useRef(0);
  const submittingGenerations = useRef(new Set<number>());
  const [state, setState] = useState<RequestsReadState | "loading">("loading");
  const [selectedFormId, setSelectedFormId] = useState<ReceptionFormId>("F01");
  const [beneficiaryId, setBeneficiaryId] = useState(
    initialBeneficiaryId ?? "",
  );
  const [referral, setReferral] = useState("");
  const [equipmentRequested, setEquipmentRequested] = useState("");
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [historyById, setHistoryById] = useState<Record<string, HistoryState>>(
    {},
  );

  useEffect(() => {
    if (activeUnitId.current === unitId) return;
    activeUnitId.current = unitId;
    unitGeneration.current += 1;
    setState("loading");
    setSelectedFormId("F01");
    setBeneficiaryId(initialBeneficiaryId ?? "");
    setReferral("");
    setEquipmentRequested("");
    setSubmissionMessage("");
    setSubmitting(false);
    setHistoryById({});
  }, [initialBeneficiaryId, unitId]);

  useEffect(() => {
    const controller = new AbortController();
    if (!isValidUnitId(unitId)) {
      setState({ type: "unavailable" });
      return () => controller.abort();
    }

    const query = new URLSearchParams({ page: "1", pageSize: "25" });
    if (initialBeneficiaryId && isValidUuid(initialBeneficiaryId))
      query.set("beneficiaryId", initialBeneficiaryId.toLowerCase());

    void fetch(`/api/units/${unitId}/requests?${query.toString()}`, {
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
        if (controller.signal.aborted) return;
        setState(parseRequestsReadResponse(response.status, body));
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ type: "unavailable" });
      });

    return () => controller.abort();
  }, [initialBeneficiaryId, unitId]);

  const message =
    state === "loading"
      ? "Consultando disponibilidade do módulo…"
      : state.type === "blocked"
        ? "A consulta foi negada pelas permissões atuais. Nenhum histórico foi exibido."
        : state.type === "ready"
          ? state.requests.length === 0
            ? "Nenhuma solicitação encontrada neste escopo."
            : `${state.requests.length} solicitação(ões) carregada(s) no escopo autorizado.`
          : "Não foi possível validar o acesso ao módulo. Nenhuma solicitação ou protocolo foi exibido.";
  const selectedForm = receptionFormDefinitions.find(
    (form) => form.id === selectedFormId,
  );
  const referralTooLong = !isWithinRequestTextLimit(referral);
  const equipmentTooLong = !isWithinRequestTextLimit(equipmentRequested);
  const beneficiaryIdInvalid =
    beneficiaryId.trim().length > 0 && !isValidUuid(beneficiaryId.trim());

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submittedGeneration = unitGeneration.current;
    if (submittingGenerations.current.has(submittedGeneration)) return;
    submittingGenerations.current.add(submittedGeneration);
    setSubmitting(true);
    setSubmissionMessage("");
    try {
      const response = await fetch(`/api/units/${unitId}/requests`, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          beneficiaryId: beneficiaryId.trim(),
          formId: selectedFormId,
          formVersion: selectedForm?.version,
          referral: referral.trim() || null,
          ...(selectedFormId === "F08"
            ? { equipmentRequested: equipmentRequested.trim() }
            : {}),
        }),
      });
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        body = null;
      }
      const result = parseRequestsCreateResponse(response.status, body);
      if (submittedGeneration !== unitGeneration.current) return;
      setSubmissionMessage(
        result.type === "created"
          ? `Solicitação registrada. Protocolo ${result.id}.`
          : result.type === "blocked"
            ? "O envio foi negado pelas permissões atuais. Nenhuma solicitação foi criada."
            : "Não foi possível confirmar o envio. Consulte o acesso antes de tentar novamente.",
      );
      if (result.type === "created") {
        setHistoryById({});
        try {
          const query = new URLSearchParams({ page: "1", pageSize: "25" });
          if (isValidUuid(beneficiaryId.trim()))
            query.set("beneficiaryId", beneficiaryId.trim().toLowerCase());
          const refreshed = await fetch(
            `/api/units/${unitId}/requests?${query.toString()}`,
            { credentials: "same-origin", cache: "no-store" },
          );
          const refreshedBody: unknown = await refreshed.json();
          if (submittedGeneration === unitGeneration.current)
            setState(
              parseRequestsReadResponse(refreshed.status, refreshedBody),
            );
        } catch {
          if (submittedGeneration === unitGeneration.current)
            setState({ type: "unavailable" });
        }
      }
    } catch {
      if (submittedGeneration !== unitGeneration.current) return;
      setSubmissionMessage(
        "Não foi possível confirmar o envio. Consulte o acesso antes de tentar novamente.",
      );
    } finally {
      submittingGenerations.current.delete(submittedGeneration);
      if (submittedGeneration === unitGeneration.current) setSubmitting(false);
    }
  }

  async function showRequestHistory(requestId: string) {
    const current = historyById[requestId];
    if (current?.type === "ready" || current?.type === "loading") return;
    const generation = unitGeneration.current;
    setHistoryById((history) => ({
      ...history,
      [requestId]: { type: "loading" },
    }));
    try {
      const response = await fetch(
        `/api/units/${unitId}/requests/${requestId}`,
        { credentials: "same-origin", cache: "no-store" },
      );
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        body = null;
      }
      if (generation !== unitGeneration.current) return;
      const result = parseRequestHistoryResponse(
        response.status,
        body,
        requestId,
      );
      setHistoryById((history) => ({ ...history, [requestId]: result }));
    } catch {
      if (generation !== unitGeneration.current) return;
      setHistoryById((history) => ({
        ...history,
        [requestId]: { type: "unavailable" },
      }));
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Solicitações e protocolos</h1>
      <p role="status" aria-live="polite">
        {message}
      </p>
      {state !== "loading" && state.type === "ready" && (
        <section
          aria-labelledby="request-history-heading"
          className="space-y-3"
        >
          <h2 className="text-lg font-medium" id="request-history-heading">
            Histórico de solicitações
          </h2>
          {state.requests.length === 0 ? (
            <p>Nenhuma solicitação registrada neste escopo.</p>
          ) : (
            <ul className="space-y-2">
              {state.requests.map((request) => {
                const history = historyById[request.id];
                return (
                  <li
                    className="rounded border border-slate-200 p-3"
                    key={request.id}
                  >
                    <p className="font-medium">Protocolo {request.id}</p>
                    <p>
                      Formulário {request.formId} ·{" "}
                      {statusLabels[request.status]}
                    </p>
                    <time dateTime={request.createdAt}>
                      {new Date(request.createdAt).toLocaleString("pt-BR")}
                    </time>
                    <button
                      aria-controls={`request-history-${request.id}`}
                      aria-expanded={history?.type === "ready"}
                      className="ml-3 rounded border px-2 py-1"
                      onClick={() => void showRequestHistory(request.id)}
                      type="button"
                    >
                      {history?.type === "ready"
                        ? "Histórico carregado"
                        : "Ver histórico"}
                    </button>
                    {history?.type === "loading" && (
                      <p role="status">Carregando histórico…</p>
                    )}
                    {history?.type === "blocked" && (
                      <p role="status">A leitura do histórico foi negada.</p>
                    )}
                    {history?.type === "not_found" && (
                      <p role="status">
                        Protocolo não encontrado neste escopo.
                      </p>
                    )}
                    {history?.type === "unavailable" && (
                      <p role="status">
                        Não foi possível carregar o histórico.
                      </p>
                    )}
                    {history?.type === "ready" && (
                      <ol
                        className="mt-2 space-y-1"
                        id={`request-history-${request.id}`}
                      >
                        {history.events.map((event) => (
                          <li
                            key={`${event.type}-${event.occurredAt}-${event.previousStatus ?? "none"}-${event.nextStatus ?? "none"}`}
                          >
                            <time dateTime={event.occurredAt}>
                              {new Date(event.occurredAt).toLocaleString(
                                "pt-BR",
                              )}
                            </time>
                            {" — "}
                            {event.type === "created"
                              ? "Solicitação criada"
                              : event.type === "status_changed"
                                ? `Status: ${event.previousStatus ? statusLabels[event.previousStatus] : "—"} → ${event.nextStatus ? statusLabels[event.nextStatus] : "—"}`
                                : "Evento administrativo registrado"}
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
      {invalidBeneficiaryLink && (
        <p className="text-sm text-amber-800" role="status">
          Link de beneficiário inválido. Revise a seleção manualmente.
        </p>
      )}
      <p className="text-sm text-muted-foreground">Unidade: {unitId}</p>
      <section aria-labelledby="request-form-heading" className="space-y-3">
        <h2 id="request-form-heading" className="text-lg font-medium">
          Registrar solicitação
        </h2>
        <form className="space-y-3" onSubmit={submitRequest}>
          <label className="block space-y-1" htmlFor="request-form">
            <span>Tipo de solicitação</span>
            <select
              className="block w-full rounded border p-2"
              id="request-form"
              value={selectedFormId}
              onChange={(event) => {
                setSelectedFormId(event.target.value as ReceptionFormId);
                setSubmissionMessage("");
              }}
            >
              {receptionFormDefinitions.map((form) => (
                <option key={form.id} value={form.id}>
                  {form.name}
                </option>
              ))}
            </select>
          </label>
          <section
            aria-labelledby="request-preview-heading"
            aria-live="polite"
            className="rounded border border-slate-200 p-3"
          >
            <h3 className="font-medium" id="request-preview-heading">
              Prévia dos campos — {selectedForm?.name ?? selectedFormId}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Campos previstos para o formulário. Dados restritos não são
              exibidos nem copiados do cadastro do beneficiário.
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {getPreviewFields(selectedFormId).map((field) => (
                <li key={field.id}>
                  {field.label}
                  {field.serverGenerated ? " — gerada pelo servidor" : ""}
                </li>
              ))}
            </ul>
          </section>
          <label className="block space-y-1" htmlFor="request-beneficiary-id">
            <span>ID interno do beneficiário</span>
            <input
              aria-describedby={
                beneficiaryIdInvalid
                  ? "request-beneficiary-id-error"
                  : undefined
              }
              aria-invalid={beneficiaryIdInvalid || undefined}
              autoComplete="off"
              className="block w-full rounded border p-2"
              id="request-beneficiary-id"
              onChange={(event) => setBeneficiaryId(event.target.value)}
              required
              value={beneficiaryId}
            />
          </label>
          {beneficiaryIdInvalid && (
            <p
              className="text-sm text-red-700"
              id="request-beneficiary-id-error"
              role="alert"
            >
              Informe um ID interno de beneficiário válido.
            </p>
          )}
          <label className="block space-y-1" htmlFor="request-referral">
            <span>Referência (opcional)</span>
            <input
              className="block w-full rounded border p-2"
              id="request-referral"
              maxLength={MAX_REQUEST_TEXT_CHARACTERS * 2}
              aria-describedby={
                referralTooLong ? "request-referral-error" : undefined
              }
              aria-invalid={referralTooLong}
              onChange={(event) => setReferral(event.target.value)}
              value={referral}
            />
          </label>
          {referralTooLong && (
            <p
              className="text-sm text-red-700"
              id="request-referral-error"
              role="alert"
            >
              Use até {MAX_REQUEST_TEXT_CHARACTERS} caracteres.
            </p>
          )}
          {selectedFormId === "F08" && (
            <label className="block space-y-1" htmlFor="request-equipment">
              <span>Equipamento solicitado</span>
              <input
                className="block w-full rounded border p-2"
                id="request-equipment"
                maxLength={MAX_REQUEST_TEXT_CHARACTERS * 2}
                aria-describedby={
                  equipmentTooLong ? "request-equipment-error" : undefined
                }
                aria-invalid={equipmentTooLong}
                onChange={(event) => setEquipmentRequested(event.target.value)}
                required
                value={equipmentRequested}
              />
            </label>
          )}
          {selectedFormId === "F08" && equipmentTooLong && (
            <p
              className="text-sm text-red-700"
              id="request-equipment-error"
              role="alert"
            >
              Use até {MAX_REQUEST_TEXT_CHARACTERS} caracteres.
            </p>
          )}
          <p id="operational-lock" className="text-sm text-muted-foreground">
            O envio exige sessão AAL2, permissão da unidade e execução
            autorizada no banco. Dados pessoais do beneficiário não são copiados
            para a solicitação.
          </p>
          <p aria-live="polite" role="status">
            {submissionMessage}
          </p>
          <button
            aria-describedby="operational-lock"
            className="rounded border px-3 py-2 disabled:opacity-60"
            disabled={
              submitting ||
              !isValidUuid(beneficiaryId.trim()) ||
              referralTooLong ||
              (selectedFormId === "F08" &&
                (!equipmentRequested.trim() || equipmentTooLong))
            }
            type="submit"
          >
            {submitting ? "Enviando…" : "Enviar solicitação"}
          </button>
        </form>
      </section>
    </main>
  );
}
