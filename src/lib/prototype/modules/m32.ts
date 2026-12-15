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
  "Aviso de alteração operacional",
  "Lembrete de atendimento",
] as const;

const templates = [
  "Lembrete demonstrativo — sem pessoa, data ou endereço real",
  "Atualização de protocolo demonstrativo — sem conteúdo pessoal",
  "Aviso institucional demonstrativo — texto neutro",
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
    "Finalidades e canais candidatos",
    "Modelos demonstrativos",
    "Fila local — não enviada",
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
      label: "Destinatários reais",
      value: "Nenhum",
      note: "A demonstração não consulta nem mantém destinatários",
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
      label: "Referência demonstrativa do fluxo de origem",
      kind: "text",
      placeholder: "Ex.: DEMO-001 — não informe protocolos reais",
      required: true,
    },
    {
      id: "templatePreview",
      label: "Modelo de conteúdo (somente prévia)",
      kind: "select",
      options: templates,
      required: true,
      proposed: true,
    },
    {
      id: "recipientPreview",
      label: "Destinatário",
      kind: "select",
      options: ["Nenhum — envio desativado"],
      required: true,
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
    { id: "recipient", label: "Destinatário" },
    { id: "content", label: "Conteúdo" },
    { id: "status", label: "Situação" },
    { id: "updatedAt", label: "Atualização" },
  ],
  records: [
    {
      id: "M32-demo-1",
      values: {
        purpose: "Confirmação de agendamento",
        channel: "E-mail — candidato",
        recipient: "Nenhum destinatário",
        content: "Modelo fictício; sem dados pessoais",
        status: "Prévia local; não enviada",
        updatedAt: "—",
      },
    },
    {
      id: "M32-demo-2",
      values: {
        purpose: "Retorno de protocolo",
        channel: "Notificação interna — candidata",
        recipient: "Nenhum destinatário",
        content: "Modelo fictício; sem dados pessoais",
        status: "Pendente de homologação",
        updatedAt: "—",
      },
    },
    {
      id: "M32-demo-3",
      values: {
        purpose: "Aviso de benefício",
        channel: "WhatsApp Business — candidato",
        recipient: "Nenhum destinatário",
        content: "Conteúdo não composto nem transmitido",
        status: "Canal externo bloqueado",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Revisar a finalidade e o serviço de origem; ambos continuam candidatos",
    "Selecionar um modelo neutro apenas para visualizar a interface",
    "A referência deve ser fictícia; o protótipo não procura nem carrega destinatários",
    "A prévia não cria fila de envio, agendamento ou registro persistente",
    "Notificações internas e canais externos permanecem desativados",
    "Antes de uso real, homologar finalidade, base legal, conteúdo, canal, destinatário, retenção, opt-out e supervisão",
  ],
  actions: [
    "Pré-visualizar modelo fictício",
    "Revisar finalidade e canal candidatos",
    "Consultar gate institucional",
  ],
  notice:
    "Protótipo demonstrativo: não compõe mensagem livre, não consulta pessoas, não cria fila, não agenda nem envia comunicação. Nenhum provedor está conectado e os dados não persistem. Finalidades, modelos, canais, consentimento/base legal, destinatários, retenção, opt-out e supervisão aguardam homologação institucional e o gate da Parte 15.",
};
