import type { PrototypeModule } from "../types";

export const m37: PrototypeModule = {
  id: "M37",
  name: "Equipamentos hospitalares e assistivos",
  group: "Propostas SIGS 2.2",
  description:
    "Protótipo visual local para solicitações F08 e proposta de controle de equipamentos. Não executa movimentações.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Solicitação F08",
    "Inventário demonstrativo",
    "Fluxo candidato",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Nenhum dado real é carregado",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Protótipo local no navegador",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [
    {
      id: "registrationDate",
      label: "Data do cadastro (automática)",
      kind: "date",
      placeholder: "Gerada pelo sistema quando habilitado",
    },
    {
      id: "referral",
      label: "Indicação",
      kind: "text",
      placeholder: "Campo recebido no formulário F08",
    },
    {
      id: "fullName",
      label: "Nome do beneficiário",
      kind: "text",
      placeholder: "Identidade central do CRM; não duplicar na solicitação",
    },
    {
      id: "address",
      label: "Endereço",
      kind: "text",
    },
    {
      id: "phone",
      label: "Telefone",
      kind: "text",
    },
    {
      id: "equipmentRequested",
      label: "Equipamento solicitado",
      kind: "text",
      placeholder: "Campo recebido no formulário F08",
    },
    {
      id: "inventoryCode",
      label: "Código patrimonial",
      kind: "text",
      proposed: true,
      placeholder: "Campo candidato; sem cadastro operacional",
    },
    {
      id: "equipmentCondition",
      label: "Condição do equipamento",
      kind: "select",
      proposed: true,
      placeholder: "Estados dependem da homologação D00-28",
    },
    {
      id: "equipmentStatus",
      label: "Situação do item",
      kind: "select",
      proposed: true,
      placeholder: "Exibição demonstrativa; nenhuma transição é executada",
    },
    {
      id: "responsible",
      label: "Responsável pela análise",
      kind: "text",
      proposed: true,
      placeholder: "Papel e alçada aguardam homologação",
    },
  ],
  columns: [
    {
      id: "equipment",
      label: "Equipamento (fictício)",
    },
    {
      id: "condition",
      label: "Condição (candidata)",
    },
    {
      id: "status",
      label: "Situação demonstrativa",
    },
    {
      id: "updatedAt",
      label: "Atualização",
    },
  ],
  records: [
    {
      id: "M37-demo-1",
      values: {
        equipment: "Cadeira de rodas (exemplo fictício)",
        condition: "Pendente de definição",
        status: "Simulação — indisponível para operação",
        updatedAt: "—",
      },
    },
    {
      id: "M37-demo-2",
      values: {
        equipment: "Andador (exemplo fictício)",
        condition: "Pendente de definição",
        status: "Simulação — indisponível para operação",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Solicitação de equipamento no F08 — campos recebidos da equipe; sem envio operacional neste protótipo.",
    "Análise administrativa — responsável, alçada e critérios aguardam homologação.",
    "Consulta de disponibilidade — apenas cenário fictício; não reserva nem altera estoque.",
    "Inventário, entrega, empréstimo, devolução, higienização e manutenção — propostas dependentes de D00-28; ações desativadas.",
  ],
  actions: ["Pré-visualizar F08", "Consultar inventário demonstrativo"],
  notice:
    "M37 é uma proposta do SIGS 2.2. F08 apresenta somente os campos recebidos da equipe. Inventário e movimentações são candidatos pendentes de D00-28; dados fictícios, sem API, persistência, reserva, entrega ou transições reais.",
};
