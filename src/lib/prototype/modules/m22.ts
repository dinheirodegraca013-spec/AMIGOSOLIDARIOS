import type { PrototypeModule } from "../types";

export const m22: PrototypeModule = {
  id: "M22",
  name: "Doações e parceiros",
  group: "Programas e recursos",
  description:
    "Demonstração da jornada candidata de doações e parcerias: proposta, análise institucional e eventual integração com estoque. Não registra compromissos, recebimentos ou pagamentos.",
  maturity: "proposed",
  screens: [
    "Resumo demonstrativo",
    "Doadores e parceiros — candidato",
    "Propostas de contribuição — candidato",
    "Recebimento e estoque — depende de M21",
    "Destinação e histórico — candidato",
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
        destination: "Estoque demonstrativo — não lançado",
        status: "Proposta fictícia; não recebida",
        updatedAt: "—",
      },
    },
    {
      id: "M22-demo-2",
      values: {
        reference: "Parceiro demonstrativo B",
        contributionType: "Projeto em parceria — exemplo",
        destination: "Não definida",
        status: "Análise institucional pendente",
        updatedAt: "—",
      },
    },
    {
      id: "M22-demo-3",
      values: {
        reference: "Doador demonstrativo C",
        contributionType: "Financeira — exemplo desativado",
        destination: "Não definida",
        status: "Sem recebimento ou lançamento financeiro",
        updatedAt: "—",
      },
    },
  ],
  flow: [
    "Registrar uma proposta usando somente uma referência e valores fictícios; este protótipo não coleta contato real.",
    "A equipe institucional revisaria finalidade, condições e autorização de contato; critérios e alçadas ainda dependem de homologação.",
    "Aceite, termo, recorrência e compromisso não são formalizados nesta demonstração.",
    "Se a contribuição for material, recebimento, conferência, quantidade/unidade, estoque e destinação dependem do fluxo aprovado e da integração com M21.",
    "Contribuições financeiras, recibos, pagamentos e escrituração permanecem desativados até definição e gate de M28.",
    "O histórico institucional deverá preservar autoria e alterações; regras de retenção e acesso ainda precisam de aprovação.",
  ],
  actions: [
    "Filtrar propostas demonstrativas",
    "Revisar condições candidatas",
    "Consultar recebimento — bloqueado até M21",
    "Consultar financeiro — bloqueado até M28",
  ],
  notice:
    "Protótipo demonstrativo, sem API, persistência, anexos, envio, transferência ou compromisso real. Use somente dados sintéticos; não informe nomes, contatos, documentos, valores reais nem dados de beneficiários. Recebimentos materiais dependem de M21 e operações financeiras de M28. Campos, papéis, critérios de aceite, termos e retenção são candidatos sujeitos à homologação; doadores e parceiros não recebem login nem acesso a dados de beneficiários.",
};
