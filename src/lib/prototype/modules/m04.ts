import type { PrototypeModule } from "../types";

export const m04: PrototypeModule = {
  id: "M04",
  name: "Origens e indicações",
  group: "Fundação e cadastros",
  description:
    "Protótipo para registrar de onde a pessoa chegou à instituição, separado do canal usado no contato.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Origens recebidas",
    "Canais de contato (separados)",
    "Nova simulação",
    "Histórico demonstrativo",
  ],
  metrics: [
    {
      label: "Registros reais",
      value: "0",
      note: "A tela usa somente exemplos fictícios",
    },
    {
      label: "Origem e canal",
      value: "Separados",
      note: "Um valor não será inferido do outro",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Catálogo e vínculo dos eventos aguardam validação",
    },
  ],
  fields: [
    {
      id: "beneficiaryId",
      label: "Identificador central do beneficiário (M03)",
      kind: "text",
      placeholder: "Exemplo: BEN-DEMO-001",
      proposed: true,
    },
    {
      id: "originEvent",
      label: "Contexto do registro de origem",
      kind: "select",
      options: [
        "Primeiro contato",
        "Visita",
        "Solicitação",
        "Encaminhamento recebido",
      ],
      proposed: true,
    },
    {
      id: "origin",
      label: "Como a pessoa chegou à instituição? (origem/indicação)",
      kind: "select",
      options: [
        "Indicação de amigos",
        "Indicação de familiares",
        "Indicação de beneficiários",
        "Procura espontânea",
        "Redes sociais",
        "Google",
        "WhatsApp",
        "Divulgação impressa",
        "Eventos",
        "Escolas",
        "Unidades de saúde",
        "CRAS",
        "CREAS",
        "Instituições parceiras",
        "Outros",
        "Não informado",
      ],
      proposed: true,
    },
    {
      id: "contactChannel",
      label: "Canal usado no contato (dimensão separada)",
      kind: "text",
      placeholder: "Catálogo de canais pendente de homologação",
      proposed: true,
    },
  ],
  columns: [
    { id: "beneficiary", label: "Cadastro central" },
    { id: "originEvent", label: "Contexto" },
    { id: "origin", label: "Origem/indicação" },
    { id: "contactChannel", label: "Canal" },
    { id: "status", label: "Situação" },
  ],
  records: [
    {
      id: "M04-demo-1",
      values: {
        beneficiary: "BEN-DEMO-001",
        originEvent: "Primeiro contato",
        origin: "Procura espontânea",
        contactChannel: "Não informado",
        status: "Exemplo fictício",
      },
    },
    {
      id: "M04-demo-2",
      values: {
        beneficiary: "BEN-DEMO-001",
        originEvent: "Encaminhamento recebido",
        origin: "Instituições parceiras",
        contactChannel: "Não informado",
        status: "Exemplo fictício",
      },
    },
  ],
  flow: [
    "Localizar o cadastro central existente do beneficiário (M03).",
    "Escolher o contexto: primeiro contato, visita, solicitação ou encaminhamento recebido.",
    "Registrar a origem/indicação e o canal em campos distintos; não deduzir um pelo outro.",
    "Manter o histórico demonstrativo. A tela não envia nem persiste dados.",
  ],
  actions: [
    "Nova simulação",
    "Filtrar por contexto ou origem",
    "Ver histórico demonstrativo",
  ],
  notice:
    "Protótipo local com dados fictícios; não coleta nem armazena dados pessoais. Catálogo, vínculo canônico e acessos ainda dependem de homologação. Origem/indicação não determina prioridade, concessão de benefício ou finalidade política. Este módulo trata de origem recebida; encaminhamentos expedidos pertencem ao M08.",
};
