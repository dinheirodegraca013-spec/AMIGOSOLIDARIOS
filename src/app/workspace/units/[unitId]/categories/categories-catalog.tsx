"use client";

import { useEffect, useRef, useState } from "react";

type Status = "active" | "inactive";
type Category = { id: string; name: string; status: Status; version: number };
type Payload = { items: Category[]; canRead: boolean; canManage: boolean };
type State =
  | { kind: "loading" }
  | { kind: "error"; unitId: string }
  | ({ kind: "ready"; unitId: string } & Payload);

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isCategory(value: unknown): value is Category {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    uuidPattern.test(item.id) &&
    typeof item.name === "string" &&
    (item.status === "active" || item.status === "inactive") &&
    typeof item.version === "number" &&
    Number.isSafeInteger(item.version) &&
    item.version > 0
  );
}

function parsePayload(value: unknown): Payload | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const data = value as Record<string, unknown>;
  if (
    data.ok !== true ||
    typeof data.canRead !== "boolean" ||
    typeof data.canManage !== "boolean" ||
    (!data.canRead && !data.canManage) ||
    !Array.isArray(data.items) ||
    !data.items.every(isCategory)
  ) {
    return null;
  }
  const items = data.items as Category[];
  if (!data.canManage && items.some((item) => item.status !== "active"))
    return null;
  return { items, canRead: data.canRead, canManage: data.canManage };
}

