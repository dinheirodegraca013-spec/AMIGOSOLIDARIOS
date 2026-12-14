import type { PrototypeModule } from "../types";

export const m23: PrototypeModule = {
  id: "M23",
  name: "Cursos e educação",
  group: "Programas e recursos",
  description:
    "Protótipo visual do catálogo de cursos e turmas. Os exemplos não representam oferta real.",
  maturity: "proposed",
  screens: [
    "Visão geral — dados fictícios",
    "Catálogo de cursos — proposta",
    "Turmas — estrutura pendente",
    "Matrículas — indisponível até homologação",
    "Privacidade e decisões pendentes",
  ],
  metrics: [
    {
      label: "Cursos de demonstração",
      value: "02",
      note: "Exemplos fictícios, sem oferta institucional",
    },
    {
      label: "Turmas operacionais",
      value: "0",
      note: "Calendário, capacidade e responsáveis aguardam homologação",
    },
    {
      label: "Integração",
      value: "Desativada",
      note: "Sem API, persistência ou envio de dados",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional e matrículas permanecem bloqueados",
    },
  ],
  fields: [
    {
      id: "courseName",
      label: "Nome do curso (proposta)",
      kind: "text",
      placeholder: "Ex.: Oficina demonstrativa",
      proposed: true,
    },
    {
      id: "courseDescription",
      label: "Apresentação do curso (proposta)",
      kind: "textarea",
      placeholder: "Descrição ilustrativa, sem dados pessoais",
      proposed: true,
    },
    {
      id: "courseCategory",
      label: "Categoria (proposta)",
      kind: "select",
      options: ["Categoria demonstrativa"],
      proposed: true,
    },
  ],
  columns: [
    {
      id: "course",
      label: "Curso fictício",
    },
    {
      id: "stage",
      label: "Etapa da proposta",
    },
    {
      id: "governance",
      label: "Governança",
    },
  ],
  records: [
    {
      id: "M23-course-demo-1",
      values: {
        course: "Oficina demonstrativa A",
        stage: "Exemplo visual",
        governance: "Não homologado",
      },
    },
    {
      id: "M23-course-demo-2",
      values: {
        course: "Curso demonstrativo B",
        stage: "Exemplo visual",
        governance: "Não homologado",
      },
    },
  ],
  flow: [
    "Propor curso e turma — somente demonstração local",
    "Homologar campos, público, calendário, capacidade e responsabilidades",
    "Definir proteção de menores, matrícula, frequência e certificação",
    "Liberar operação somente após revisão institucional e de privacidade",
  ],
  actions: [
    "Visualizar catálogo demonstrativo",
    "Consultar decisões pendentes",
  ],
  notice:
    "Protótipo visual local com dados fictícios; não coleta nem salva informações. Não contém cadastro de estudantes, dados de menores, matrícula, frequência, avaliação ou certificado, nem integração com API/banco. O gate depende das decisões D00-03, D00-04, D00-11 e D00-16 sobre escopo, privacidade, campos e regras operacionais.",
};
