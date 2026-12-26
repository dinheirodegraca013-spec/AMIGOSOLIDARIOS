"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../../../../../components/ui/button";

type ServiceStatus = "active" | "inactive";
type Service = {
  id: string;
  name: string;
  status: ServiceStatus;
  version: number;
};
type Payload = {
  services: Service[];
  canRead: boolean;
  canManage: boolean;
};
type Department = { id: string; name: string };
type Association = {
  id: string;
  department_id: string;
  assigned_at: string;
  version: number;
};
type DepartmentPayload = {
  canManageDepartments: boolean;
  departments: Department[];
  associations: Association[];
};
type State =
  | { kind: "loading" }
  | { kind: "error" }
  | ({ kind: "ready" } & Payload);

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isService(value: unknown): value is Service {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const service = value as Record<string, unknown>;
  return (
    typeof service.id === "string" &&
    uuidPattern.test(service.id) &&
    typeof service.name === "string" &&
    (service.status === "active" || service.status === "inactive") &&
    typeof service.version === "number" &&
    Number.isSafeInteger(service.version) &&
    service.version > 0
  );
}

function parsePayload(value: unknown): Payload | null {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return null;
  const payload = value as Record<string, unknown>;
  if (
    payload.ok !== true ||
    typeof payload.canRead !== "boolean" ||
    typeof payload.canManage !== "boolean" ||
    !Array.isArray(payload.services) ||
    !payload.services.every(isService) ||
    (!payload.canRead && !payload.canManage)
  ) {
    return null;
  }

  const services = payload.services as Service[];
  return {
    services: services.filter(
      (service) => payload.canManage === true || service.status === "active",
    ),
    canRead: payload.canRead,
    canManage: payload.canManage,
  };
}

