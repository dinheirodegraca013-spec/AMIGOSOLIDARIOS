"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Unit = {
  id: string;
  name: string;
  code: string | null;
  status: "active" | "inactive";
};
type UnitsPayload = {
  units: Unit[];
  canCreate: boolean;
  canUpdate: boolean;
  canUpdateStatus: boolean;
};
type LoadState =
  | { kind: "loading" }
  | { kind: "error" }
  | ({ kind: "ready" } & UnitsPayload);

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUnit(value: unknown): value is Unit {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const unit = value as Record<string, unknown>;
  return (
    typeof unit.id === "string" &&
    typeof unit.name === "string" &&
    (unit.code === null || typeof unit.code === "string") &&
    (unit.status === "active" || unit.status === "inactive")
  );
}

function parseUnitsPayload(value: unknown): UnitsPayload | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const payload = value as Record<string, unknown>;
  if (
    payload.ok !== true ||
    !Array.isArray(payload.units) ||
    !payload.units.every(isUnit)
  ) {
    return null;
  }
  return {
    units: payload.units,
    canCreate: payload.canCreate === true,
    canUpdate: payload.canUpdate === true,
    canUpdateStatus: payload.canUpdateStatus === true,
  };
}

async function readUnits(signal?: AbortSignal): Promise<UnitsPayload | null> {
  const response = await fetch("/api/units", {
    method: "GET",
    mode: "same-origin",
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error",
    signal,
  });
  if (!response.ok) return null;
  try {
    return parseUnitsPayload(await response.json());
  } catch {
    return null;
  }
}

