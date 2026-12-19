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
  parseRequestsCreateResponse,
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
  }, [initialBeneficiaryId, unitId]);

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
        if (controller.signal.aborted) return;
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
        ? "A consulta da lista permanece bloqueada até a homologação institucional. O envio valida permissões próprias no servidor e no banco; nenhum histórico foi exibido."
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

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Solicitações e protocolos</h1>
      <p role="status" aria-live="polite">
        {message}
      </p>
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