async function readCategories(
  unitId: string,
  signal?: AbortSignal,
): Promise<Payload | null> {
  if (!uuidPattern.test(unitId)) return null;
  const response = await fetch(
    `/api/units/${encodeURIComponent(unitId)}/categories`,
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

export function CategoriesCatalog({ unitId }: { unitId: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [name, setName] = useState("");
  const [status, setStatus] = useState<Status | "">("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [editStatus, setEditStatus] = useState<Status>("active");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const savingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    setState({ kind: "loading" });
    setEditing(null);
    setEditName("");
    setEditStatus("active");
    setNotice("");
    void readCategories(unitId, controller.signal)
      .then((payload) => {
        if (!controller.signal.aborted)
          setState(
            payload
              ? { kind: "ready", unitId, ...payload }
              : { kind: "error", unitId },
          );
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ kind: "error", unitId });
      });
    return () => controller.abort();
  }, [unitId]);

  async function refresh() {
    try {
      const payload = await readCategories(unitId);
      if (!payload) {
        setState({ kind: "error", unitId });
        return false;
      }
      setState({ kind: "ready", unitId, ...payload });
      return true;
    } catch {
      setState({ kind: "error", unitId });
      return false;
    }
  }

  async function submitCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      state.kind !== "ready" ||
      !state.canManage ||
      savingRef.current ||
      !name.trim() ||
      !status
    )
      return;

    savingRef.current = true;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/categories`,
        {
          method: "POST",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: name.trim(), status }),
        },
      );
      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error", unitId });
        setNotice("Acesso não autorizado. Nenhuma categoria foi exibida.");
        return;
      }
      if (response.status === 409) {
        setNotice("O catálogo mudou. Atualizando a lista; revise novamente.");
        if (!(await refresh()))
          setNotice(
            "O catálogo mudou, mas não foi possível atualizar a lista.",
          );
        return;
      }

      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        /* A resposta inválida nunca confirma uma gravação. */
      }
      const id =
        typeof result === "object" && result !== null && !Array.isArray(result)
          ? (result as Record<string, unknown>).id
          : null;
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        typeof id !== "string" ||
        !uuidPattern.test(id)
      ) {
        setNotice("Não foi possível cadastrar a categoria. Tente novamente.");
        return;
      }
      if (!(await refresh())) {
        setNotice(
          "Categoria cadastrada, mas não foi possível atualizar a lista.",
        );
        return;
      }
      setName("");
      setStatus("");
      setNotice("Categoria cadastrada.");
    } catch {
      setNotice("Não foi possível cadastrar a categoria. Tente novamente.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function submitEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      state.kind !== "ready" ||
      !state.canManage ||
      !editing ||
      savingRef.current ||
      !editName.trim() ||
      (editing.status === "inactive" && editStatus === "active")
    )
      return;

    savingRef.current = true;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/categories/${encodeURIComponent(editing.id)}`,
        {
          method: "PATCH",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: editName.trim(),
            status: editing.status === "inactive" ? "inactive" : editStatus,
            version: editing.version,
          }),
        },
      );
      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error", unitId });
        setEditing(null);
        setNotice("Acesso não autorizado. Nenhuma categoria foi exibida.");
        return;
      }
      if (response.status === 409) {
        setEditing(null);
        setNotice("O catálogo mudou. Atualizando a lista; revise novamente.");
        if (!(await refresh()))
          setNotice(
            "O catálogo mudou, mas não foi possível atualizar a lista.",
          );
        return;
      }
      if (response.status === 422) {
        setNotice("A reativação ainda depende de decisão institucional.");
        return;
      }

      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        /* A resposta inválida nunca confirma uma gravação. */
      }
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        (result as Record<string, unknown>).id !== editing.id
      ) {
        setNotice("Não foi possível atualizar a categoria. Tente novamente.");
        return;
      }
      if (!(await refresh())) {
        setEditing(null);
        setNotice(
          "Categoria atualizada, mas não foi possível atualizar a lista.",
        );
        return;
      }
      setEditing(null);
      setNotice("Categoria atualizada.");
    } catch {
      setNotice("Não foi possível atualizar a categoria. Tente novamente.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  if (state.kind === "loading" || state.unitId !== unitId)
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        Carregando categorias…
      </main>
    );
  if (state.kind === "error")
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Categorias da unidade</h1>
        <p role="alert" className="mt-4">
          Não foi possível carregar as categorias ou o acesso não está liberado.
        </p>
      </main>
    );

  const active = state.items.filter((item) => item.status === "active");
  const inactive = state.canManage
    ? state.items.filter((item) => item.status === "inactive")
    : [];
  const canManage = state.canManage;

  function renderList(items: Category[], title: string) {
    return (
      <section aria-label={title} className="mt-7">
        <h2 className="text-lg font-semibold">{title}</h2>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-slate-700">
            Nenhuma categoria nesta lista.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-slate-950">{item.name}</h3>
                    <p className="text-sm text-slate-700">
                      Situação: {item.status === "active" ? "Ativa" : "Inativa"}
                    </p>
                  </div>
                  {canManage ? (
                    <button
                      className="min-h-10 rounded-lg border border-emerald-800 px-3 font-medium text-emerald-900"
                      type="button"
                      aria-label={`Editar categoria ${item.name}`}
                      disabled={saving}
                      onClick={() => {
                        setEditing(item);
                        setEditName(item.name);
                        setEditStatus(item.status);
                        setNotice("");
                      }}
                    >
                      Editar
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold">Categorias da unidade</h1>
      <p className="mt-2 text-sm text-slate-700">
        Esta tela é rascunho local. Taxonomia, uso e acesso institucional
        aguardam homologação.
      </p>
      {notice ? (
        <p role="status" className="mt-4">
          {notice}
        </p>
      ) : null}
      {state.canManage ? (
        <form
          aria-label="Criar categoria"
          className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_12rem_auto] sm:items-end"
          onSubmit={submitCreate}
        >
          <label className="grid gap-1 text-sm font-medium">
            Nome
            <input
              className="min-h-10 rounded-lg border border-slate-300 px-3"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={200}
              required
              autoComplete="off"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Situação inicial
            <select
              className="min-h-10 rounded-lg border border-slate-300 px-3"
              name="status"
              value={status}
              onChange={(event) => setStatus(event.target.value as Status | "")}
              required
            >
              <option value="">Selecione</option>
              <option value="active">Ativa</option>
              <option value="inactive">Inativa</option>
            </select>
          </label>
          <button
            className="min-h-10 rounded-lg bg-emerald-800 px-4 font-medium text-white disabled:opacity-60"
            type="submit"
            disabled={saving || !name.trim() || !status}
          >
            {saving ? "Salvando…" : "Cadastrar"}
          </button>
        </form>
      ) : null}

      {renderList(active, "Categorias ativas")}
      {state.canManage ? renderList(inactive, "Categorias inativas") : null}

      {editing ? (
        <form
          aria-label="Editar categoria"
          className="mt-7 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_12rem_auto_auto] sm:items-end"
          onSubmit={submitEdit}
        >
          <label className="grid gap-1 text-sm font-medium">
            Nome
            <input
              className="min-h-10 rounded-lg border border-slate-300 px-3"
              name="editName"
              value={editName}
              onChange={(event) => setEditName(event.target.value)}
              maxLength={200}
              required
              autoComplete="off"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Situação
            <select
              className="min-h-10 rounded-lg border border-slate-300 px-3"
              name="editStatus"
              value={editStatus}
              disabled={saving || editing.status === "inactive"}
              onChange={(event) => setEditStatus(event.target.value as Status)}
            >
              <option value="active">Ativa</option>
              <option value="inactive">Inativa</option>
            </select>
          </label>
          {editing.status === "inactive" ? (
            <p className="text-sm text-slate-700">
              Reativação aguarda decisão institucional.
            </p>
          ) : null}
          <button
            className="min-h-10 rounded-lg bg-emerald-800 px-4 font-medium text-white disabled:opacity-60"
            type="submit"
            disabled={saving || !editName.trim()}
          >
            {saving ? "Salvando…" : "Salvar"}
          </button>
          <button
            className="min-h-10 rounded-lg border border-slate-300 px-4 font-medium"
            type="button"
            disabled={saving}
            onClick={() => setEditing(null)}
          >
            Cancelar
          </button>
        </form>
      ) : null}
    </main>
  );
}
