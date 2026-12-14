import type { PrototypeModule } from "../types";

const purposes = [
  "Confirmação de agendamento",
  "Lembrete",
  "Cancelamento",
  "Reagendamento",
  "Disponibilidade de vaga",
  "Confirmação de matrícula",
  "Aviso de benefício",
  "Solicitação de documentação",
  "Retorno de protocolo",
  "Pesquisa de satisfação",
] as const;

export const m32: PrototypeModule = {
  id: "M32",
  name: "Comunicação institucional",
  group: "Administração e inteligência",
  description:
    "Protótipo local para visualizar os controles candidatos de comunicação institucional. Não compõe nem envia mensagens.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Finalidades candidatas",
    "Nova simulação local",
    "Controles e gates",
  ],
  metrics: [
    {
      label: "Envios externos",
      value: "Desativados",
      note: "Nenhum e-mail, SMS ou WhatsApp é enviado",
    },
    {
      label: "Finalidades listadas",
      value: String(purposes.length),
      note: "Candidatas documentadas; ainda não homologadas",
    },
    {
      label: "Provedor",
      value: "Não configurado",
      note: "Integrações externas permanecem desligadas",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [
    {
      id: "purpose",
      label: "Finalidade candidata",
      kind: "select",
      options: purposes,
      required: true,
      proposed: true,
    },
    {
      id: "channel",
      label: "Canal candidato",
      kind: "select",
      options: ["Notificação interna", "E-mail", "SMS", "WhatsApp Business"],
      required: true,
      proposed: true,
    },
    {
      id: "sourceReference",
      label: "Referência sintética do fluxo de origem",
      kind: "text",
      placeholder: "Ex.: DEMO-001 — não informe identificadores reais",
      proposed: true,
    },
    {
      id: "authorizationState",
      label: "Estado do gate",
      kind: "select",
      options: [
        "Não verificado",
        "Aguardando homologação institucional",
        "Bloqueado para envio externo",
      ],
      required: true,
      proposed: true,
    },
  ],
  columns: [
    { id: "purpose", label: "Finalidade candidata" },
    { id: "channel", label: "Canal" },
    { id: "status", label: "Situação" },
    { id: "updatedAt", label: "Atualização" },
  ],
  records: [
    {
      id: "M32-demo-1",
      values: {
        purpose: "Confirmação de agendamento",
        channel: "Não definido",
        status: "Pendente de homologação",
        updatedAt: "—",
      },
    },
    {
      id: "M32-demo-2",
      values: {
        purpose: "Retorno de protocolo",
        channel: "Não definido",
        status: "Somente visualização local",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Selecionar uma finalidade candidata documentada",
    "Escolher um canal apenas para visualização local",
    "Usar somente referência sintética, sem pessoa ou destinatário real",
    "Revisar a indicação de que o envio está bloqueado",
    "Aguardar homologação de finalidade, base legal, canal, retenção, destinatário e supervisão",
  ],
  actions: ["Simular prévia local", "Revisar controles candidatos"],
  notice:
    "Protótipo demonstrativo: interações não enviam mensagens, não acessam provedores e não persistem dados. Finalidades, canais, conteúdo, destinatários e retenção seguem candidatos; comunicação externa depende de homologação institucional e do gate da Parte 15.",
};
