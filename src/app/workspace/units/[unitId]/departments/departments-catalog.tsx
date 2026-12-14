"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Department = {
  id: string;
  name: string;
  status: "active" | "inactive";
  version: number;
};
type Payload = {
  items: Department[];
  canRead: boolean;
  canCreate: boolean;
  canUpdateMetadata: boolean;
  canUpdateStatus: boolean;
};
type State =
  | { kind: "loading" }
  | { kind: "error" }
  | ({ kind: "ready" } & Payload);

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isDepartment(value: unknown): value is Department {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const department = value as Record<string, unknown>;
  return (
    typeof department.id === "string" &&
    uuidPattern.test(department.id) &&
    typeof department.name === "string" &&
    (department.status === "active" || department.status === "inactive") &&
    typeof department.version === "number" &&
    Number.isSafeInteger(department.version) &&
    department.version > 0
  );
}

function parsePayload(value: unknown): Payload | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const payload = value as Record<string, unknown>;
  if (
    payload.ok !== true ||
    typeof payload.canRead !== "boolean" ||
    typeof payload.canCreate !== "boolean" ||
    typeof payload.canUpdateMetadata !== "boolean" ||
    typeof payload.canUpdateStatus !== "boolean" ||
    !Array.isArray(payload.items) ||
    !payload.items.every(isDepartment) ||
    (!payload.canRead &&
      !payload.canCreate &&
      !payload.canUpdateMetadata &&
      !payload.canUpdateStatus)
  )
    return null;
  return {
    items: (payload.items as Department[]).filter(
      (department) =>
        payload.canRead === true &&
        (payload.canUpdateStatus || department.status === "active"),
    ),
    canRead: payload.canRead,
    canCreate: payload.canCreate,
    canUpdateMetadata: payload.canUpdateMetadata,
    canUpdateStatus: payload.canUpdateStatus,
  };
}

async function readDepartments(unitId: string, signal?: AbortSignal) {
  if (!uuidPattern.test(unitId)) return null;
  const response = await fetch(
    `/api/units/${encodeURIComponent(unitId)}/departments`,
    {
      method: "GET",
      mode: "same-origin",
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      signal,
    },
  );
  if (!response.ok) return null;
  try {
    return parsePayload(await response.json());
  } catch {
    return null;
  }
}

