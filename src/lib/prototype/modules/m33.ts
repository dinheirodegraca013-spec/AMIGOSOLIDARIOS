import type { PrototypeModule } from "../types";

export const m33: PrototypeModule = {
  id: "M33",
  name: "Automações e notificações",
  group: "Administração e inteligência",
  description:
    "Protótipo visual de notificações internas. Os cenários abaixo são fictícios e não acionam fluxos reais.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "Prévia de eventos internos",
    "Regras candidatas",
    "Histórico de simulações",
  ],
  metrics: [
    {
      label: "Cenários demonstrativos",
      value: "3",
      note: "Fixtures fictícias; não representam operação",
    },
    {
      label: "Canal externo",
      value: "Desativado",
      note: "Sem e-mail, SMS ou integração externa",
    },
    {
      label: "Destinatários",
      value: "Não definidos",
      note: "Sem atribuição automática ou acesso concedido",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [
    {
      id: "scenario",
      label: "Cenário fictício",
      kind: "select",
      required: true,
      options: [
        "Solicitação administrativa sem responsável (simulação)",
        "Mudança de etapa de solicitação (simulação)",
        "Indisponibilidade técnica genérica (simulação)",
      ],
      proposed: true,
    },
    {
      id: "channel",
      label: "Canal da prévia",
      kind: "select",
      required: true,
      options: ["Visualização local (sem envio)"],
      proposed: true,
    },
    {
      id: "messagePreview",
      label: "Texto de prévia (somente fictício)",
      kind: "textarea",
      placeholder: "Não informe nomes, contatos ou dados de beneficiários",
      proposed: true,
    },
  ],
  columns: [
    { id: "title", label: "Notificação demonstrativa" },
    { id: "event", label: "Gatilho candidato" },
    { id: "status", label: "Estado da prévia" },
    { id: "recipient", label: "Destino" },
  ],
  records: [
    {
      id: "M33-demo-1",
      values: {
        title: "Solicitação sem responsável (fictícia)",
        event: "A definir e homologar",
        status: "Prévia não enviada",
        recipient: "Nenhum destino configurado",
      },
    },
    {
      id: "M33-demo-2",
      values: {
        title: "Serviço interno indisponível (fictício)",
        event: "A definir e homologar",
        status: "Prévia não enviada",
        recipient: "Nenhum destino configurado",
      },
    },
    {
      id: "M33-demo-3",
      values: {
        title: "Mudança de etapa (fictícia)",
        event: "A definir e homologar",
        status: "Aguardando homologação",
        recipient: "Nenhum destino configurado",
      },
    },
  ],
  flow: [
    "Escolher um evento administrativo ou técnico fictício para a demonstração",
    "Revisar um texto de prévia sem nomes, contatos ou dados de beneficiários",
    "Gatilho, público-alvo e regra de deduplicação são decisões candidatas",
    "Não resolver destinatários por unidade, papel ou permissão nesta demonstração",
    "Não enviar, persistir, agendar, repetir nem registrar entrega de mensagens",
    "Homologar finalidade, canal, consentimento quando aplicável, retenção e auditoria antes de integrar",
  ],
  actions: ["Pré-visualizar evento fictício", "Revisar regras candidatas"],
  notice:
    "Demonstração exclusivamente visual e em memória. Não enviar mensagens internas ou externas. Gatilhos, finalidade, público-alvo, deduplicação, canal, preferências, retenção, auditoria e permissões aguardam homologação; e-mail, SMS, push e integrações externas permanecem desativados.",
};
