import type { PrototypeModule } from "../types";

export const m06: PrototypeModule = {
  id: "M06",
  name: "Filas de atendimento",
  group: "Operação social",
  description:
    "Protótipo visual de fila por unidade e setor, com registros e estados fictícios.",
  maturity: "candidate",
  screens: [
    "Visão geral demonstrativa",
    "Fila por unidade e setor",
    "Estados previstos",
    "Fluxo visual candidato",
  ],
  metrics: [
    {
      label: "Aguardando",
      value: "02",
      note: "Contagem fictícia para demonstração",
    },
    {
      label: "Em atendimento",
      value: "01",
      note: "Contagem fictícia para demonstração",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem API ou persistência",
    },
  ],
  fields: [
    {
      id: "unit",
      label: "Unidade demonstrativa (candidato)",
      kind: "select",
      options: ["Unidade exemplo A", "Unidade exemplo B"],
      proposed: true,
    },
    {
      id: "department",
      label: "Setor demonstrativo (candidato)",
      kind: "select",
      options: ["Setor exemplo A", "Setor exemplo B"],
      proposed: true,
    },
    {
      id: "professional",
      label: "Profissional (candidato)",
      kind: "text",
      placeholder: "Vínculo profissional ainda não homologado",
      proposed: true,
    },
    {
      id: "status",
      label: "Estado demonstrativo (transições candidatas)",
      kind: "select",
      options: [
        "Aguardando",
        "Chamado",
        "Em atendimento",
        "Transferido",
        "Concluído",
        "Desistente",
        "Cancelado",
        "Não compareceu",
      ],
      proposed: true,
    },
  ],
  columns: [
    { id: "title", label: "Registro fictício" },
    { id: "unit", label: "Unidade exemplo" },
    { id: "department", label: "Setor exemplo" },
    { id: "service", label: "Serviço demonstrativo" },
    { id: "status", label: "Estado simulado" },
    { id: "updatedAt", label: "Horário simulado" },
  ],
  records: [
    {
      id: "M06-demo-001",
      values: {
        title: "M06-DEMO-001 · sem pessoa real",
        unit: "Unidade exemplo A",
        department: "Setor exemplo A",
        service: "Serviço demonstrativo A",
        status: "Aguardando",
        updatedAt: "09:00 (simulado)",
      },
    },
    {
      id: "M06-demo-002",
      values: {
        title: "M06-DEMO-002 · sem pessoa real",
        unit: "Unidade exemplo A",
        department: "Setor exemplo A",
        service: "Serviço demonstrativo B",
        status: "Chamado",
        updatedAt: "09:10 (simulado)",
      },
    },
    {
      id: "M06-demo-003",
      values: {
        title: "M06-DEMO-003 · sem pessoa real",
        unit: "Unidade exemplo B",
        department: "Setor exemplo B",
        service: "Serviço demonstrativo A",
        status: "Em atendimento",
        updatedAt: "09:20 (simulado)",
      },
    },
  ],
  flow: [
    "Entrada demonstrativa na fila",
    "Estados previstos: aguardando, chamado e em atendimento",
    "Possíveis estados registrados no escopo: transferido, concluído, desistente, cancelado e não compareceu",
    "A sequência de transições e suas regras aguardam homologação",
  ],
  actions: ["Filtrar demonstração", "Visualizar estados candidatos"],
  notice:
    "Protótipo apenas visual, com registros fictícios; não representa pacientes reais e não coleta nem salva dados. Prioridades, tempo de espera, vínculo profissional e regras de transição continuam candidatos à homologação institucional.",
};
