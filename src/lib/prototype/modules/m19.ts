import type { PrototypeModule } from "../types";

export const m19: PrototypeModule = {
  id: "M19",
  name: "Assistência e núcleos familiares",
  group: "Programas e recursos",
  description:
    "Demonstração do acompanhamento assistencial por núcleo familiar, sem identificar pessoas nem avaliar elegibilidade ou conceder benefícios.",
  maturity: "candidate",
  screens: [
    "Visão geral demonstrativa",
    "Acompanhamentos fictícios",
    "Programas e serviços candidatos",
    "Salvaguardas e pendências",
  ],
  metrics: [
    {
      label: "Pessoas ou famílias identificadas",
      value: "0",
      note: "Não há pessoas ou famílias cadastradas",
    },
    {
      label: "Elegibilidade ou concessões calculadas",
      value: "0",
      note: "Elegibilidade e concessão não são calculadas",
    },
    {
      label: "Regras e formulários institucionais",
      value: "Pendente",
      note: "Finalidade, campos e salvaguardas aguardam aprovação",
    },
  ],
  fields: [],
  columns: [
    {
      id: "service",
      label: "Etapa demonstrativa",
    },
    {
      id: "status",
      label: "Situação",
    },
    {
      id: "updatedAt",
      label: "Registro",
    },
  ],
  records: [
    {
      id: "M19-demo-1",
      values: {
        service: "Apoio familiar — exemplo demonstrativo",
        status: "Aguardando análise humana; sem decisão registrada",
        updatedAt: "Data fictícia: 10/12/2026",
      },
    },
    {
      id: "M19-demo-2",
      values: {
        service: "Acompanhamento social — exemplo demonstrativo",
        status: "Retorno pendente; responsável não designado",
        updatedAt: "Data fictícia: 12/12/2026",
      },
    },
    {
      id: "M19-demo-3",
      values: {
        service: "Encaminhamento a serviço — exemplo demonstrativo",
        status: "Aguardando confirmação; sem contato externo",
        updatedAt: "Data fictícia: 13/12/2026",
      },
    },
  ],
  flow: [
    "Localizar ou criar o cadastro central autorizado, sem duplicar beneficiários; nenhuma identidade é exibida nesta demonstração.",
    "Registrar a necessidade social e o serviço procurado com os campos mínimos que forem homologados.",
    "Verificar unidade responsável e vínculo ativo; compartilhamento entre unidades exige autorização caso a caso, motivo, prazo e auditoria.",
    "Encaminhar para avaliação humana; o sistema não calcula elegibilidade, prioridade ou concessão de benefício.",
    "Registrar decisão, responsável, fundamento institucional e histórico somente depois da homologação das regras e permissões.",
    "Acompanhar retorno ou encaminhamento sem expor conteúdo clínico e sem usar indicação como critério de preferência.",
    "Aplicar salvaguardas específicas para crianças e adolescentes antes de qualquer coleta ou acesso.",
    "Encerrar e auditar a solicitação conforme retenção e ciclo de vida aprovados.",
  ],
  actions: [
    "Consultar acompanhamentos fictícios",
    "Revisar programas candidatos",
    "Verificar unidade responsável",
    "Revisar pendências de homologação",
  ],
  notice:
    "M19 é um protótipo candidato. Os exemplos são fictícios; esta tela não coleta nem persiste dados e não aciona serviços. Elegibilidade, concessão, prioridade e encaminhamentos não são automatizados. Finalidade, campos mínimos, papéis, acesso entre unidades, retenção e salvaguardas para menores aguardam homologação institucional.",
};