export function DepartmentsCatalog({ unitId }: { unitId: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Department | null>(null);
  const [editName, setEditName] = useState("");
  const [editStatus, setEditStatus] = useState<Department["status"]>("active");
  const savingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const payload = await readDepartments(unitId, controller.signal);
        if (!controller.signal.aborted)
          setState(payload ? { kind: "ready", ...payload } : { kind: "error" });
      } catch {
        if (!controller.signal.aborted) setState({ kind: "error" });
      }
    }
    void load();
    return () => controller.abort();
  }, [unitId]);

  async function refresh() {
    const payload = await readDepartments(unitId);
    if (!payload) {
      setState({ kind: "error" });
      return false;
    }
    setState({ kind: "ready", ...payload });
    return true;
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      state.kind !== "ready" ||
      !state.canCreate ||
      savingRef.current ||
      !name.trim()
    )
      return;
    savingRef.current = true;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/departments`,
        {
          method: "POST",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: name.trim() }),
        },
      );
      const result: unknown = await response.json().catch(() => null);
      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error" });
        setNotice("Acesso não autorizado. Nenhum setor foi exibido.");
        return;
      }
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        typeof (result as Record<string, unknown>).departmentId !== "string" ||
        !uuidPattern.test(
          (result as Record<string, unknown>).departmentId as string,
        ) ||
        typeof (result as Record<string, unknown>).version !== "number" ||
        !Number.isSafeInteger((result as Record<string, unknown>).version) ||
        ((result as Record<string, unknown>).version as number) < 1
      ) {
        setNotice("Não foi possível cadastrar o setor. Tente novamente.");
        return;
      }
      setName("");
      if (await refresh()) setNotice("Setor cadastrado.");
      else
        setNotice("Setor cadastrado, mas não foi possível atualizar a lista.");
    } catch {
      setNotice("Não foi possível cadastrar o setor. Tente novamente.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function updateMetadata(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      state.kind !== "ready" ||
      !state.canUpdateMetadata ||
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
        `/api/units/${encodeURIComponent(unitId)}/departments/${encodeURIComponent(editing.id)}`,
        {
          method: "PATCH",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: editName.trim(),
            version: editing.version,
          }),
        },
      );
      const result: unknown = await response.json().catch(() => null);
      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error" });
        setEditing(null);
        setNotice("Acesso não autorizado. Nenhum setor foi exibido.");
        return;
      }
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        (result as Record<string, unknown>).departmentId !== editing.id ||
        typeof (result as Record<string, unknown>).version !== "number" ||
        !Number.isSafeInteger((result as Record<string, unknown>).version) ||
        ((result as Record<string, unknown>).version as number) < 1
      ) {
        setNotice("Não foi possível atualizar o setor. Tente novamente.");
        return;
      }
      if (await refresh()) {
        setEditing(null);
        setNotice("Setor atualizado.");
      } else {
        setEditing(null);
        setNotice("Setor atualizado, mas não foi possível atualizar a lista.");
      }
    } catch {
      setNotice("Não foi possível atualizar o setor. Tente novamente.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function updateStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      state.kind !== "ready" ||
      !state.canUpdateStatus ||
      !editing ||
      savingRef.current ||
      editStatus === editing.status
    )
      return;
    savingRef.current = true;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/departments/${encodeURIComponent(editing.id)}`,
        {
          method: "PATCH",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            status: editStatus,
            version: editing.version,
          }),
        },
      );
      const result: unknown = await response.json().catch(() => null);
      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error" });
        setEditing(null);
        setNotice("Acesso não autorizado. Nenhum setor foi exibido.");
        return;
      }
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        (result as Record<string, unknown>).departmentId !== editing.id ||
        typeof (result as Record<string, unknown>).version !== "number" ||
        !Number.isSafeInteger((result as Record<string, unknown>).version) ||
        ((result as Record<string, unknown>).version as number) < 1
      ) {
        setNotice(
          "Não foi possível atualizar a situação do setor. Tente novamente.",
        );
        return;
      }
      if (await refresh()) {
        setEditing(null);
        setNotice("Situação do setor atualizada.");
      } else {
        setEditing(null);
        setNotice(
          "Situação atualizada, mas não foi possível atualizar a lista.",
        );
      }
    } catch {
      setNotice(
        "Não foi possível atualizar a situação do setor. Tente novamente.",
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-slate-200 pb-6">
        <Link
          className="text-sm font-medium text-emerald-900"
          href="/workspace/units"
        >
          ← Unidades
        </Link>
        <p className="mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">
          Amigos Solidários · SIGS
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          Setores da unidade
        </h1>
        <p className="mt-2 text-base leading-7 text-slate-700">
          Catálogo candidato local, ainda não homologado. Os setores exibidos
          não atribuem acesso a pessoas.
        </p>
      </header>
      {state.kind === "loading" ? (
        <p
          role="status"
          className="rounded-xl border border-slate-200 p-5 text-slate-700"
        >
          Carregando setores…
        </p>
      ) : state.kind === "error" ? (
        <section
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        >
          <h2 className="font-semibold">
            Não foi possível carregar os setores
          </h2>
          <p className="mt-2">
            A sessão, autorização ou serviço pode estar indisponível. Nenhum
            dado foi exibido.
          </p>
          {notice ? <p className="mt-2">{notice}</p> : null}
        </section>
      ) : (
        <>
          <p role="status" aria-live="polite" className="mb-4">
            {notice}
          </p>
          {state.canCreate ? (
            <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-950">
                Cadastrar setor
              </h2>
              <form
                className="mt-4 flex flex-col gap-3 sm:flex-row"
                aria-label="Criar setor"
                onSubmit={save}
              >
                <label className="flex-1 text-sm font-medium text-slate-800">
                  Nome do setor
                  <input
                    className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                    name="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    disabled={saving}
                  />
                </label>
                <button
                  className="mt-6 min-h-11 rounded-lg bg-emerald-800 px-4 py-2 font-medium text-white disabled:opacity-60"
                  type="submit"
                  disabled={saving || !name.trim()}
                >
                  {saving ? "Salvando…" : "Cadastrar setor"}
                </button>
              </form>
            </section>
          ) : null}
          {!state.canRead ? (
            <p
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
            >
              Lista de setores oculta por falta de permissão de leitura.
            </p>
          ) : state.items.length === 0 ? (
            <p
              role="status"
              className="rounded-xl border border-slate-200 p-5 text-slate-700"
            >
              Nenhum setor disponível.
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {state.items.map((department) => (
                <li
                  key={department.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h2 className="text-lg font-semibold text-slate-950">
                    {department.name}
                  </h2>
                  <p className="mt-2 text-sm text-slate-700">
                    Situação: {department.status}
                  </p>
                  {state.canUpdateMetadata || state.canUpdateStatus ? (
                    <button
                      className="mt-3 min-h-10 rounded-lg border border-emerald-800 px-3 py-1 font-medium text-emerald-900"
                      type="button"
                      aria-label={`Editar setor ${department.name}`}
                      disabled={saving}
                      onClick={() => {
                        setEditing(department);
                        setEditName(department.name);
                        setEditStatus(department.status);
                        setNotice("");
                      }}
                    >
                      Editar
                    </button>
                  ) : null}
                  {(state.canUpdateMetadata || state.canUpdateStatus) &&
                  editing?.id === department.id ? (
                    <div className="mt-4 grid gap-4">
                      {state.canUpdateMetadata ? (
                        <form
                          className="grid gap-3"
                          aria-label="Editar nome do setor"
                          onSubmit={updateMetadata}
                        >
                          <label className="text-sm font-medium text-slate-800">
                            Nome do setor
                            <input
                              className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                              name="editName"
                              required
                              value={editName}
                              onChange={(event) =>
                                setEditName(event.target.value)
                              }
                              disabled={saving}
                            />
                          </label>
                          <button
                            className="min-h-10 rounded-lg bg-emerald-800 px-3 font-medium text-white disabled:opacity-60"
                            type="submit"
                            disabled={
                              saving ||
                              !editName.trim() ||
                              editName.trim() === department.name
                            }
                          >
                            {saving ? "Salvando…" : "Salvar nome"}
                          </button>
                        </form>
                      ) : null}
                      {state.canUpdateStatus ? (
                        <form
                          className="grid gap-3"
                          aria-label="Alterar situação do setor"
                          onSubmit={updateStatus}
                        >
                          <label className="text-sm font-medium text-slate-800">
                            Situação
                            <select
                              className="mt-2 min-h-11 w-full rounded-lg border border-slate-300 px-3"
                              name="status"
                              value={editStatus}
                              onChange={(event) =>
                                setEditStatus(
                                  event.target.value as Department["status"],
                                )
                              }
                              disabled={saving}
                            >
                              <option value="active">Ativo</option>
                              <option value="inactive">Inativo</option>
                            </select>
                          </label>
                          <p className="text-sm text-slate-600">
                            Inativar o setor encerra os vínculos vigentes.
                            Reativá-lo não reabre esses vínculos; uma nova
                            atribuição explícita será necessária.
                          </p>
                          <button
                            className="min-h-10 rounded-lg bg-emerald-800 px-3 font-medium text-white disabled:opacity-60"
                            type="submit"
                            disabled={
                              saving || editStatus === department.status
                            }
                          >
                            {saving
                              ? "Salvando…"
                              : editStatus === "active"
                                ? "Reativar setor"
                                : "Inativar setor"}
                          </button>
                        </form>
                      ) : null}
                      <button
                        className="min-h-10 rounded-lg border px-3"
                        type="button"
                        disabled={saving}
                        onClick={() => setEditing(null)}
                      >
                        Cancelar edição
                      </button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
