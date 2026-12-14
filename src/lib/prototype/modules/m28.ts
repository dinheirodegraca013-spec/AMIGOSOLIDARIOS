import type { PrototypeModule } from "../types";

export const m28: PrototypeModule = {
  id: "M28",
  name: "Financeiro",
  group: "Administração e inteligência",
  description:
    "Protótipo visual da estrutura financeira gerencial, ainda sem operações habilitadas.",
  maturity: "proposed",
  screens: [
    "Visão geral demonstrativa",
    "Receitas — fontes e recursos",
    "Despesas — solicitações e comprovantes",
    "Conciliação — pendências",
    "Centros de custo e projetos",
    "Prestação de contas — ciclos",
    "Fechamento — bloqueado",
  ],
  metrics: [
    {
      label: "Dados reais",
      value: "0 registros",
      note: "Nenhum lançamento ou valor financeiro real é carregado",
    },
    {
      label: "Lançamentos e pagamentos",
      value: "Bloqueados",
      note: "Ações não alteram contas, saldos ou sistemas externos",
    },
    {
      label: "Controles financeiros",
      value: "Pendentes",
      note: "D00-20, alçadas e segregação de funções sem homologação",
    },
  ],
  fields: [],
  columns: [
    { id: "type", label: "Área demonstrativa" },
    { id: "period", label: "Período de exemplo" },
    { id: "control", label: "Controle necessário" },
    { id: "status", label: "Situação do protótipo" },
  ],
  records: [
    {
      id: "M28-demo-receitas",
      values: {
        type: "Recebimento — exemplo sem valor",
        period: "Não definido",
        control: "Fonte, classificação e comprovante",
        status: "Sem lançamento; estrutura visual",
      },
    },
    {
      id: "M28-demo-despesas",
      values: {
        type: "Despesa — exemplo sem valor",
        period: "Não definido",
        control: "Solicitação, aprovação e documento fiscal",
        status: "Sem pagamento; estrutura visual",
      },
    },
    {
      id: "M28-demo-conciliacao",
      values: {
        type: "Conciliação de extrato",
        period: "Ciclo não definido",
        control: "Vínculo entre documento e lançamento",
        status: "Bloqueada; nenhuma conta conectada",
      },
    },
    {
      id: "M28-demo-prestacao",
      values: {
        type: "Prestação de contas de projeto",
        period: "Prazo não definido",
        control: "Revisão independente e trilha de evidências",
        status: "Bloqueada até homologação",
      },
    },
    {
      id: "M28-demo-fechamento",
      values: {
        type: "Fechamento mensal",
        period: "Exemplo sem competência definida",
        control: "Segregação entre preparo e aprovação",
        status: "Desativado; não calcula saldo",
      },
    },
  ],
  flow: [
    "Definir fontes de recursos, categorias, projetos e centros de custo com responsáveis institucionais",
    "Homologar moeda, precisão decimal, competência, período e regras de estorno",
    "Especificar fluxo de recebimento e despesa, documentos comprobatórios e estados de revisão",
    "Definir alçadas e impedir que a mesma pessoa prepare e aprove a própria operação",
    "Homologar conciliação e fechamento; diferenças devem permanecer como pendências auditáveis",
    "Validar permissões por função/unidade e retenção de documentos antes de qualquer integração",
    "Separar relatórios gerenciais do protótipo de demonstrativos ou obrigações contábeis oficiais",
    "Executar testes com valores fictícios e obter homologação institucional antes de habilitar operações",
  ],
  actions: [
    "Visualizar estrutura demonstrativa",
    "Revisar controles pendentes",
    "Consultar conciliação demonstrativa",
  ],
  notice:
    "Protótipo não operacional: não aceita lançamentos, não executa pagamentos e não persiste dados. Habilitação depende da homologação institucional do D00-20 e dos controles de acesso aplicáveis.",
};
