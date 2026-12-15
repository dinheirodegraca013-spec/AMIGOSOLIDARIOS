import type { PrototypeModule } from "../types";

export const m20: PrototypeModule = {
  id: "M20",
  name: "Benefícios e cestas básicas",
  group: "Programas e recursos",
  description:
    "Protótipo visual candidato para acompanhar solicitações de benefícios, sem decisão ou operação real.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "Solicitações",
    "Categorias de benefícios",
    "Lista de espera candidata",
    "Entregas e comprovação",
    "Fluxo candidato",
    "Definições pendentes",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0",
      note: "Somente exemplos visuais; nenhum dado de beneficiário",
    },
    {
      label: "Concessões",
      value: "—",
      note: "Não calculadas nem registradas pelo protótipo",
    },
    {
      label: "Reserva e baixa de estoque",
      value: "Desativada",
      note: "Reserva e baixa não são executadas",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Critérios e alçadas aguardam decisão institucional",
    },
  ],
  fields: [],
  columns: [
    { id: "request", label: "Solicitação demonstrativa" },
    { id: "category", label: "Benefício" },
    { id: "stage", label: "Etapa candidata" },
    { id: "control", label: "Controle demonstrativo" },
  ],
  records: [
    {
      id: "M20-demo-1",
      values: {
        request: "DEMO-20-001",
        category: "Cesta básica",
        stage: "Avaliação humana pendente",
        control: "Sem reserva ou decisão",
      },
    },
    {
      id: "M20-demo-2",
      values: {
        request: "DEMO-20-002",
        category: "Kit de higiene",
        stage: "Lista de espera — exemplo",
        control: "Prioridade não definida",
      },
    },
    {
      id: "M20-demo-3",
      values: {
        request: "DEMO-20-003",
        category: "Material escolar",
        stage: "Agendamento — cenário visual",
        control: "Sem vínculo com estoque",
      },
    },
    {
      id: "M20-demo-4",
      values: {
        request: "DEMO-20-004",
        category: "Fraldas",
        stage: "Entrega parcial — cenário visual",
        control: "Sem entrega ou comprovante real",
      },
    },
  ],
  flow: [
    "Registrar solicitação vinculada ao beneficiário, sem criar cadastro duplicado (operação não habilitada).",
    "Avaliar com critérios objetivos versionados e evidências mínimas; ambos aguardam homologação institucional.",
    "Registrar decisão humana explicável; avaliador, aprovador e entregador devem ser segregados quando exigido.",
    "Verificar duplicidade, disponibilidade e reserva transacional no M21 antes de qualquer concessão; integração desativada.",
    "Agendar retirada/entrega segundo regras e prioridade ainda pendentes.",
    "Registrar quantidade, horário, responsável, origem do recurso e comprovante; entrega parcial exige controle candidato.",
    "Tratar não retirada, devolução ou cancelamento preservando histórico; sem transição real neste protótipo.",
    "Encerrar somente após conciliar decisão, reserva, entrega e estoque; nenhuma baixa é realizada.",
  ],
  actions: [
    "Visualizar etapas candidatas",
    "Revisar categorias previstas",
    "Consultar controles de entrega",
  ],
  notice:
    "Protótipo visual com dados fictícios. Não coleta nem persiste dados, não avalia elegibilidade, não aprova, reserva ou entrega benefícios. Critérios objetivos, evidências, períodos, prioridades, alçadas, revisão/recurso e integração com estoque dependem da homologação institucional (D00-07). Nenhum critério político ou inferência de perfil é permitido.",
};
