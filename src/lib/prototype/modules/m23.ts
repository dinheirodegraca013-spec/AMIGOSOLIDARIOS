import type { PrototypeModule } from "../types";

export const m23: PrototypeModule = {
  id: "M23",
  name: "Cursos e educação",
  group: "Programas e recursos",
  description:
    "Protótipo visual para revisar catálogo, planejamento de turmas e gates educacionais. Não representa cursos ofertados nem recebe dados de estudantes.",
  maturity: "proposed",
  screens: [
    "Visão geral — dados fictícios",
    "Catálogo de cursos — proposta",
    "Planejamento de turma — proposta",
    "Matrículas — indisponível até homologação",
    "Frequência e certificados — indisponíveis",
    "Privacidade e decisões pendentes",
  ],
  metrics: [
    {
      label: "Exemplos de catálogo",
      value: "02",
      note: "Nomes ilustrativos; não são cursos ofertados",
    },
    {
      label: "Turmas reais",
      value: "0",
      note: "Calendário, capacidade e responsabilidades não configurados",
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
      label: "Área temática (proposta)",
      kind: "select",
      options: [
        "Formação digital (exemplo)",
        "Preparação profissional (exemplo)",
        "Outra área (exemplo)",
      ],
      proposed: true,
    },
    {
      id: "courseFormat",
      label: "Formato pretendido (proposta)",
      kind: "select",
      options: ["Presencial (exemplo)", "Remoto (exemplo)", "A definir"],
      proposed: true,
    },
    {
      id: "workload",
      label: "Carga horária estimada (proposta)",
      kind: "number",
      placeholder: "Somente planejamento fictício",
      proposed: true,
    },
    {
      id: "capacity",
      label: "Capacidade planejada (proposta)",
      kind: "number",
      placeholder: "Sem vagas reais ou matrícula",
      proposed: true,
    },
    {
      id: "learningObjectives",
      label: "Objetivos de aprendizagem (proposta)",
      kind: "textarea",
      placeholder: "Não inclua nomes ou dados de estudantes",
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
        course: "Introdução digital — exemplo fictício",
        stage: "Rascunho de catálogo, sem turma",
        governance: "Proposta; sem oferta aprovada",
      },
    },
    {
      id: "M23-course-demo-2",
      values: {
        course: "Preparação profissional — exemplo fictício",
        stage: "Ideia ilustrativa, sem calendário",
        governance: "Proposta; sem oferta aprovada",
      },
    },
  ],
  flow: [
    "Rascunhar a descrição, área temática, formato, carga horária e capacidade — somente valores fictícios no navegador",
    "Revisar e aprovar a proposta de curso antes de anunciar qualquer oferta institucional",
    "Planejar turma, calendário, local, capacidade e equipe somente após definir responsáveis e critérios de aceite",
    "Definir coleta mínima, base e finalidade dos dados dos participantes; não usar dados pessoais neste protótipo",
    "Homologar salvaguardas para crianças e adolescentes antes de qualquer matrícula ou registro de frequência",
    "Validar presença, conclusão e critérios de certificado; emissão e envio permanecem desativados",
    "Liberar operação somente após aprovação institucional, privacidade, controle de acesso e testes integrados",
  ],
  actions: [
    "Pré-visualizar proposta de catálogo",
    "Revisar planejamento de turma",
    "Consultar gates de matrícula e frequência",
  ],
  notice:
    "Protótipo exclusivamente demonstrativo; não representa oferta vigente e não coleta nem persiste dados. Catálogo e planejamento são propostas. Matrícula, dados de estudantes ou menores, frequência, avaliação, certificados e notificações não estão implementados. Não há API, banco ou upload conectado. O gate depende das decisões D00-03, D00-04, D00-11 e D00-16, além da homologação de público, calendário, equipe, salvaguardas e critérios educacionais.",
};
