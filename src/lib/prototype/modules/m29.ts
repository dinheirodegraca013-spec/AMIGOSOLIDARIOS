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
    "Metadados candidatos",
    "Fluxo demonstrativo",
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
        "Termo (exemplo)",
        "Autorização (exemplo)",
        "Declaração (exemplo)",
        "Certificado (exemplo)",
        "Comprovante (exemplo)",
        "Contrato (exemplo)",
        "Documento patrimonial (exemplo)",
      ],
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
      label: "Versão de demonstração",
      kind: "text",
      placeholder: "RASCUNHO-01",
      proposed: true,
    },
  ],
  columns: [
    {
      id: "title",
      label: "Registro fictício",
    },
    {
      id: "status",
      label: "Definição institucional",
    },
    {
      id: "updatedAt",
      label: "Versão demonstrativa",
    },
  ],
  records: [
    {
      id: "M29-demo-1",
      values: {
        title: "Documento sintético A",
        status: "Classificação pendente",
        updatedAt: "RASCUNHO-01",
      },
    },
    {
      id: "M29-demo-2",
      values: {
        title: "Documento sintético B",
        status: "Retenção pendente",
        updatedAt: "RASCUNHO-01",
      },
    },
  ],
  flow: [
    "Consultar somente exemplos sintéticos",
    "Revisar tipo e metadados candidatos sem incluir nome, identificador ou conteúdo de arquivo",
    "Definir institucionalmente classificação, escopo, retenção e exposição antes de qualquer integração",
    "Manter upload, download, Storage e persistência desativados até a homologação D00-21 e o gate 14B",
  ],
  actions: ["Visualizar catálogo demonstrativo", "Filtrar registros fictícios"],
  notice:
    "Protótipo somente visual, sem upload, anexos, Storage, downloads ou persistência. Campos e classificações são candidatos; finalidade, responsáveis, acesso, retenção/descarte, assinaturas, bucket e janela de exposição/cache dependem de homologação institucional (D00-21, gate 14B). Não insira dados pessoais nem conteúdo documental.",
};
