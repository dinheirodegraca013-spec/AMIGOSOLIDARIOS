import type { PrototypeModule } from "../types";

export const m22: PrototypeModule = {
  id: "M22",
  name: "Doações e parceiros",
  group: "Programas e recursos",
  description:
    "Protótipo visual para organizar propostas de doações e parcerias. Não registra compromissos, recebimentos ou pagamentos.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Doadores e parceiros (proposta)",
    "Contribuições (proposta)",
    "Destinação e histórico (proposta)",
  ],
  metrics: [
    {
      label: "Registros reais",
      value: "0",
      note: "Nenhum dado real é carregado ou salvo",
    },
    {
      label: "Recebimentos",
      value: "Desativados",
      note: "A integração material depende do aceite de M21",
    },
    {
      label: "Financeiro",
      value: "Desativado",
      note: "Escrituração e recibos dependem do gate M28",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [
    {
      id: "contributorKind",
      label: "Tipo de cadastro",
      kind: "select",
      options: ["Pessoa física (proposta)", "Pessoa jurídica (proposta)"],
      proposed: true,
    },
    {
      id: "contributorReference",
      label: "Referência fictícia do doador/parceiro",
      kind: "text",
      placeholder: "Ex.: Organização demonstrativa A",
      proposed: true,
    },
    {
      id: "contactAuthorization",
      label: "Autorização para contato",
      kind: "select",
      options: ["Não configurada", "Pendente de validação"],
      proposed: true,
    },
    {
      id: "contributionType",
      label: "Tipo de contribuição",
      kind: "select",
      options: ["Material", "Financeira", "Projeto em parceria"],
      proposed: true,
    },
    {
      id: "contributionDescription",
      label: "Descrição demonstrativa",
      kind: "text",
      placeholder: "Use apenas uma descrição fictícia",
      proposed: true,
    },
    {
      id: "quantity",
      label: "Quantidade (unidade ainda depende de homologação)",
      kind: "number",
      placeholder: "Somente valor de exemplo",
      proposed: true,
    },
    {
      id: "estimatedValue",
      label: "Valor informativo (não representa compromisso financeiro)",
      kind: "number",
      placeholder: "Somente valor fictício; nenhum pagamento será iniciado",
      proposed: true,
    },
    {
      id: "destination",
      label: "Destinação pretendida",
      kind: "select",
      options: [
        "Não definida",
        "Projeto demonstrativo A",
        "Estoque demonstrativo (pendente de M21)",
      ],
      proposed: true,
    },
    {
      id: "recurrence",
      label: "Recorrência",
      kind: "select",
      options: ["Não definida", "Única (proposta)", "Recorrente (proposta)"],
      proposed: true,
    },
    {
      id: "restrictions",
      label: "Restrições ou condições (rascunho)",
      kind: "textarea",
      placeholder: "Texto fictício; não configura termo ou destinação aprovada",
      proposed: true,
    },
    {
      id: "agreementStatus",
      label: "Termo ou comprovante",
      kind: "select",
      options: [
        "Não anexado — anexos desativados",
        "Pendente de política aprovada",
      ],
      proposed: true,
    },
  ],
  columns: [
    { id: "reference", label: "Referência fictícia" },
    { id: "contributionType", label: "Tipo (proposta)" },
    { id: "destination", label: "Destinação pretendida" },
    { id: "status", label: "Situação demonstrativa" },
    { id: "updatedAt", label: "Data" },
  ],
  records: [
    {
      id: "M22-demo-1",
      values: {
        reference: "Organização demonstrativa A",
        contributionType: "Material — exemplo",
        destination: "Estoque demonstrativo",
        status: "Rascunho; não recebido",
        updatedAt: "—",
      },
    },
    {
      id: "M22-demo-2",
      values: {
        reference: "Parceiro demonstrativo B",
        contributionType: "Projeto em parceria — exemplo",
        destination: "Não definida",
        status: "Proposta não homologada",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Rascunho visual com referência fictícia",
    "Revisão institucional de contato, termos e restrições (proposta)",
    "Recebimento material somente após aceite e integração com M21",
    "Qualquer escrituração financeira permanece no gate de M28",
  ],
  actions: ["Filtrar exemplos", "Visualizar proposta fictícia"],
  notice:
    "Protótipo demonstrativo, sem API, persistência, anexos, envio, transferência ou compromisso real. Não insira nomes, contatos, documentos, dados financeiros ou informações de beneficiários. Campos e regras são candidatos sujeitos à homologação institucional; doadores e parceiros não recebem login nem acesso a dados de beneficiários.",
};
