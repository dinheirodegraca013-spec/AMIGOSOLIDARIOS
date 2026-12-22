"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../../../components/ui/button";
import { Select, TextInput } from "../../../components/ui/fields";
import {
  type AuthorizedUnit,
  type BeneficiaryIdentity,
  type BeneficiarySearchMode,
  buildBeneficiaryListPath,
  buildReceptionRegistrationPath,
  parseAuthorizedUnits,
  parseBeneficiaryList,
} from "./data-contract";

type LoadState = "loading" | "ready" | "denied" | "unavailable";
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseCreatedBeneficiaryId(value: unknown): string | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const payload = value as { ok?: unknown; id?: unknown };
  return payload.ok === true &&
    typeof payload.id === "string" &&
    uuidPattern.test(payload.id)
    ? payload.id.toLowerCase()
    : null;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export function BeneficiariesClient() {
  const [unitState, setUnitState] = useState<LoadState>("loading");
  const [units, setUnits] = useState<AuthorizedUnit[]>([]);
  const [unitId, setUnitId] = useState("");
  const [people, setPeople] = useState<BeneficiaryIdentity[]>([]);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [canUpdate, setCanUpdate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editProfileVersion, setEditProfileVersion] = useState<number | null>(
    null,
  );
  const [editFullName, setEditFullName] = useState("");
  const [editSocialName, setEditSocialName] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [editConflict, setEditConflict] = useState(false);
  const [listState, setListState] = useState<LoadState>("loading");
  const [fullName, setFullName] = useState("");
  const [socialName, setSocialName] = useState("");
  const [saving, setSaving] = useState(false);
  const [createdBeneficiaryId, setCreatedBeneficiaryId] = useState("");
  const [notice, setNotice] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [searchMode, setSearchMode] = useState<BeneficiarySearchMode>("name");
  const [activeSearchMode, setActiveSearchMode] =
    useState<BeneficiarySearchMode>("name");
  const [searchNotice, setSearchNotice] = useState("");
  const [searchCompleted, setSearchCompleted] = useState(false);
  const searchRequestId = useRef(0);
  const listRequestId = useRef(0);
  const createSavingRef = useRef(false);
  const editSavingRef = useRef(false);

  const loadPeople = useCallback(
    async (
      selectedUnitId: string,
      page = 1,
      append = false,
      query = "",
      mode: BeneficiarySearchMode = "name",
    ): Promise<boolean> => {
      const requestId = ++listRequestId.current;
      setListState("loading");
      if (!append) {
        setPeople([]);
        setNextPage(null);
        setCanUpdate(false);
        setEditingId(null);
      }
      try {
        const response = await fetch(
          buildBeneficiaryListPath(selectedUnitId, page, query, mode),
          { method: "GET", cache: "no-store", credentials: "same-origin" },
        );
        if (response.status === 401 || response.status === 403) {
          if (requestId === listRequestId.current) {
            setPeople([]);
            setNextPage(null);
            setCanUpdate(false);
            setEditingId(null);
            setListState("denied");
          }
          return false;
        }
        if (!response.ok) {
          if (requestId === listRequestId.current) {
            setCanUpdate(false);
            setEditingId(null);
            setListState("unavailable");
          }
          return false;
        }
        const parsed = parseBeneficiaryList(await readJson(response));
        if (!parsed) {
          if (requestId === listRequestId.current) {
            setCanUpdate(false);
            setEditingId(null);
            setListState("unavailable");
          }
          return false;
        }
        if (requestId !== listRequestId.current) return false;
        setPeople((current) =>
          append
            ? [
                ...current,
                ...parsed.beneficiaries.filter(
                  (item) =>
                    !current.some((existing) => existing.id === item.id),
                ),
              ]
            : parsed.beneficiaries,
        );
        setNextPage(parsed.nextPage);
        setCanUpdate(parsed.canUpdate);
        setListState("ready");
        return true;
      } catch {
        if (requestId === listRequestId.current) {
          setCanUpdate(false);
          setEditingId(null);
          setListState("unavailable");
        }
        return false;
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;
    async function loadUnits() {
      try {
        const response = await fetch("/api/units", {
          method: "GET",
          cache: "no-store",
          credentials: "same-origin",
        });
        if (!active) return;
        if (response.status === 401 || response.status === 403) {
          setUnitState("denied");
          setListState("denied");
          return;
        }
        if (!response.ok) {
          setUnitState("unavailable");
          setListState("unavailable");
          return;
        }
        const parsed = parseAuthorizedUnits(await readJson(response));
        if (!active) return;
        if (!parsed) {
          setUnitState("unavailable");
          setListState("unavailable");
          return;
        }
        setUnits(parsed);
        setUnitState("ready");
        const first = parsed[0]?.id ?? "";
        setUnitId(first);
        if (first) void loadPeople(first);
        else setListState("ready");
      } catch {
        if (active) {
          setUnitState("unavailable");
          setListState("unavailable");
        }
      }
    }
    void loadUnits();
    return () => {
      active = false;
    };
  }, [loadPeople]);

  async function changeUnit(nextUnitId: string) {
    if (!units.some((unit) => unit.id === nextUnitId)) return;
    searchRequestId.current += 1;
    setUnitId(nextUnitId);
    setSearchInput("");
    setActiveSearch("");
    setSearchCompleted(false);
    setSearchMode("name");
    setActiveSearchMode("name");
    setSearchNotice("");
    setNotice("");
    setCreatedBeneficiaryId("");
    setEditingId(null);
    setCanUpdate(false);
    await loadPeople(nextUnitId, 1, false, "");
  }

  function beginEdit(person: BeneficiaryIdentity) {
    if (!canUpdate || listState !== "ready") return;
    setEditingId(person.id);
    setEditProfileVersion(person.profileVersion ?? 1);
    setEditFullName(person.fullName);
    setEditSocialName(person.socialName ?? "");
    setEditConflict(false);
    setNotice("");
  }

  function cancelEdit() {
    if (editSavingRef.current) return;
    setEditingId(null);
    setEditProfileVersion(null);
    setEditFullName("");
    setEditSocialName("");
    setEditConflict(false);
  }

  async function updateBeneficiary(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !canUpdate ||
      !editingId ||
      editProfileVersion === null ||
      !units.some((unit) => unit.id === unitId) ||
      unitState !== "ready" ||
      listState !== "ready" ||
      editSavingRef.current
    ) {
      return;
    }

    editSavingRef.current = true;
    setEditSaving(true);
    setNotice("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/beneficiaries/${encodeURIComponent(editingId)}`,
        {
          method: "PATCH",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            "content-type": "application/json",
            "if-match": `"${editProfileVersion}"`,
          },
          body: JSON.stringify({
            fullName: editFullName,
            socialName: editSocialName.trim() ? editSocialName : null,
          }),
        },
      );
      if (response.status === 401 || response.status === 403) {
        setCanUpdate(false);
        setPeople([]);
        setNextPage(null);
        setEditingId(null);
        setListState("denied");
        setNotice("Acesso não autorizado. Nenhum dado foi exibido.");
        return;
      }
      if (response.status === 412) {
        setEditConflict(true);
        return;
      }
      const result = await readJson(response);
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        Array.isArray(result) ||
        (result as Record<string, unknown>).ok !== true
      ) {
        setNotice(
          "Não foi possível atualizar. Verifique o acesso e tente novamente.",
        );
        return;
      }

      setEditingId(null);
      setEditProfileVersion(null);
      setEditFullName("");
      setEditSocialName("");
      setEditConflict(false);
      setNotice("Dados atualizados.");
      await loadPeople(unitId, 1, false, activeSearch, activeSearchMode);
    } catch {
      setNotice("Não foi possível atualizar. Tente novamente.");
    } finally {
      editSavingRef.current = false;
      setEditSaving(false);
    }
  }

  async function loadMore() {
    if (!unitId || nextPage === null || listState !== "ready") return;
    await loadPeople(unitId, nextPage, true, activeSearch, activeSearchMode);
  }

  async function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchInput.trim();
    if (searchMode === "id") {
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          query,
        )
      ) {
        setSearchNotice("Informe o número interno completo do cadastro.");
        return;
      }
    } else {
      const queryLength = Array.from(query).length;
      if (queryLength < 3 || queryLength > 100) {
        setSearchNotice(
          "A pesquisa por nome deve ter entre 3 e 100 caracteres.",
        );
        return;
      }
    }
    if (!unitId || unitState !== "ready") return;
    setActiveSearch(query);
    setActiveSearchMode(searchMode);
    setSearchNotice("");
    setSearchCompleted(false);
    const requestId = ++searchRequestId.current;
    const loaded = await loadPeople(unitId, 1, false, query, searchMode);
    if (requestId === searchRequestId.current) setSearchCompleted(loaded);
  }

  async function clearSearch() {
    if (!unitId || unitState !== "ready") return;
    searchRequestId.current += 1;
    setSearchInput("");
    setActiveSearch("");
    setActiveSearchMode("name");
    setSearchNotice("");
    setSearchCompleted(false);
    await loadPeople(unitId, 1, false, "", "name");
  }

  async function createBeneficiary(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !searchCompleted ||
      !units.some((unit) => unit.id === unitId) ||
      unitState !== "ready" ||
      listState !== "ready" ||
      saving ||
      createSavingRef.current
    )
      return;

    createSavingRef.current = true;
    setSaving(true);
    setNotice("");
    setCreatedBeneficiaryId("");
    try {
      const response = await fetch(
        `/api/units/${encodeURIComponent(unitId)}/beneficiaries`,
        {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            fullName,
            ...(socialName.trim() ? { socialName } : {}),
          }),
        },
      );
      if (response.status === 401 || response.status === 403) {
        setNotice("Acesso não autorizado. Nenhum dado foi exibido.");
        setCanUpdate(false);
        setEditingId(null);
        setListState("denied");
        setPeople([]);
        return;
      }
      if (!response.ok) {
        setNotice(
          "Não foi possível salvar. Verifique o acesso e tente novamente.",
        );
        return;
      }
      const createdId = parseCreatedBeneficiaryId(await readJson(response));
      if (!createdId) {
        setNotice(
          "Não foi possível confirmar o cadastro. Seus dados foram mantidos; tente novamente.",
        );
        return;
      }
      setCreatedBeneficiaryId(createdId);
      searchRequestId.current += 1;
      setFullName("");
      setSocialName("");
      setSearchInput("");
      setActiveSearch("");
      setSearchCompleted(false);
      setSearchMode("name");
      setActiveSearchMode("name");
      setNotice("Cadastro enviado.");
      await loadPeople(unitId, 1, false, "", "name");
    } catch {
      setNotice("Não foi possível salvar. Tente novamente.");
    } finally {
      createSavingRef.current = false;
      setSaving(false);
    }
  }

  const createdReceptionPath = createdBeneficiaryId
    ? buildReceptionRegistrationPath(unitId, createdBeneficiaryId)
    : null;

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-slate-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">
          Amigos Solidários · SIGS
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          Beneficiários
        </h1>
        <p className="mt-2 max-w-2xl leading-7 text-slate-700">
          Consulte e cadastre somente informações de identidade autorizadas para
          a unidade selecionada.
        </p>
      </header>

      {unitState === "loading" ? (
        <p role="status">Verificando unidades autorizadas…</p>
      ) : unitState === "denied" ? (
        <p
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-5"
        >
          Acesso não autorizado. Nenhum dado foi exibido.
        </p>
      ) : unitState === "unavailable" ? (
        <p
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-5"
        >
          Não foi possível verificar suas unidades autorizadas. Nenhum dado foi
          exibido.
        </p>
      ) : units.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-slate-700">
          Nenhuma unidade autorizada está disponível para esta conta.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">
              Novo cadastro
            </h2>
            <p className="mt-3 text-sm text-slate-700" role="status">
              {searchCompleted
                ? "Pesquisa concluída. Confira os resultados antes de criar um novo cadastro."
                : "Pesquise a identidade central antes de iniciar um novo cadastro."}
            </p>
            <label
              className="mt-5 block text-sm font-medium text-slate-800"
              htmlFor="beneficiary-unit"
            >
              Unidade autorizada
              <Select
                id="beneficiary-unit"
                className="mt-2"
                value={unitId}
                onChange={(event) => void changeUnit(event.target.value)}
                disabled={unitState !== "ready" || saving || editSaving}
              >
                {units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name}
                  </option>
                ))}
              </Select>
            </label>
            <form className="mt-5 space-y-4" onSubmit={createBeneficiary}>
              <label
                className="block text-sm font-medium text-slate-800"
                htmlFor="beneficiary-create-full-name"
              >
                Nome completo
                <TextInput
                  className="mt-2"
                  id="beneficiary-create-full-name"
                  autoComplete="name"
                  maxLength={200}
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  disabled={listState !== "ready" || saving || !searchCompleted}
                />
              </label>
              <label
                className="block text-sm font-medium text-slate-800"
                htmlFor="beneficiary-create-social-name"
              >
                Nome social{" "}
                <span className="font-normal text-slate-600">(opcional)</span>
                <TextInput
                  className="mt-2"
                  id="beneficiary-create-social-name"
                  maxLength={200}
                  value={socialName}
                  onChange={(event) => setSocialName(event.target.value)}
                  disabled={listState !== "ready" || saving || !searchCompleted}
                />
              </label>
              <Button
                type="submit"
                disabled={listState !== "ready" || saving || !searchCompleted}
              >
                {saving ? "Salvando…" : "Cadastrar"}
              </Button>
              <p role="status" aria-live="polite">
                {notice}
              </p>
              {createdReceptionPath ? (
                <Link
                  className="inline-flex min-h-11 items-center rounded-lg border border-emerald-800 px-4 py-2 font-medium text-emerald-900 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                  href={createdReceptionPath}
                  prefetch={false}
                >
                  Prosseguir para recepção
                </Link>
              ) : null}
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">
              Lista da unidade
            </h2>
            <form
              className="mt-4 flex flex-col gap-3 sm:flex-row"
              aria-label="Pesquisar beneficiários"
              onSubmit={submitSearch}
            >
              <label
                className="block text-sm font-medium text-slate-800 sm:w-48"
                htmlFor="beneficiary-search-mode"
              >
                Buscar por
                <Select
                  id="beneficiary-search-mode"
                  aria-label="Buscar beneficiário por"
                  className="mt-2"
                  value={searchMode}
                  onChange={(event) => {
                    const nextMode = event.target
                      .value as BeneficiarySearchMode;
                    searchRequestId.current += 1;
                    setSearchMode(nextMode);
                    setSearchInput("");
                    setActiveSearch("");
                    setActiveSearchMode("name");
                    setSearchNotice("");
                    setSearchCompleted(false);
                    if (unitState === "ready")
                      void loadPeople(unitId, 1, false, "", "name");
                  }}
                  disabled={listState === "loading" || listState === "denied"}
                >
                  <option value="name">Nome</option>
                  <option value="id">Número interno</option>
                </Select>
              </label>
              <label
                className="min-w-0 flex-1 text-sm font-medium text-slate-800"
                htmlFor="beneficiary-search-query"
              >
                {searchMode === "id"
                  ? "Pesquisar por número interno"
                  : "Pesquisar por nome"}
                <TextInput
                  id="beneficiary-search-query"
                  className="mt-2"
                  type="search"
                  inputMode={searchMode === "id" ? "text" : undefined}
                  placeholder={
                    searchMode === "id"
                      ? "UUID completo do cadastro"
                      : "Nome completo ou parte do nome"
                  }
                  aria-label={
                    searchMode === "id"
                      ? "Número interno do beneficiário"
                      : "Nome do beneficiário"
                  }
                  aria-invalid={searchNotice ? true : undefined}
                  aria-describedby={
                    searchNotice ? "beneficiary-search-notice" : undefined
                  }
                  value={searchInput}
                  onChange={(event) => {
                    setSearchInput(event.target.value);
                    searchRequestId.current += 1;
                    setSearchCompleted(false);
                    setSearchNotice("");
                  }}
                  disabled={listState === "loading" || listState === "denied"}
                />
              </label>
              <div className="flex items-end gap-2">
                <Button type="submit" disabled={listState !== "ready"}>
                  Pesquisar
                </Button>
                <Button
                  variant="custom"
                  className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-800 enabled:hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  type="button"
                  onClick={() => void clearSearch()}
                  disabled={
                    listState !== "ready" || (!searchInput && !activeSearch)
                  }
                >
                  Limpar pesquisa
                </Button>
              </div>
            </form>
            <p
              id="beneficiary-search-notice"
              role="status"
              aria-live="polite"
              className="mt-2 text-sm text-slate-700"
            >
              {searchNotice}
            </p>
            {listState === "loading" ? (
              <p className="mt-4" role="status">
                Carregando lista autorizada…
              </p>
            ) : listState === "denied" ? (
              <p className="mt-4" role="alert">
                Acesso não autorizado. Nenhum dado foi exibido.
              </p>
            ) : listState === "unavailable" ? (
              <p className="mt-4" role="alert">
                Não foi possível carregar a lista. Nenhum dado foi exibido.
              </p>
            ) : people.length === 0 ? (
              <p className="mt-4 text-slate-700">
                {activeSearch
                  ? "Nenhum beneficiário encontrado para esta busca."
                  : "Nenhum cadastro disponível."}
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-200">
                {people.map((person) => (
                  <li className="py-4" key={person.id}>
                    {editingId === person.id ? (
                      <form
                        className="space-y-3"
                        aria-label={`Editar ${person.fullName}`}
                        onSubmit={updateBeneficiary}
                      >
                        <label
                          className="block text-sm font-medium text-slate-800"
                          htmlFor={`beneficiary-edit-full-name-${person.id}`}
                        >
                          Nome completo
                          <TextInput
                            className="mt-2"
                            id={`beneficiary-edit-full-name-${person.id}`}
                            autoComplete="name"
                            required
                            value={editFullName}
                            onChange={(event) =>
                              setEditFullName(event.target.value)
                            }
                            disabled={editSaving || !canUpdate}
                          />
                        </label>
                        <label
                          className="block text-sm font-medium text-slate-800"
                          htmlFor={`beneficiary-edit-social-name-${person.id}`}
                        >
                          Nome social
                          <span className="font-normal text-slate-600">
                            {" "}
                            (opcional)
                          </span>
                          <TextInput
                            className="mt-2"
                            id={`beneficiary-edit-social-name-${person.id}`}
                            value={editSocialName}
                            onChange={(event) =>
                              setEditSocialName(event.target.value)
                            }
                            disabled={editSaving || !canUpdate}
                          />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="submit"
                            disabled={editSaving || !canUpdate}
                          >
                            {editSaving
                              ? "Salvando alterações…"
                              : "Salvar alterações"}
                          </Button>
                          {editConflict ? (
                            <Button
                              variant="custom"
                              className="min-h-11 rounded-lg border border-amber-700 px-4 py-2 font-medium text-amber-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                              type="button"
                              onClick={async () => {
                                const selectedUnitId = unitId;
                                const query = activeSearch;
                                cancelEdit();
                                await loadPeople(
                                  selectedUnitId,
                                  1,
                                  false,
                                  query,
                                  activeSearchMode,
                                );
                              }}
                              disabled={editSaving}
                            >
                              Atualizar lista
                            </Button>
                          ) : null}
                          <Button
                            variant="custom"
                            className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            type="button"
                            onClick={cancelEdit}
                            disabled={editSaving}
                          >
                            Cancelar
                          </Button>
                        </div>
                        {editConflict ? (
                          <p
                            role="status"
                            aria-live="polite"
                            className="text-sm text-amber-900"
                          >
                            Este cadastro mudou desde a abertura da edição.
                            Atualize a lista e abra a edição novamente.
                          </p>
                        ) : null}
                      </form>
                    ) : (
                      <>
                        <p className="font-medium text-slate-950">
                          {person.fullName}
                        </p>
                        {person.socialName ? (
                          <p className="mt-1 text-sm text-slate-600">
                            Nome social: {person.socialName}
                          </p>
                        ) : null}
                        {canUpdate ? (
                          <Button
                            variant="custom"
                            className="mt-3 min-h-10 rounded-lg border border-emerald-800 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                            type="button"
                            onClick={() => beginEdit(person)}
                          >
                            Editar {person.fullName}
                          </Button>
                        ) : null}
                        <Link
                          className="mt-3 inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                          href={
                            buildReceptionRegistrationPath(unitId, person.id) ??
                            "/workspace/units"
                          }
                        >
                          Registrar entrada
                        </Link>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {listState === "ready" && nextPage !== null ? (
              <Button
                variant="custom"
                className="mt-4 min-h-11 rounded-lg border border-emerald-800 px-4 py-2 font-medium text-emerald-900 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                type="button"
                onClick={() => void loadMore()}
              >
                Carregar mais
              </Button>
            ) : null}
          </section>
        </div>
      )}
    </main>
  );
}
