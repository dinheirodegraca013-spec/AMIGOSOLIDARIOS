import type { PrototypeModule } from "../types";

export const m17: PrototypeModule = {
  id: "M17",
  name: "Motoristas e deslocamentos",
  group: "Saúde e logística",
  description:
    "Prévia visual para jornada, deslocamentos e registros de abastecimento, com referências exclusivamente fictícias.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Jornada demonstrativa",
    "Deslocamentos de exemplo",
    "Abastecimento demonstrativo",
    "Fluxo demonstrativo",
  ],
  metrics: [
    {
      label: "Dados operacionais reais",
      value: "0",
      note: "Nenhuma pessoa, viagem ou localização real é carregada",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem API, persistência, GPS ou conexão com a frota",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "D00-10 e D00-19 bloqueiam o uso operacional",
    },
  ],
  fields: [
    {
      id: "activityReference",
      label: "Referência da atividade (fictícia)",
      kind: "text",
      placeholder: "Exemplo: ATIVIDADE-DEMO-01",
      proposed: true,
    },
    {
      id: "driverReference",
      label: "Referência do motorista (fictícia)",
      kind: "text",
      placeholder: "Exemplo: MOTORISTA-DEMO-01",
      proposed: true,
    },
    {
      id: "vehicleReference",
      label: "Referência do veículo (fictícia)",
      kind: "text",
      placeholder: "Exemplo: VEICULO-DEMO-01",
      proposed: true,
    },
    {
      id: "purpose",
      label: "Finalidade (candidata)",
      kind: "text",
      placeholder: "Classificação aguardando homologação",
      proposed: true,
    },
    {
      id: "origin",
      label: "Origem sintética",
      kind: "text",
      placeholder: "Local fictício; não informe endereço real",
      proposed: true,
    },
    {
      id: "destination",
      label: "Destino sintético",
      kind: "text",
      placeholder: "Local fictício; não informe endereço real",
      proposed: true,
    },
    {
      id: "departureTime",
      label: "Horário de saída (exemplo)",
      kind: "text",
      placeholder: "—",
      proposed: true,
    },
    {
      id: "arrivalTime",
      label: "Horário de chegada (exemplo)",
      kind: "text",
      placeholder: "—",
      proposed: true,
    },
    {
      id: "returnTime",
      label: "Horário de retorno (exemplo)",
      kind: "text",
      placeholder: "—",
      proposed: true,
    },
    {
      id: "odometerStart",
      label: "Quilometragem inicial (exemplo)",
      kind: "number",
      placeholder: "—",
      proposed: true,
    },
    {
      id: "odometerEnd",
      label: "Quilometragem final (exemplo)",
      kind: "number",
      placeholder: "—",
      proposed: true,
    },
    {
      id: "fuelRecord",
      label: "Registro demonstrativo de abastecimento",
      kind: "textarea",
      placeholder:
        "Veículo, data, quilometragem, litros, valor, combustível e comprovante — sem inserir dados reais.",
      proposed: true,
    },
  ],
  columns: [
    { id: "activity", label: "Atividade fictícia" },
    { id: "driver", label: "Motorista de exemplo" },
    { id: "vehicle", label: "Veículo de exemplo" },
    { id: "route", label: "Trecho sintético" },
    { id: "status", label: "Situação demonstrativa" },
  ],
  records: [
    {
      id: "M17-demo-1",
      values: {
        activity: "ATIVIDADE-DEMO-01",
        driver: "MOTORISTA-DEMO-01",
        vehicle: "VEICULO-DEMO-01",
        route: "Origem fictícia → destino fictício",
        status: "Exemplo — sem estado operacional",
      },
    },
    {
      id: "M17-demo-2",
      values: {
        activity: "ATIVIDADE-DEMO-02",
        driver: "MOTORISTA-DEMO-02",
        vehicle: "VEICULO-DEMO-02",
        route: "Origem fictícia → destino fictício",
        status: "Exemplo — sem registro de abastecimento",
      },
    },
  ],
  flow: [
    "Consultar referências e registros somente fictícios",
    "Visualizar jornada, deslocamento e abastecimento em áreas distintas",
    "Não registrar localização contínua nem dados de passageiros",
    "Realizar qualquer registro futuro somente com o veículo estacionado em segurança",
    "Manter designações, estados e transições desativados até homologação institucional",
  ],
  actions: [
    "Visualizar exemplo de jornada",
    "Visualizar exemplo de deslocamento",
    "Visualizar exemplo de abastecimento",
    "Criar registro operacional (desativado)",
  ],
  notice:
    "Protótipo visual sem coleta, APIs, persistência, localização ou viagens reais. Não inclua nomes, contatos, endereços ou dados de beneficiários. Transporte, alçadas, jornada, odômetro, abastecimento, ocorrências, localização e vínculo com frota/patrimônio aguardam D00-10 e D00-19; a interface não define regras nem custos.",
};
