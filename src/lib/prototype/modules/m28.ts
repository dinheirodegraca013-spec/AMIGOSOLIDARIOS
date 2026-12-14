import type { PrototypeModule } from "../types";

export const m28: PrototypeModule = {
  id: "M28",
  name: "Financeiro",
  group: "Administração e inteligência",
  description:
    "Protótipo visual da estrutura financeira gerencial, ainda sem operações habilitadas.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "Receitas",
    "Despesas",
    "Conciliação",
    "Prestação de contas",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "Nenhum",
      note: "O protótipo não carrega nem registra valores financeiros",
    },
    {
      label: "Operações",
      value: "Desativadas",
      note: "Sem lançamentos, pagamentos ou recebimentos",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Aguardando aprovação institucional do D00-20",
    },
  ],
  fields: [],
  columns: [
    { id: "type", label: "Área" },
    { id: "status", label: "Situação" },
  ],
  records: [
    {
      id: "M28-demo-receitas",
      values: { type: "Receitas", status: "Estrutura demonstrativa" },
    },
    {
      id: "M28-demo-despesas",
      values: { type: "Despesas", status: "Estrutura demonstrativa" },
    },
    {
      id: "M28-demo-conciliacao",
      values: { type: "Conciliação", status: "Bloqueada até homologação" },
    },
    {
      id: "M28-demo-prestacao",
      values: {
        type: "Prestação de contas",
        status: "Bloqueada até homologação",
      },
    },
  ],
  flow: [
    "Homologar categorias, fontes, fundos e centros de custo",
    "Aprovar moeda, precisão, datas e critérios de competência",
    "Designar responsáveis e aprovar alçadas e segregação de funções",
    "Definir conciliação, evidências, ajustes e fechamento",
    "Validar os testes e a fronteira entre relatórios gerenciais e obrigações oficiais",
  ],
  actions: ["Visualizar estrutura demonstrativa"],
  notice:
    "Protótipo não operacional: não aceita lançamentos, não executa pagamentos e não persiste dados. Habilitação depende da homologação institucional do D00-20 e dos controles de acesso aplicáveis.",
};
