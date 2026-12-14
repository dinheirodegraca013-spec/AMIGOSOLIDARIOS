import type { PrototypeModule } from "../types";

export const m33: PrototypeModule = {
  id: "M33",
  name: "Automações e notificações",
  group: "Administração e inteligência",
  description:
    "Protótipo visual de notificações internas. Os cenários abaixo são fictícios e não acionam fluxos reais.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Caixa interna demonstrativa",
    "Nova simulação",
    "Histórico simulado",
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
        "Solicitação demonstrativa sem responsável",
        "Falha técnica simulada",
        "Evento interno genérico",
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
  ],
  columns: [
    { id: "title", label: "Notificação demonstrativa" },
    { id: "event", label: "Evento fictício" },
    { id: "status", label: "Estado da prévia" },
    { id: "recipient", label: "Destinatário" },
  ],
  records: [
    {
      id: "M33-demo-1",
      values: {
        title: "Solicitação demonstrativa sem responsável",
        event: "Evento sintético",
        status: "Prévia não enviada",
        recipient: "Não definido",
      },
    },
    {
      id: "M33-demo-2",
      values: {
        title: "Falha técnica simulada",
        event: "Evento sintético",
        status: "Prévia não enviada",
        recipient: "Não definido",
      },
    },
    {
      id: "M33-demo-3",
      values: {
        title: "Evento interno genérico",
        event: "Evento sintético",
        status: "Aguardando homologação",
        recipient: "Não definido",
      },
    },
  ],
  flow: [
    "Selecionar um cenário inteiramente fictício",
    "Exibir somente metadados mínimos na prévia",
    "Não escolher nem inferir destinatários ou permissões",
    "Não persistir, enviar ou repetir notificações",
    "Aguardar homologação dos gatilhos e dos destinatários",
  ],
  actions: ["Pré-visualizar cenário", "Filtrar simulações"],
  notice:
    "Demonstração visual somente: os botões não enviam notificações, os estados são fictícios e nada é persistido. Gatilhos, destinatários, preferências, retenção e permissões aguardam homologação. Comunicação externa permanece desativada.",
};
