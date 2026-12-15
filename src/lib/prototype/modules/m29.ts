import type { PrototypeModule } from "../types";

export const m29: PrototypeModule = {
  id: "M29",
  name: "Documentos",
  group: "Administração e inteligência",
  description:
    "Protótipo visual para revisar metadados candidatos de documentos, sem anexar ou armazenar arquivos.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Catálogo demonstrativo",
    "Revisão pendente",
    "Validade e versões",
    "Auditoria demonstrativa",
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
      note: "Sem upload, Storage ou persistência",
    },
    {
      label: "Classificação e acesso",
      value: "Candidatos",
      note: "Dependem de homologação D00-21",
    },
    {
      label: "Retenção e exposição",
      value: "Não definidos",
      note: "Nenhum prazo ou URL é aplicado pelo protótipo",
    },
  ],
  fields: [
    {
      id: "documentType",
      label: "Tipo documental candidato",
      kind: "select",
      options: [
        "Termo administrativo — exemplo",
        "Autorização administrativa — exemplo",
        "Declaração — exemplo",
        "Certificado — exemplo",
        "Comprovante — exemplo",
        "Contrato — exemplo",
        "Documento patrimonial — exemplo",
      ],
      proposed: true,
    },
    {
      id: "documentLabel",
      label: "Título demonstrativo (sem nome de pessoa ou conteúdo)",
      kind: "text",
      placeholder: "Ex.: Termo de exemplo 01",
      proposed: true,
    },
    {
      id: "referenceModule",
      label: "Módulo de referência (simulado)",
      kind: "select",
      options: ["Módulo demonstrativo A", "Módulo demonstrativo B"],
      proposed: true,
    },
    {
      id: "scope",
      label: "Escopo de unidade (fictício)",
      kind: "text",
      placeholder: "UNIDADE-SINTÉTICA-A",
      proposed: true,
    },
    {
      id: "classification",
      label: "Classificação de acesso (não homologada)",
      kind: "select",
      options: ["A definir pela instituição"],
      proposed: true,
    },
    {
      id: "validity",
      label: "Validade (campo candidato)",
      kind: "date",
      proposed: true,
    },
    {
      id: "version",
      label: "Revisão demonstrativa",
      kind: "select",
      options: ["Rascunho — exemplo", "Revisão 01 — exemplo"],
      proposed: true,
    },
    {
      id: "reviewState",
      label: "Estado da revisão institucional",
      kind: "select",
      options: ["Pendente de definição", "Pendente de aprovação institucional"],
      proposed: true,
    },
  ],
  columns: [
    {
      id: "title",
      label: "Título sintético",
    },
    {
      id: "documentType",
      label: "Tipo (candidato)",
    },
    {
      id: "scope",
      label: "Escopo fictício",
    },
    {
      id: "review",
      label: "Revisão",
    },
    {
      id: "status",
      label: "Estado demonstrativo",
    },
    {
      id: "retention",
      label: "Retenção",
    },
  ],
  records: [
    {
      id: "M29-demo-1",
      values: {
        title: "Termo administrativo — exemplo",
        documentType: "Candidato",
        scope: "UNIDADE-SINTÉTICA-A",
        review: "Rascunho — exemplo",
        status: "Revisão institucional pendente",
        retention: "Não definida",
      },
    },
    {
      id: "M29-demo-2",
      values: {
        title: "Documento patrimonial — exemplo",
        documentType: "Candidato",
        scope: "UNIDADE-SINTÉTICA-B",
        review: "Revisão 01 — exemplo",
        status: "Classificação pendente",
        retention: "Não definida",
      },
    },
  ],
  flow: [
    "Selecionar um registro demonstrativo sem abrir ou anexar qualquer arquivo",
    "Revisar título e tipo candidatos; não incluir dados pessoais, identificadores ou conteúdo documental",
    "Confirmar em processo institucional a finalidade, os perfis autorizados, o escopo de unidade e a classificação",
    "Homologar versão, retenção e descarte antes de definir armazenamento ou exposição",
    "Manter upload, visualização, download, Storage e persistência desativados até D00-21 e gate 14B",
  ],
  actions: [
    "Filtrar catálogo demonstrativo",
    "Pré-visualizar metadados sintéticos",
    "Revisar pendências institucionais",
  ],
  notice:
    "Protótipo visual com metadados sintéticos; não abre nem recebe arquivos. Campos e tipos são candidatos. Finalidade, responsáveis, perfis autorizados, escopo, classificação, versão, retenção/descarte, assinaturas, armazenamento e exposição/cache dependem de homologação institucional (D00-21, gate 14B). Não insira dados pessoais nem conteúdo documental.",
};
