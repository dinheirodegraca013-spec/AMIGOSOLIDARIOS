"use client";

import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";

type DemoStockItem = {
  id: string;
  name: string;
  category: string;
  unit: string;
  location: string;
  physical: number;
  reserved: number;
  batch: string;
  expiry: string;
  status: string;
};

const demoStock: readonly DemoStockItem[] = [
  {
    id: "DEMO-EST-001",
    name: "Sabonete líquido — exemplo fictício",
    category: "Higiene — exemplo",
    unit: "unidade",
    location: "Local DEMO-A",
    physical: 12,
    reserved: 2,
    batch: "LOTE-DEMO-A",
    expiry: "Nov/2027 — ilustrativo",
    status: "Exemplo disponível",
  },
  {
    id: "DEMO-EST-002",
    name: "Fralda geriátrica — exemplo fictício",
    category: "Assistência — exemplo",
    unit: "pacote",
    location: "Local DEMO-B",
    physical: 8,
    reserved: 1,
    batch: "LOTE-DEMO-B",
    expiry: "Não informada neste exemplo",
    status: "Exemplo disponível",
  },
  {
    id: "DEMO-EST-003",
    name: "Kit alimentar — exemplo fictício",
    category: "Alimentos — exemplo",
    unit: "kit",
    location: "Local DEMO-C",
    physical: 5,
    reserved: 5,
    batch: "LOTE-DEMO-C",
    expiry: "Dez/2027 — ilustrativo",
    status: "Exemplo sem disponibilidade",
  },
];

const movementTypes = [
  "Entrada — exemplo",
  "Saída autorizada — candidata",
  "Ajuste de inventário — candidato",
  "Transferência — candidata",
] as const;

type ScreenTab = "itens" | "movimentos" | "inventario";