export function UnitsList() {
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const savingRef = useRef(false);
  const [editing, setEditing] = useState<Unit | null>(null);
  const [editName, setEditName] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editStatus, setEditStatus] = useState<Unit["status"]>("active");

  useEffect(() => {
    const controller = new AbortController();
    async function loadUnits() {
      try {
        const payload = await readUnits(controller.signal);
        if (!controller.signal.aborted) {
          setState(payload ? { kind: "ready", ...payload } : { kind: "error" });
        }
      } catch {
        if (!controller.signal.aborted) setState({ kind: "error" });
      }
    }
    void loadUnits();
    return () => controller.abort();
  }, []);

  async function createUnit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      state.kind !== "ready" ||
      !state.canCreate ||
      savingRef.current ||
      !name.trim()
    ) {
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch("/api/units", {
        method: "POST",
        mode: "same-origin",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          ...(code.trim() ? { code: code.trim() } : {}),
        }),
      });

      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error" });
        setName("");
        setCode("");
        setNotice("Acesso não autorizado. Nenhuma unidade foi exibida.");
        return;
      }
      if (response.status === 409) {
        setNotice("Esse código já está em uso.");
        return;
      }

      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        // Invalid response bodies must never be presented as success.
      }
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        typeof (result as Record<string, unknown>).unitId !== "string" ||
        !uuidPattern.test((result as Record<string, unknown>).unitId as string)
      ) {
        setNotice("Não foi possível cadastrar a unidade. Tente novamente.");
        return;
      }

      setName("");
      setCode("");
      const refreshed = await readUnits();
      if (!refreshed) {
        setState({ kind: "error" });
        setNotice(
          "Unidade cadastrada, mas não foi possível atualizar a lista.",
        );
        return;
      }
      setState({ kind: "ready", ...refreshed });
      setNotice("Unidade cadastrada.");
    } catch {
      setNotice("Não foi possível cadastrar a unidade. Tente novamente.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function updateUnit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      state.kind !== "ready" ||
      !state.canUpdate ||
      !editing ||
      savingRef.current ||
      !editName.trim()
    )
      return;

    savingRef.current = true;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(editing.id)}`,
        {
          method: "PATCH",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: editName.trim(),
            code: editCode.trim() || null,
            ...(state.canUpdateStatus ? { status: editStatus } : {}),
          }),
        },
      );

      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error" });
        setEditing(null);
        setNotice("Acesso não autorizado. Nenhuma unidade foi exibida.");
        return;
      }
      if (response.status === 409) {
        setNotice("Esse código já está em uso.");
        return;
      }

      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        /* Invalid bodies cannot confirm success. */
      }
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        (result as Record<string, unknown>).unitId !== editing.id
      ) {
        setNotice("Não foi possível atualizar a unidade. Tente novamente.");
        return;
      }

      const refreshed = await readUnits();
      if (!refreshed) {
        setState({ kind: "error" });
        setEditing(null);
        setNotice(
          "Unidade atualizada, mas não foi possível atualizar a lista.",
        );
        return;
      }
      setState({ kind: "ready", ...refreshed });
      setEditing(null);
      setNotice("Unidade atualizada.");
    } catch {
      setNotice("Não foi possível atualizar a unidade. Tente novamente.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">
          Amigos Solidários · SIGS
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          Unidades
        </h1>
        <p className="mt-2 text-base leading-7 text-slate-700">
          Unidades cadastradas na instituição.
        </p>
      </header>

      {state.kind === "loading" ? (
        <p
          role="status"
          className="rounded-xl border border-slate-200 p-5 text-slate-700"
        >
          Carregando unidades…
        </p>
      ) : state.kind === "error" ? (
        <section
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        >
          <h2 className="font-semibold">
            Não foi possível carregar as unidades
          </h2>
          <p className="mt-2">
            {notice ||
              "Sua sessão ou autorização pode ter expirado. Entre novamente ou solicite acesso ao responsável."}
          </p>
        </section>
      ) : (
        <>
          <p role="status" aria-live="polite" className="mb-4">
            {notice}
          </p>
          {state.canCreate ? (
            <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-950">
                Cadastrar unidade
              </h2>
              <form
                className="mt-4 grid gap-4 sm:grid-cols-2"
                aria-label="Criar unidade"
                onSubmit={createUnit}
              >
                <label className="block text-sm font-medium text-slate-800">
                  Nome da unidade
                  <input
                    className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                    autoComplete="organization"
                    name="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    disabled={saving}
                  />
                </label>
                <label className="block text-sm font-medium text-slate-800">
                  Código{" "}
                  <span className="font-normal text-slate-600">(opcional)</span>
                  <input
                    className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                    name="code"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    disabled={saving}
                  />
                </label>
                <div className="sm:col-span-2">
                  <button
                    className="min-h-11 rounded-lg bg-emerald-800 px-4 py-2 font-medium text-white enabled:hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    type="submit"
                    disabled={saving || !name.trim()}
                  >
                    {saving ? "Salvando…" : "Cadastrar unidade"}
                  </button>
                  <p role="status" aria-live="polite" className="mt-2">
                    {notice}
                  </p>
                </div>
              </form>
            </section>
          ) : null}

          {state.units.length === 0 ? (
            <p
              role="status"
              className="rounded-xl border border-slate-200 p-5 text-slate-700"
            >
              Nenhuma unidade disponível.
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {state.units.map((unit) => (
                <li
                  key={unit.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h2 className="text-lg font-semibold text-slate-950">
                    {unit.name}
                  </h2>
                  {unit.status === "active" && uuidPattern.test(unit.id) ? (
                    <>
                      <Link
                        className="mt-3 inline-flex min-h-10 items-center rounded-lg border border-emerald-800 px-3 py-1 font-medium text-emerald-900"
                        href={`/workspace/units/${encodeURIComponent(unit.id)}/services`}
                      >
                        Serviços
                      </Link>
                      <Link
                        className="mt-3 ml-2 inline-flex min-h-10 items-center rounded-lg border border-emerald-800 px-3 py-1 font-medium text-emerald-900"
                        href={`/workspace/units/${encodeURIComponent(unit.id)}/contact-channels`}
                      >
                        Canais disponíveis
                      </Link>
                      <Link
                        className="mt-3 ml-2 inline-flex min-h-10 items-center rounded-lg border border-emerald-800 px-3 py-1 font-medium text-emerald-900"
                        href={`/workspace/units/${encodeURIComponent(unit.id)}/categories`}
                      >
                        Categorias (candidato)
                      </Link>
                      <Link
                        className="mt-3 ml-2 inline-flex min-h-10 items-center rounded-lg border border-emerald-800 px-3 py-1 font-medium text-emerald-900"
                        href={`/workspace/units/${encodeURIComponent(unit.id)}/queue`}
                      >
                        Fila de atendimento
                      </Link>
                      <Link
                        className="mt-3 ml-2 inline-flex min-h-10 items-center rounded-lg border border-emerald-800 px-3 py-1 font-medium text-emerald-900"
                        href={`/workspace/units/${encodeURIComponent(unit.id)}/departments`}
                      >
                        Setores (candidato)
                      </Link>
                    </>
                  ) : null}
                  {state.canUpdate ? (
                    <button
                      className="mt-3 min-h-10 rounded-lg border border-emerald-800 px-3 py-1 font-medium text-emerald-900"
                      type="button"
                      aria-label={`Editar unidade ${unit.name}`}
                      disabled={saving}
                      onClick={() => {
                        setEditing(unit);
                        setEditName(unit.name);
                        setEditCode(unit.code ?? "");
                        setEditStatus(unit.status);
                        setNotice("");
                      }}
                    >
                      Editar
                    </button>
                  ) : null}
                  {state.canUpdate && editing?.id === unit.id ? (
                    <form
                      className="mt-4 grid gap-3"
                      aria-label="Editar unidade"
                      onSubmit={updateUnit}
                    >
                      <label className="block text-sm font-medium text-slate-800">
                        Nome da unidade
                        <input
                          className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                          name="name"
                          required
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                          disabled={saving}
                        />
                      </label>
                      <label className="block text-sm font-medium text-slate-800">
                        Código
                        <input
                          className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                          name="code"
                          value={editCode}
                          onChange={(event) => setEditCode(event.target.value)}
                          disabled={saving}
                        />
                      </label>
                      {state.canUpdateStatus ? (
                        <label className="block text-sm font-medium text-slate-800">
                          Situação
                          <select
                            className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                            name="status"
                            value={editStatus}
                            onChange={(event) =>
                              setEditStatus(
                                event.target.value as Unit["status"],
                              )
                            }
                            disabled={saving}
                          >
                            <option value="active">Ativa</option>
                            <option value="inactive">Inativa</option>
                          </select>
                        </label>
                      ) : null}
                      {state.canUpdateStatus &&
                      unit.status === "inactive" &&
                      editStatus === "active" ? (
                        <p className="text-sm text-slate-600">
                          A reativação não reabre vínculos encerrados.
                        </p>
                      ) : null}
                      <div className="flex gap-2">
                        <button
                          className="min-h-10 rounded-lg bg-emerald-800 px-3 font-medium text-white disabled:opacity-60"
                          type="submit"
                          disabled={saving || !editName.trim()}
                        >
                          {saving ? "Salvando…" : "Salvar alterações"}
                        </button>
                        <button
                          className="min-h-10 rounded-lg border px-3"
                          type="button"
                          disabled={saving}
                          onClick={() => setEditing(null)}
                        >
                          Cancelar
                        </button>
                      </div>
                      <p role="status" aria-live="polite">
                        {notice}
                      </p>
                    </form>
                  ) : null}
                  <dl className="mt-3 grid gap-2 text-sm text-slate-700">
                    {unit.code !== null && (
                      <div className="flex gap-2">
                        <dt className="font-medium">Código:</dt>
                        <dd>{unit.code}</dd>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <dt className="font-medium">Situação:</dt>
                      <dd>{unit.status}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
