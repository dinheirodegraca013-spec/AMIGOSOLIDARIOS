"use client";

import { useCallback, useEffect, useState } from "react";

type Beneficiary = { id: string; fullName: string; socialName: string | null };
type Visit = {
  id: string;
  beneficiaryId: string;
  beneficiaryName: string;
  checkedInAt: string;
  version: number;
};
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parseBeneficiaries(value: unknown): Beneficiary[] | null {
  if (
    !object(value) ||
    value.ok !== true ||
    !Array.isArray(value.beneficiaries)
  )
    return null;
  const items = value.beneficiaries;
  return items.every(
    (item) =>
      object(item) &&
      typeof item.id === "string" &&
      uuidPattern.test(item.id) &&
      typeof item.fullName === "string" &&
      (item.socialName === null || typeof item.socialName === "string"),
  )
    ? (items as Beneficiary[])
    : null;
}
function parseVisits(value: unknown): Visit[] | null {
  if (!object(value) || value.ok !== true || !Array.isArray(value.visits))
    return null;
  return value.visits.every(
    (item) =>
      object(item) &&
      typeof item.id === "string" &&
      uuidPattern.test(item.id) &&
      typeof item.beneficiaryId === "string" &&
      uuidPattern.test(item.beneficiaryId) &&
      typeof item.beneficiaryName === "string" &&
      typeof item.checkedInAt === "string" &&
      Number.isSafeInteger(item.version),
  )
    ? (value.visits as Visit[])
    : null;
}

export function ReceptionDesk({ unitId }: { unitId: string }) {
  const [query, setQuery] = useState("");
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [visits, setVisits] = useState<Visit[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const refreshVisits = useCallback(async () => {
    const response = await fetch(`/api/units/${unitId}/reception`, {
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    const parsed = response.ok ? parseVisits(payload) : null;
    if (!parsed)
      throw new Error("Não foi possível carregar as visitas autorizadas.");
    setVisits(parsed);
  }, [unitId]);

  useEffect(() => {
    void refreshVisits().catch(() =>
      setError("Não foi possível carregar as visitas autorizadas."),
    );
  }, [refreshVisits]);
  useEffect(() => {
    const q = query.trim();
    if (Array.from(q).length < 2) {
      setBeneficiaries([]);
      setSelectedId("");
      return;
    }
    let active = true;
    const timer = setTimeout(() => {
      void fetch(
        `/api/units/${unitId}/beneficiaries?q=${encodeURIComponent(q)}`,
        { cache: "no-store" },
      )
        .then(async (response) => ({
          response,
          payload: await response.json().catch(() => null),
        }))
        .then(({ response, payload }) => {
          const parsed = response.ok ? parseBeneficiaries(payload) : null;
          if (!active) return;
          if (!parsed) {
            setBeneficiaries([]);
            setError("Busca de cadastros indisponível para esta unidade.");
            return;
          }
          setError("");
          setBeneficiaries(parsed);
          setSelectedId("");
        })
        .catch(() => {
          if (active)
            setError("Busca de cadastros indisponível para esta unidade.");
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, unitId]);

  async function checkIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!uuidPattern.test(selectedId)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/units/${unitId}/reception`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ beneficiaryId: selectedId }),
      });
      if (!response.ok)
        throw new Error("Check-in não autorizado ou indisponível.");
      setSelectedId("");
      setQuery("");
      setBeneficiaries([]);
      await refreshVisits();
    } catch {
      setError("Check-in não autorizado ou indisponível.");
    } finally {
      setBusy(false);
    }
  }

  async function checkOut(visitId: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/units/${unitId}/reception/${visitId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        },
      );
      if (!response.ok)
        throw new Error("Check-out não autorizado ou indisponível.");
      await refreshVisits();
    } catch {
      setError("Check-out não autorizado ou indisponível.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">Recepção</h1>
        <p className="mt-2 text-sm text-slate-600">
          Registre check-in e check-out da unidade selecionada.
        </p>
      </header>
      <section
        aria-labelledby="check-in-heading"
        className="rounded-lg border border-slate-200 p-4"
      >
        <h2 id="check-in-heading" className="text-lg font-medium">
          Novo check-in
        </h2>
        <form className="mt-4 space-y-3" onSubmit={checkIn}>
          <label
            className="block text-sm font-medium"
            htmlFor="beneficiary-search"
          >
            Localizar cadastro institucional
          </label>
          <input
            id="beneficiary-search"
            className="w-full rounded border border-slate-300 p-2"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Digite pelo menos dois caracteres"
          />
          <label
            className="block text-sm font-medium"
            htmlFor="beneficiary-choice"
          >
            Beneficiário
          </label>
          <select
            id="beneficiary-choice"
            className="w-full rounded border border-slate-300 p-2"
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            required
          >
            <option value="">Selecione um cadastro encontrado</option>
            {beneficiaries.map((beneficiary) => (
              <option key={beneficiary.id} value={beneficiary.id}>
                {beneficiary.socialName || beneficiary.fullName}
              </option>
            ))}
          </select>
          <button
            className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
            type="submit"
            disabled={busy || !selectedId}
          >
            Registrar check-in
          </button>
        </form>
      </section>
      <section
        aria-labelledby="open-visits-heading"
        className="rounded-lg border border-slate-200 p-4"
      >
        <h2 id="open-visits-heading" className="text-lg font-medium">
          Visitas sem check-out
        </h2>
        {visits.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">
            Nenhuma visita aberta visível nesta unidade.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-200">
            {visits.map((visit) => (
              <li
                key={visit.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <span>
                  {visit.beneficiaryName} · Entrada:{" "}
                  {new Date(visit.checkedInAt).toLocaleString()}
                </span>
                <button
                  className="rounded border border-slate-400 px-3 py-2 disabled:opacity-50"
                  type="button"
                  disabled={busy}
                  onClick={() => void checkOut(visit.id)}
                >
                  Registrar check-out
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-sm text-slate-600">
        Exceções de saída esquecida, desistência, visita interrompida, saída sem
        atendimento e correção de horário aguardam regras e alçadas homologadas.
        Uma visita sem saída permanece aberta, sem horário estimado.
      </p>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </main>
  );
}