export function M21PrototypeScreen({ module }: { module: PrototypeModule }) {
  const [tab, setTab] = useState<ScreenTab>("itens");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [selectedItem, setSelectedItem] = useState<DemoStockItem | null>(null);
  const [movementType, setMovementType] = useState("");
  const [quantity, setQuantity] = useState("");
  const [movementPreview, setMovementPreview] = useState("");
  const movementHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const [focusMovementHeading, setFocusMovementHeading] = useState(false);
  const [physicalCounts, setPhysicalCounts] = useState<Record<string, string>>(
    {},
  );

  const categories = useMemo(
    () => ["Todas", ...new Set(demoStock.map((item) => item.category))],
    [],
  );
  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("pt-BR");
    return demoStock.filter((item) => {
      const matchesCategory =
        category === "Todas" || item.category === category;
      const matchesQuery =
        !normalized ||
        `${item.name} ${item.id} ${item.location} ${item.batch}`
          .toLocaleLowerCase("pt-BR")
          .includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  useEffect(() => {
    if (tab === "movimentos" && focusMovementHeading) {
      movementHeadingRef.current?.focus();
      setFocusMovementHeading(false);
    }
  }, [focusMovementHeading, tab]);

  const totalAvailable = demoStock.reduce(
    (sum, item) => sum + Math.max(item.physical - item.reserved, 0),
    0,
  );

  function handleMovementPreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const item = selectedItem;
    if (
      !item ||
      !movementType ||
      !quantity ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      setMovementPreview(
        "Selecione um item e um tipo, e informe uma quantidade inteira maior que zero.",
      );
      return;
    }
    setMovementPreview(
      `Prévia local: ${movementType.toLocaleLowerCase("pt-BR")} de ${quantity} ${item.unit}(s) para ${item.name}. Nenhum saldo ou histórico foi alterado; nada foi enviado nem salvo.`,
    );
  }

  function resetDemo() {
    setTab("itens");
    setQuery("");
    setCategory("Todas");
    setSelectedItem(null);
    setMovementType("");
    setQuantity("");
    setMovementPreview("");
    setPhysicalCounts({});
  }

  return (
    <section aria-labelledby="m21-title" className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-800">
            {module.group} · {module.id}
          </p>
          <h1 className="mt-1 text-2xl font-semibold" id="m21-title">
            {module.name}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Consulte o catálogo e experimente filtros, detalhes e uma prévia de
            movimentação. Esta demonstração não realiza transações.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700">
            Implementação parcial · demonstração
          </span>
          <button
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            onClick={resetDemo}
            type="button"
          >
            Reiniciar demonstração
          </button>
        </div>
      </header>

      <div
        className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-semibold">
          Ambiente demonstrativo — dados inventados
        </p>
        <p className="mt-1 leading-6">
          Nomes, códigos, quantidades, reservas, lotes e validade são exemplos
          fictícios. Não representam o estoque institucional. Não informe dados
          reais: esta tela não consulta API nem banco e não persiste alterações.
          As ações abaixo geram apenas prévias locais, sem confirmar
          movimentação.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Itens no exemplo", value: String(demoStock.length) },
          { label: "Saldo disponível fictício", value: String(totalAvailable) },
          { label: "Movimentações confirmadas", value: "0 — nenhuma" },
        ].map((metric) => (
          <div
            className="rounded-xl border border-slate-200 bg-white p-4"
            key={metric.label}
          >
            <p className="text-sm text-slate-600">{metric.label}</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      <nav
        aria-label="Seções demonstrativas do almoxarifado"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        {(
          [
            ["itens", "Itens e locais"],
            ["movimentos", "Prévia de movimentação"],
            ["inventario", "Contagem física"],
          ] as const
        ).map(([value, label]) => (
          <button
            aria-current={tab === value ? "page" : undefined}
            className={`rounded-lg px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700 ${tab === value ? "bg-emerald-800 text-white" : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
            key={value}
            onClick={() => setTab(value)}
            type="button"
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "itens" && (
        <section aria-label="Catálogo fictício de itens" className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_minmax(220px,0.7fr)]">
            <div>
              <label
                className="mb-1 block text-sm font-medium"
                htmlFor="m21-search"
              >
                Pesquisar item fictício
              </label>
              <input
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                id="m21-search"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nome, código de demonstração, local ou lote"
                type="search"
                value={query}
              />
            </div>
            <div>
              <label
                className="mb-1 block text-sm font-medium"
                htmlFor="m21-category"
              >
                Categoria de exemplo
              </label>
              <select
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                id="m21-category"
                onChange={(event) => setCategory(event.target.value)}
                value={category}
              >
                {categories.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[980px] text-left text-sm">
              <caption className="px-4 py-3 text-left text-xs text-slate-600">
                Inventário inteiramente fictício. Quantidades não indicam saldo
                real.
              </caption>
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3" scope="col">
                    Item / código fictício
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Categoria
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Unidade
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Local demonstrativo
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Físico / reservado
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Disponível
                  </th>
                  <th className="px-4 py-3" scope="col">
                    Lote / validade
                  </th>
                  <th aria-label="Detalhes" className="px-4 py-3" scope="col" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    <th
                      className="px-4 py-4 font-medium text-slate-900"
                      scope="row"
                    >
                      <span className="block">{item.name}</span>
                      <span className="mt-1 block text-xs font-normal text-slate-500">
                        {item.id}
                      </span>
                    </th>
                    <td className="px-4 py-4">{item.category}</td>
                    <td className="px-4 py-4">{item.unit} (exemplo)</td>
                    <td className="px-4 py-4">{item.location}</td>
                    <td className="px-4 py-4">
                      {item.physical} / {item.reserved}
                    </td>
                    <td className="px-4 py-4 font-medium">
                      {Math.max(item.physical - item.reserved, 0)}
                    </td>
                    <td className="px-4 py-4">
                      {item.batch}
                      <span className="block text-xs text-slate-500">
                        {item.expiry}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        aria-label={`Ver prévia de ${item.name}`}
                        className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                        onClick={() => {
                          setSelectedItem(item);
                          setTab("movimentos");
                          setMovementPreview("");
                          setFocusMovementHeading(true);
                        }}
                        type="button"
                      >
                        Ver prévia
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredItems.length === 0 && (
                  <tr>
                    <td
                      className="px-4 py-8 text-center text-slate-600"
                      colSpan={8}
                    >
                      Nenhum item fictício corresponde aos filtros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p aria-live="polite" className="text-sm text-slate-600">
            {filteredItems.length} itens de demonstração visíveis.
          </p>
        </section>
      )}

      {tab === "movimentos" && (
        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.7fr)]">
          <form
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
            onSubmit={handleMovementPreview}
          >
            <div>
              <h3
                className="font-semibold text-slate-900"
                ref={movementHeadingRef}
                tabIndex={-1}
              >
                Montar prévia, sem confirmar
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                A seleção não altera estoque, reserva, lote, validade ou
                histórico.
              </p>
            </div>
            <div>
              <label
                className="mb-1 block text-sm font-medium"
                htmlFor="m21-item-select"
              >
                Item fictício
              </label>
              <select
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                id="m21-item-select"
                onChange={(event) => {
                  setSelectedItem(
                    demoStock.find((item) => item.id === event.target.value) ??
                      null,
                  );
                  setMovementPreview("");
                }}
                value={selectedItem?.id ?? ""}
              >
                <option disabled value="">
                  Selecione um exemplo
                </option>
                {demoStock.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="mb-1 block text-sm font-medium"
                htmlFor="m21-movement-type"
              >
                Tipo indicativo
              </label>
              <select
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                id="m21-movement-type"
                onChange={(event) => {
                  setMovementType(event.target.value);
                  setMovementPreview("");
                }}
                value={movementType}
              >
                <option disabled value="">
                  Selecione um tipo demonstrativo
                </option>
                {movementTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="mb-1 block text-sm font-medium"
                htmlFor="m21-quantity"
              >
                Quantidade fictícia
              </label>
              <input
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                id="m21-quantity"
                inputMode="numeric"
                min="1"
                step="1"
                onChange={(event) => {
                  setQuantity(event.target.value);
                  setMovementPreview("");
                }}
                type="number"
                value={quantity}
              />
            </div>
            <button
              className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              type="submit"
            >
              Gerar prévia local
            </button>
            {movementPreview && (
              <p
                aria-live="polite"
                className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-950"
                role="status"
              >
                {movementPreview}
              </p>
            )}
          </form>
          <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold">Histórico ilustrativo</h3>
            <ol className="space-y-3 text-sm">
              <li className="border-l-2 border-slate-300 pl-3">
                <p className="font-medium">Entrada fictícia · DEMO-EST-001</p>
                <p className="mt-1 text-slate-600">
                  Cenário de exemplo; não é transação salva.
                </p>
              </li>
              <li className="border-l-2 border-slate-300 pl-3">
                <p className="font-medium">
                  Conferência fictícia · DEMO-EST-002
                </p>
                <p className="mt-1 text-slate-600">
                  Sem ajuste ou confirmação de estoque.
                </p>
              </li>
            </ol>
            {selectedItem && (
              <div className="rounded-lg bg-slate-50 p-3 text-sm">
                <p className="font-medium">Item selecionado para a prévia</p>
                <p className="mt-1">{selectedItem.name}</p>
                <p className="mt-1 text-slate-600">
                  Disponível:{" "}
                  {Math.max(selectedItem.physical - selectedItem.reserved, 0)}{" "}
                  {selectedItem.unit}(s) — quantidade fictícia.
                </p>
              </div>
            )}
          </aside>
        </section>
      )}

      {tab === "inventario" && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <h3 className="font-semibold">Contagem física demonstrativa</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Compare os exemplos sem gerar ajuste. A tela não aceita contagem
              operacional.
            </p>
          </div>
          <ul className="divide-y divide-slate-100">
            {demoStock.map((item) => (
              <li
                className="flex flex-wrap items-center justify-between gap-3 py-3"
                key={item.id}
              >
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-slate-600">
                    {item.id} · {item.location}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span>Saldo fictício: {item.physical}</span>
                  <label className="flex items-center gap-2">
                    <span>Contagem de exemplo:</span>
                    <input
                      aria-label={`Contagem fictícia — ${item.name}`}
                      className="w-20 rounded-md border border-slate-300 px-2 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                      inputMode="numeric"
                      min="0"
                      onChange={(event) =>
                        setPhysicalCounts((current) => ({
                          ...current,
                          [item.id]: event.target.value,
                        }))
                      }
                      type="number"
                      value={physicalCounts[item.id] ?? String(item.physical)}
                    />
                    <span>{item.unit}(s)</span>
                  </label>
                  {physicalCounts[item.id] !== undefined &&
                    physicalCounts[item.id] !== String(item.physical) && (
                      <span
                        aria-live="polite"
                        className="rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-950"
                      >
                        Diferença de exemplo:{" "}
                        {Number(physicalCounts[item.id]) - item.physical}
                      </span>
                    )}
                </div>
              </li>
            ))}
          </ul>
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
            Nenhum inventário foi fechado. Divergências, ajustes, autoria e
            permissões dependem de regras homologadas.
          </p>
        </section>
      )}

      <p className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-600">
        {module.notice ??
          "Protótipo exclusivamente demonstrativo; nenhuma operação real é executada."}
      </p>
    </section>
  );
}
