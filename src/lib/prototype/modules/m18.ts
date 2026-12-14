import type { PrototypeModule } from "../types";

export const m18: PrototypeModule = {
  id: "M18",
  name: "Frota e logística",
  group: "Saúde e logística",
  description:
    "Protótipo visual da frota, das operações previstas e dos indicadores candidatos.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Veículos de exemplo",
    "Operações candidatas",
    "Indicadores candidatos",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Somente registros fictícios; nenhuma frota institucional é exibida",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem API, persistência, GPS ou integração externa",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Operação e indicadores ainda dependem de decisões institucionais",
    },
  ],
  fields: [
    {
      id: "plate",
      label: "Placa (candidata)",
      kind: "text",
      placeholder: "Exemplo fictício: VEICULO-DEMO-01",
      proposed: true,
    },
    {
      id: "make",
      label: "Marca (candidata)",
      kind: "text",
      placeholder: "Exemplo fictício",
      proposed: true,
    },
    {
      id: "model",
      label: "Modelo (candidato)",
      kind: "text",
      placeholder: "Exemplo fictício",
      proposed: true,
    },
    {
      id: "year",
      label: "Ano (candidato)",
      kind: "number",
      placeholder: "—",
      proposed: true,
    },
    {
      id: "category",
      label: "Categoria (candidata)",
      kind: "text",
      placeholder: "Sem categorias institucionais definidas",
      proposed: true,
    },
    {
      id: "capacity",
      label: "Capacidade (candidata)",
      kind: "number",
      placeholder: "Critério pendente de aprovação",
      proposed: true,
    },
    {
      id: "odometer",
      label: "Quilometragem / hodômetro (candidato)",
      kind: "number",
      placeholder: "Sem registro operacional",
      proposed: true,
    },
    {
      id: "insurance",
      label: "Seguro (candidato)",
      kind: "text",
      placeholder: "Detalhes e vencimentos pendentes",
      proposed: true,
    },
    {
      id: "licensing",
      label: "Licenciamento (candidato)",
      kind: "text",
      placeholder: "Detalhes e vencimentos pendentes",
      proposed: true,
    },
    {
      id: "documentation",
      label: "Documentação (candidata)",
      kind: "textarea",
      placeholder: "Tipos, acesso e retenção aguardam aprovação",
      proposed: true,
    },
    {
      id: "availability",
      label: "Disponibilidade (candidata)",
      kind: "text",
      placeholder: "Estados e critérios de bloqueio pendentes",
      proposed: true,
    },
    {
      id: "conservation",
      label: "Estado de conservação (candidato)",
      kind: "text",
      placeholder: "Critérios pendentes de aprovação",
      proposed: true,
    },
  ],
  columns: [
    { id: "vehicle", label: "Veículo fictício" },
    { id: "category", label: "Categoria demonstrativa" },
    { id: "availability", label: "Disponibilidade candidata" },
    { id: "odometer", label: "Hodômetro" },
  ],
  records: [
    {
      id: "M18-demo-1",
      values: {
        vehicle: "VEICULO-DEMO-01 · Marca/Modelo fictícios",
        category: "Exemplo — categoria pendente",
        availability: "Não definida",
        odometer: "Sem leitura",
      },
    },
    {
      id: "M18-demo-2",
      values: {
        vehicle: "VEICULO-DEMO-02 · Marca/Modelo fictícios",
        category: "Exemplo — categoria pendente",
        availability: "Não definida",
        odometer: "Sem leitura",
      },
    },
  ],
  flow: [
    "Cadastro de veículo: campos listados no catálogo, ainda candidatos",
    "Operações previstas: reserva, motorista, checklist, saídas e retornos; fluxo não implementado",
    "Rotas, paradas e deslocamentos: sem localização contínua ou GPS",
    "Abastecimento, consumo, pneus, manutenção, avarias, multas, acidentes e custos: registros desativados; regras pendentes",
    "Indicadores: distinguir leitura de hodômetro de distância estimada e consumo medido de estimado; sem cálculo oficial",
  ],
  actions: [
    "Visualizar veículos fictícios",
    "Consultar operações previstas",
    "Cadastrar veículo (desativado)",
    "Reservar ou designar veículo (desativado)",
  ],
  notice:
    "Demonstração visual apenas: não coleta, envia nem persiste dados e não chama APIs. Campos e operações aparecem como candidatos; estados, responsáveis, bloqueios, documentos, manutenção, abastecimento, custos, retenção e acesso aguardam aprovação institucional. Não há GPS contínuo. Use somente os exemplos fictícios.",
};
