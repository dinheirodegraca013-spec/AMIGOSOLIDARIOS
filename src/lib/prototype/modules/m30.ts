import type { PrototypeModule } from "../types";

export const m30: PrototypeModule = {
  id: "M30",
  name: "Ocorrências e incidentes",
  group: "Administração e inteligência",
  description:
    "Prévia visual de registros operacionais, sem abertura de ocorrência ou investigação.",
  maturity: "candidate",
  screens: [
    "Visão geral demonstrativa",
    "Registro — estrutura candidata",
    "Triagem e encaminhamento — bloqueados",
    "Acompanhamento e encerramento — bloqueados",
    "Homologação e controles",
  ],
  metrics: [
    {
      label: "Dados operacionais",
      value: "Indisponíveis",
      note: "Nenhuma ocorrência real é consultada",
    },
    {
      label: "Registro e investigação",
      value: "Desativados",
      note: "Não recebe relatos, cria protocolos ou atribui responsáveis",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Escopo, classificação, alçadas, acesso e retenção precisam de aprovação",
    },
  ],
  fields: [],
  columns: [
    {
      id: "scenario",
      label: "Cenário fictício",
    },
    {
      id: "step",
      label: "Etapa demonstrativa",
    },
    {
      id: "status",
      label: "Disponibilidade",
    },
  ],
  records: [
    {
      id: "M30-demo-process",
      values: {
        scenario: "Exercício de evacuação sem pessoa identificável",
        step: "Registro e triagem",
        status: "Somente estrutura; sem gravação",
      },
    },
    {
      id: "M30-demo-privacy",
      values: {
        scenario: "Simulação de falha em equipamento compartilhado",
        step: "Encaminhamento e acompanhamento",
        status: "Responsáveis e prazos não definidos",
      },
    },
    {
      id: "M30-demo-close",
      values: {
        scenario: "Simulação de incidente de privacidade",
        step: "Revisão e encerramento",
        status: "Acesso restrito e retenção pendentes",
      },
    },
  ],
  flow: [
    "Identificar a natureza do evento e confirmar se esta área está no escopo aprovado.",
    "Registrar somente os campos mínimos definidos e a origem do relato; formulário ainda indisponível.",
    "Aplicar classificação e severidade após homologar taxonomia, critérios e alçadas.",
    "Encaminhar apenas a responsável com vínculo e autorização compatíveis; atribuição não está habilitada.",
    "Acompanhar providências, evidências e prazos com trilha de auditoria aprovada.",
    "Revisar o resultado e encerrar conforme política de retenção e eventual contestação homologadas.",
  ],
  actions: [
    "Visualizar cenário sintético",
    "Revisar campos candidatos",
    "Consultar controles pendentes",
  ],
  notice:
    "Protótipo exclusivamente demonstrativo, sem API ou persistência. Não envie relatos reais nem inclua dados pessoais, clínicos, de denunciantes ou de pessoas envolvidas. Os cenários são sintéticos. Escopo do módulo, taxonomia, severidade, resposta, evidências, acesso, prazos, proteção contra retaliação e retenção dependem de decisão institucional; registro, investigação e atribuição seguem bloqueados.",
};