async function readServices(
  unitId: string,
  signal?: AbortSignal,
): Promise<Payload | null> {
  if (!uuidPattern.test(unitId)) return null;
  const response = await fetch(
    `/api/units/${encodeURIComponent(unitId)}/services`,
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

export function ServicesCatalog({ unitId }: { unitId: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [name, setName] = useState("");
  const [status, setStatus] = useState<ServiceStatus | "">("");
  const [editing, setEditing] = useState<Service | null>(null);
  const [editName, setEditName] = useState("");
  const [editStatus, setEditStatus] = useState<ServiceStatus>("active");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [departmentPanel, setDepartmentPanel] = useState<{
    serviceId: string;
    payload: DepartmentPayload | null;
    loading: boolean;
    error: boolean;
  } | null>(null);
  const [departmentChoice, setDepartmentChoice] = useState("");
  const savingRef = useRef(false);
  const departmentRequestRef = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const payload = await readServices(unitId, controller.signal);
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
    const payload = await readServices(unitId);
    if (!payload) {
      setState({ kind: "error" });
      return false;
    }
    setState({ kind: "ready", ...payload });
    return true;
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
        `/api/units/${encodeURIComponent(unitId)}/services`,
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
        /* An invalid response cannot confirm a successful write. */
      }
      const serviceId =
        typeof result === "object" && result !== null && !Array.isArray(result)
          ? (result as Record<string, unknown>).serviceId
          : null;
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        typeof serviceId !== "string" ||
        !uuidPattern.test(serviceId)
      ) {
        setNotice("Não foi possível cadastrar o serviço. Tente novamente.");
        return;
      }
      if (!(await refresh())) {
        setNotice(
          "Serviço cadastrado, mas não foi possível atualizar a lista.",
        );
        return;
      }
      setName("");
      setStatus("");
      setNotice("Serviço cadastrado.");
    } catch {
      setNotice("Não foi possível cadastrar o serviço. Tente novamente.");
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
      !editName.trim()
    )
      return;

    savingRef.current = true;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/services/${encodeURIComponent(editing.id)}`,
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
        /* An invalid response cannot confirm a successful write. */
      }
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        (result as Record<string, unknown>).serviceId !== editing.id
      ) {
        setNotice("Não foi possível atualizar o serviço. Tente novamente.");
        return;
      }
      if (!(await refresh())) {
        setEditing(null);
        setNotice(
          "Serviço atualizado, mas não foi possível atualizar a lista.",
        );
        return;
      }
      setEditing(null);
      setNotice("Serviço atualizado.");
    } catch {
      setNotice("Não foi possível atualizar o serviço. Tente novamente.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function loadDepartments(serviceId: string) {
    const requestId = ++departmentRequestRef.current;
    setDepartmentPanel({
      serviceId,
      payload: null,
      loading: true,
      error: false,
    });
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/services/${encodeURIComponent(serviceId)}/departments`,
        {
          method: "GET",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
        },
      );
      if (!response.ok) throw new Error("denied");
      const value: unknown = await response.json();
      if (typeof value !== "object" || value === null || Array.isArray(value))
        throw new Error("invalid");
      const data = value as Record<string, unknown>;
      if (
        data.ok !== true ||
        typeof data.canManageDepartments !== "boolean" ||
        !Array.isArray(data.departments) ||
        !Array.isArray(data.associations) ||
        !data.departments.every(
          (item) =>
            typeof item?.id === "string" &&
            uuidPattern.test(item.id) &&
            typeof item?.name === "string",
        ) ||
        !data.associations.every(
          (item) =>
            typeof item?.id === "string" &&
            uuidPattern.test(item.id) &&
            typeof item?.department_id === "string" &&
            uuidPattern.test(item.department_id) &&
            typeof item?.assigned_at === "string" &&
            typeof item?.version === "number" &&
            Number.isSafeInteger(item.version),
        )
      )
        throw new Error("invalid");
      if (requestId !== departmentRequestRef.current) return;
      setDepartmentPanel({
        serviceId,
        payload: {
          canManageDepartments: data.canManageDepartments,
          departments: data.departments as Department[],
          associations: data.associations as Association[],
        },
        loading: false,
        error: false,
      });
    } catch {
      if (requestId !== departmentRequestRef.current) return;
      setDepartmentPanel({
        serviceId,
        payload: null,
        loading: false,
        error: true,
      });
    }
  }

  function denyDepartmentAccess(serviceId: string) {
    setDepartmentChoice("");
    setDepartmentPanel({
      serviceId,
      payload: null,
      loading: false,
      error: true,
    });
    setNotice("Acesso não autorizado. Nenhuma associação foi alterada.");
  }

  async function submitDepartment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !departmentPanel?.payload?.canManageDepartments ||
      !departmentChoice ||
      savingRef.current
    )
      return;
    savingRef.current = true;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/services/${encodeURIComponent(departmentPanel.serviceId)}/departments`,
        {
          method: "POST",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ departmentId: departmentChoice }),
        },
      );
      if (response.status === 401 || response.status === 403) {
        denyDepartmentAccess(departmentPanel.serviceId);
        return;
      }
      if (!response.ok) throw new Error("failed");
      let result: unknown;
      try {
        result = await response.json();
      } catch {
        throw new Error("invalid response");
      }
      if (
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        typeof (result as Record<string, unknown>).associationId !== "string" ||
        !uuidPattern.test(
          (result as Record<string, unknown>).associationId as string,
        )
      ) {
        throw new Error("invalid response");
      }
      setDepartmentChoice("");
      setNotice("Associação registrada.");
      await loadDepartments(departmentPanel.serviceId);
    } catch {
      setNotice("Não foi possível registrar a associação.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function endDepartment(association: Association) {
    if (!departmentPanel?.payload?.canManageDepartments || savingRef.current)
      return;
    savingRef.current = true;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/services/${encodeURIComponent(departmentPanel.serviceId)}/departments/${encodeURIComponent(association.id)}`,
        {
          method: "PATCH",
          mode: "same-origin",
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "end", version: association.version }),
        },
      );
      if (response.status === 401 || response.status === 403) {
        denyDepartmentAccess(departmentPanel.serviceId);
        return;
      }
      if (response.status === 409) {
        setNotice(
          "A associação mudou. Atualize a lista antes de tentar novamente.",
        );
        await loadDepartments(departmentPanel.serviceId);
        return;
      }
      if (!response.ok) throw new Error("failed");
      let result: unknown;
      try {
        result = await response.json();
      } catch {
        throw new Error("invalid response");
      }
      if (
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true ||
        (result as Record<string, unknown>).associationId !== association.id ||
        (result as Record<string, unknown>).version !== association.version + 1
      ) {
        throw new Error("invalid response");
      }
      setNotice("Associação encerrada.");
      await loadDepartments(departmentPanel.serviceId);
    } catch {
      setNotice("Não foi possível encerrar a associação.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  if (state.kind === "loading")
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">Carregando serviços…</main>
    );
  if (state.kind === "error")
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Serviços da unidade</h1>
        <p role="alert" className="mt-4">
          Não foi possível carregar os serviços ou o acesso não está liberado.
        </p>
      </main>
    );

  const visibleServices = state.services.filter(
    (service) => state.canManage || service.status === "active",
  );

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-semibold text-slate-950">
          Serviços da unidade
        </h1>
        <p className="mt-2 text-sm text-slate-700">
          Catálogo operacional específico desta unidade.
        </p>
      </header>

      {state.canManage ? (
        <section className="mb-8 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Cadastrar serviço</h2>
          <form
            className="mt-4 grid gap-4"
            aria-label="Cadastrar serviço"
            onSubmit={submitCreate}
          >
            <label className="grid gap-2 text-sm font-medium">
              Nome do serviço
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
                  setStatus(event.target.value as ServiceStatus | "")
                }
                disabled={saving}
              >
                <option value="">Selecione</option>
                <option value="active">Ativo</option>
                <option value="inactive">Inativo</option>
              </select>
            </label>
            <Button
              size="compact"
              className="font-medium"
              type="submit"
              disabled={saving || !name.trim() || !status}
            >
              {saving ? "Salvando…" : "Cadastrar serviço"}
            </Button>
          </form>
        </section>
      ) : null}

      <section aria-label="Lista de serviços">
        <h2 className="text-lg font-semibold">
          {state.canManage ? "Catálogo de serviços" : "Serviços ativos"}
        </h2>
        {visibleServices.length === 0 ? (
          <p className="mt-3 text-sm text-slate-700">
            Nenhum serviço ativo disponível para esta unidade.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {visibleServices.map((service) => (
              <li
                key={service.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-slate-950">
                      {service.name}
                    </h3>
                    <p className="text-sm text-slate-700">
                      Situação:{" "}
                      {service.status === "active" ? "Ativo" : "Inativo"}
                    </p>
                  </div>
                  {state.canManage ? (
                    <button
                      className="min-h-10 rounded-lg border border-emerald-800 px-3 font-medium text-emerald-900"
                      type="button"
                      aria-label={`Editar serviço ${service.name}`}
                      disabled={saving}
                      onClick={() => {
                        setEditing(service);
                        setEditName(service.name);
                        setEditStatus(service.status);
                        setNotice("");
                      }}
                    >
                      Editar
                    </button>
                  ) : null}
                </div>
                <button
                  className="mt-3 min-h-10 rounded-lg border border-slate-300 px-3 text-sm"
                  type="button"
                  onClick={() => {
                    if (departmentPanel?.serviceId === service.id) {
                      departmentRequestRef.current += 1;
                      setDepartmentPanel(null);
                    } else {
                      void loadDepartments(service.id);
                    }
                  }}
                >
                  {departmentPanel?.serviceId === service.id
                    ? "Fechar setores"
                    : "Setores associados"}
                </button>
                {departmentPanel?.serviceId === service.id ? (
                  <section
                    className="mt-3 border-t border-slate-200 pt-3"
                    aria-label="Setores do serviço"
                  >
                    {departmentPanel.loading ? (
                      <p>Carregando setores…</p>
                    ) : null}
                    {departmentPanel.error ? (
                      <p role="alert">
                        Não foi possível carregar os setores ou o acesso não
                        está liberado.
                      </p>
                    ) : null}
                    {departmentPanel.payload ? (
                      <>
                        <h4 className="font-medium">
                          Setores ativos da unidade
                        </h4>
                        {departmentPanel.payload.departments.length ? (
                          <ul className="mt-2 list-disc pl-5 text-sm">
                            {departmentPanel.payload.departments.map(
                              (department) => (
                                <li key={department.id}>{department.name}</li>
                              ),
                            )}
                          </ul>
                        ) : (
                          <p className="mt-2 text-sm">
                            Nenhum setor ativo disponível.
                          </p>
                        )}
                        <h4 className="mt-3 font-medium">
                          Associações vigentes
                        </h4>
                        {departmentPanel.payload.associations.length ? (
                          <ul className="mt-2 grid gap-2">
                            {departmentPanel.payload.associations.map(
                              (association) => {
                                const department =
                                  departmentPanel.payload?.departments.find(
                                    (item) =>
                                      item.id === association.department_id,
                                  );
                                return (
                                  <li
                                    key={association.id}
                                    className="flex items-center justify-between gap-3 text-sm"
                                  >
                                    <span>
                                      {department?.name ?? "Setor indisponível"}
                                    </span>
                                    {departmentPanel.payload
                                      ?.canManageDepartments ? (
                                      <button
                                        type="button"
                                        className="rounded border px-2 py-1"
                                        disabled={saving}
                                        onClick={() =>
                                          void endDepartment(association)
                                        }
                                      >
                                        Encerrar
                                      </button>
                                    ) : null}
                                  </li>
                                );
                              },
                            )}
                          </ul>
                        ) : (
                          <p className="mt-2 text-sm">
                            Nenhuma associação ativa.
                          </p>
                        )}
                        {departmentPanel.payload.canManageDepartments ? (
                          <form
                            className="mt-4 flex flex-wrap items-end gap-3"
                            aria-label="Associar setor"
                            onSubmit={submitDepartment}
                          >
                            <label className="grid gap-1 text-sm">
                              Associar setor
                              <select
                                className="min-h-10 rounded border px-2"
                                value={departmentChoice}
                                onChange={(event) =>
                                  setDepartmentChoice(event.target.value)
                                }
                                disabled={saving}
                                required
                              >
                                <option value="">Selecione</option>
                                {departmentPanel.payload.departments
                                  .filter(
                                    (department) =>
                                      !departmentPanel.payload?.associations.some(
                                        (association) =>
                                          association.department_id ===
                                          department.id,
                                      ),
                                  )
                                  .map((department) => (
                                    <option
                                      key={department.id}
                                      value={department.id}
                                    >
                                      {department.name}
                                    </option>
                                  ))}
                              </select>
                            </label>
                            <button
                              className="min-h-10 rounded-lg bg-emerald-800 px-3 text-white disabled:opacity-60"
                              type="submit"
                              disabled={saving || !departmentChoice}
                            >
                              Associar
                            </button>
                          </form>
                        ) : null}
                      </>
                    ) : null}
                  </section>
                ) : null}
                {state.canManage && editing?.id === service.id ? (
                  <form
                    className="mt-4 grid gap-3"
                    aria-label="Editar serviço"
                    onSubmit={submitEdit}
                  >
                    <label className="grid gap-2 text-sm font-medium">
                      Nome do serviço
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
                          setEditStatus(event.target.value as ServiceStatus)
                        }
                        disabled={saving || editing.status === "inactive"}
                      >
                        {editing.status === "active" ? (
                          <option value="active">Ativo</option>
                        ) : null}
                        <option value="inactive">Inativo</option>
                      </select>
                    </label>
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
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
      <p role="status" aria-live="polite" className="mt-4">
        {notice}
      </p>
    </main>
  );
}
