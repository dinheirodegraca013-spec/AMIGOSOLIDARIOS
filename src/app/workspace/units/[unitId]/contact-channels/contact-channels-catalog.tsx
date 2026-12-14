"use client";

import { useEffect, useRef, useState } from "react";

type Status = "active" | "inactive";
type Channel = { id: string; name: string; status: Status; version: number };
type Payload = { channels: Channel[]; canRead: boolean; canManage: boolean };
type State =
  | { kind: "loading" }
  | { kind: "error" }
  | ({ kind: "ready" } & Payload);
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isChannel(value: unknown): value is Channel {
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
    !data.items.every(isChannel)
  )
    return null;
  const channels = data.items as Channel[];
  if (
    !data.canManage &&
    channels.some((channel) => channel.status !== "active")
  )
    return null;
  return { channels, canRead: data.canRead, canManage: data.canManage };
}

async function readChannels(
  unitId: string,
  signal?: AbortSignal,
): Promise<Payload | null> {
  if (!uuidPattern.test(unitId)) return null;
  const response = await fetch(
    `/api/units/${encodeURIComponent(unitId)}/contact-channels`,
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

export function ContactChannelsCatalog({ unitId }: { unitId: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [name, setName] = useState("");
  const [status, setStatus] = useState<Status | "">("");
  const [editing, setEditing] = useState<Channel | null>(null);
  const [editName, setEditName] = useState("");
  const [editStatus, setEditStatus] = useState<Status>("active");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const savingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    void readChannels(unitId, controller.signal)
      .then((payload) => {
        if (!controller.signal.aborted)
          setState(payload ? { kind: "ready", ...payload } : { kind: "error" });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ kind: "error" });
      });
    return () => controller.abort();
  }, [unitId]);

  async function refresh() {
    try {
      const payload = await readChannels(unitId);
      if (!payload) {
        setState({ kind: "error" });
        return false;
      }
      setState({ kind: "ready", ...payload });
      return true;
    } catch {
      setState({ kind: "error" });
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
        `/api/units/${encodeURIComponent(unitId)}/contact-channels`,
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
        setState({ kind: "error" });
        setNotice("Acesso não autorizado. Nenhum catálogo foi exibido.");
        return;
      }
      if (response.status === 409) {
        setNotice(
          "O catálogo mudou. Atualizando a lista; revise antes de tentar novamente.",
        );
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
        /* Resposta inválida não confirma gravação. */
      }
      const channelId =
        typeof result === "object" && result !== null && !Array.isArray(result)
          ? (result as Record<string, unknown>).id
          : null;
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        typeof channelId !== "string" ||
        !uuidPattern.test(channelId)
      ) {
        setNotice("Não foi possível cadastrar o canal. Tente novamente.");
        return;
      }
      if (!(await refresh())) {
        setNotice("Canal cadastrado, mas não foi possível atualizar a lista.");
        return;
      }
      setName("");
      setStatus("");
      setNotice("Canal cadastrado.");
    } catch {
      setNotice("Não foi possível cadastrar o canal. Tente novamente.");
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
        `/api/units/${encodeURIComponent(unitId)}/contact-channels/${encodeURIComponent(editing.id)}`,
        {
          method: "PATCH",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: editName.trim(),
            status: editStatus,
            version: editing.version,
          }),
        },
      );
      if (response.status === 401 || response.status === 403) {
        setState({ kind: "error" });
        setEditing(null);
        setNotice("Acesso não autorizado. Nenhum catálogo foi exibido.");
        return;
      }
      if (response.status === 409) {
        setEditing(null);
        setNotice(
          "O catálogo mudou. Atualizando a lista; revise antes de tentar novamente.",
        );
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
        /* Resposta inválida não confirma gravação. */
      }
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        (result as Record<string, unknown>).id !== editing.id
      ) {
        setNotice("Não foi possível atualizar o canal. Tente novamente.");
        return;
      }
      if (!(await refresh())) {
        setEditing(null);
        setNotice("Canal atualizado, mas não foi possível atualizar a lista.");
        return;
      }
      setEditing(null);
      setNotice("Canal atualizado.");
    } catch {
      setNotice("Não foi possível atualizar o canal. Tente novamente.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  if (state.kind === "loading")
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">Carregando canais…</main>
    );
  if (state.kind === "error")
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Canais da unidade</h1>
        <p role="alert" className="mt-4">
          Não foi possível carregar os canais ou o acesso não está liberado.
        </p>
      </main>
    );
  const active = state.channels.filter(
    (channel) => channel.status === "active",
  );
  const inactive = state.canManage
    ? state.channels.filter((channel) => channel.status === "inactive")
    : [];
  const canManage = state.canManage;
  function renderList(channels: Channel[], title: string) {
    return (
      <section aria-label={title} className="mt-7">
        <h2 className="text-lg font-semibold">{title}</h2>
        {channels.length === 0 ? (
          <p className="mt-3 text-sm text-slate-700">
            Nenhum canal disponível nesta lista.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {channels.map((channel) => (
              <li
                key={channel.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-slate-950">
                      {channel.name}
                    </h3>
                    <p className="text-sm text-slate-700">
                      Situação:{" "}
                      {channel.status === "active" ? "Ativo" : "Inativo"}
                    </p>
                  </div>
                  {canManage ? (
                    <button
                      className="min-h-10 rounded-lg border border-emerald-800 px-3 font-medium text-emerald-900"
                      type="button"
                      aria-label={`Editar canal ${channel.name}`}
                      disabled={saving}
                      onClick={() => {
                        setEditing(channel);
                        setEditName(channel.name);
                        setEditStatus(channel.status);
                        setNotice("");
                      }}
                    >
                      Editar
                    </button>
                  ) : null}
                </div>
                {canManage && editing?.id === channel.id ? (
                  <form
                    className="mt-4 grid gap-3"
                    aria-label="Editar canal"
                    onSubmit={submitEdit}
                  >
                    <label className="grid gap-2 text-sm font-medium">
                      Nome do canal
                      <input
                        className="min-h-11 rounded-lg border border-slate-300 px-3"
                        name="editName"
                        required
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        disabled={saving}
                      />
                    </label>
                    <label className="grid gap-2 text-sm font-medium">
                      Situação
                      <select
                        className="min-h-11 rounded-lg border border-slate-300 px-3"
                        name="editStatus"
                        value={editStatus}
                        onChange={(event) =>
                          setEditStatus(event.target.value as Status)
                        }
                        disabled={saving || channel.status === "inactive"}
                      >
                        <option value="active">Ativo</option>
                        <option value="inactive">Inativo</option>
                      </select>
                    </label>
                    {channel.status === "inactive" ? (
                      <p className="text-sm text-slate-700">
                        A reativação está bloqueada enquanto a regra
                        institucional não for definida.
                      </p>
                    ) : null}
                    <div className="flex gap-2">
                      <button
                        className="min-h-10 rounded-lg bg-emerald-800 px-3 font-medium text-white disabled:opacity-60"
                        type="submit"
                        disabled={
                          saving ||
                          !editName.trim() ||
                          (channel.status === "inactive" &&
                            editStatus === "active")
                        }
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
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  }
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-semibold text-slate-950">
          Canais disponíveis da unidade
        </h1>
        <p className="mt-2 text-sm text-slate-700">
          Este catálogo configura somente quais canais estão disponíveis nesta
          unidade. Não registra preferências nem consentimento de pessoas e não
          envia mensagens.
        </p>
        <p className="mt-2 text-sm text-amber-800">
          Rótulos em rascunho local; ainda não homologados nem disponíveis
          institucionalmente.
        </p>
      </header>
      {state.canManage ? (
        <section className="mb-8 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Cadastrar canal</h2>
          <form
            className="mt-4 grid gap-4"
            aria-label="Cadastrar canal"
            onSubmit={submitCreate}
          >
            <label className="grid gap-2 text-sm font-medium">
              Nome do canal
              <input
                className="min-h-11 rounded-lg border border-slate-300 px-3"
                name="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={saving}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Situação
              <select
                className="min-h-11 rounded-lg border border-slate-300 px-3"
                name="status"
                required
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as Status | "")
                }
                disabled={saving}
              >
                <option value="">Selecione</option>
                <option value="active">Ativo</option>
                <option value="inactive">Inativo</option>
              </select>
            </label>
            <button
              className="min-h-11 rounded-lg bg-emerald-800 px-4 font-medium text-white disabled:opacity-60"
              type="submit"
              disabled={saving || !name.trim() || !status}
            >
              {saving ? "Salvando…" : "Cadastrar canal"}
            </button>
          </form>
        </section>
      ) : null}
      {renderList(
        active,
        state.canManage ? "Canais ativos" : "Canais disponíveis",
      )}
      {state.canManage ? renderList(inactive, "Canais inativos") : null}
      <p role="status" aria-live="polite" className="mt-4">
        {notice}
      </p>
    </main>
  );
}
