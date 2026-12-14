import type { PrototypeModule } from "../types";

export const m02: PrototypeModule = {
  id: "M02",
  name: "Configurações operacionais",
  group: "Fundação e cadastros",
  description:
    "Protótipo em memória para visualizar os 17 grupos funcionais de M02 e os parâmetros operacionais que dependem de homologação.",
  maturity: "candidate",
  screens: [
    "Visão geral",
    "Catálogos e itens",
    "Serviços e vínculos",
    "Parâmetros operacionais",
    "Nova simulação",
    "Histórico de versões",
  ],
  metrics: [
    {
      label: "Funções-base previstas",
      value: "17",
      note: "Grupos funcionais do escopo; conteúdo e alçadas seguem os gates institucionais",
    },
    {
      label: "Parâmetros D00-09",
      value: "Candidatos",
      note: "Calendário, expediente, capacidade, fila e prazos não têm valores definidos aqui",
    },
    {
      label: "Catálogos do escopo",
      value: "17 funções-base",
      note: "Itens de exemplo não representam catálogo institucional aprovado",
    },
    {
      label: "Integração e persistência",
      value: "Desativadas",
      note: "Demonstração local em memória; nenhum dado é enviado ou salvo",
    },
    {
      label: "Homologação",
      value: "Pendente",
      note: "Uso institucional não liberado",
    },
  ],
  fields: [
    {
      id: "resource",
      label: "Função de M02",
      kind: "select",
      options: [
        "Unidade ativa — referência M01; não gerida no M02",
        "Setor existente — referência M01; não gerido no M02",
        "Serviços",
        "Especialidades",
        "Categorias",
        "Motivos de visita",
        "Origens",
        "Canais de contato disponíveis",
        "Tipos de solicitação",
        "Prioridades",
        "Prazos",
        "Horários",
        "Motivos de cancelamento",
        "Motivos de desistência",
        "Tipos de resultado",
        "Documentos necessários",
        "Campos administrativos adicionais allowlisted",
      ],
      proposed: true,
    },
    {
      id: "operationalParameter",
      label: "Parâmetro operacional D00-09 (tipo candidato)",
      kind: "select",
      options: [
        "Calendário e fuso IANA",
        "Dias úteis, feriados e fechamentos",
        "Expediente, virada de dia e horário civil",
        "Capacidade e recursos",
        "Fila sem atribuição e critérios de desempate",
        "Unidade e relógio de prazo",
        "Pausas, retomadas e reaberturas",
        "Escalonamento e SLA",
      ],
      proposed: true,
    },
    {
      id: "unitScope",
      label: "Unidade de escopo (simulação)",
      kind: "text",
      placeholder: "Ex.: UNIDADE-SINTÉTICA-A",
      proposed: true,
    },
    {
      id: "serviceScope",
      label: "Serviço de escopo, quando aplicável (simulação)",
      kind: "text",
      placeholder: "Ex.: SERVIÇO-SINTÉTICO-01",
      proposed: true,
    },
    {
      id: "candidateValue",
      label: "Nome ou conteúdo do item (apenas exemplo sintético)",
      kind: "textarea",
      placeholder:
        "Ex.: ITEM-DEMONSTRATIVO-01 — não use conteúdo institucional",
      proposed: true,
    },
    {
      id: "candidateChange",
      label: "Alteração simulada (proposta)",
      kind: "select",
      options: [
        "Criar rascunho de item",
        "Revisar rascunho",
        "Inativar em cenário demonstrativo",
        "Reativar em cenário demonstrativo",
      ],
      proposed: true,
    },
    {
      id: "effectiveFrom",
      label: "Início de vigência (proposta)",
      kind: "date",
      proposed: true,
    },
    {
      id: "effectiveUntil",
      label: "Fim de vigência (proposta)",
      kind: "date",
      proposed: true,
    },
  ],
  columns: [
    { id: "resource", label: "Função / parâmetro" },
    { id: "scope", label: "Escopo fictício" },
    { id: "review", label: "Validação institucional" },
    { id: "version", label: "Versão demonstrativa" },
  ],
  records: [
    {
      id: "M02-demo-1",
      values: {
        resource: "Catálogo: serviços",
        scope: "UNIDADE-SINTÉTICA-A",
        review: "Candidato — não homologado",
        version: "Exemplo sintético v1",
      },
    },
    {
      id: "M02-demo-2",
      values: {
        resource: "Catálogo: especialidades",
        scope: "Sem escopo institucional",
        review: "Item não definido",
        version: "Exemplo sintético v1",
      },
    },
    {
      id: "M02-demo-3",
      values: {
        resource: "Catálogo: categorias e motivos",
        scope: "Sem escopo institucional",
        review: "Conteúdo depende de homologação",
        version: "Exemplo sintético v1",
      },
    },
    {
      id: "M02-demo-4",
      values: {
        resource: "Catálogo: origens e canais",
        scope: "Sem escopo institucional",
        review: "Conteúdo depende de homologação",
        version: "Exemplo sintético v1",
      },
    },
    {
      id: "M02-demo-5",
      values: {
        resource: "Catálogo: solicitações e prioridades",
        scope: "Sem escopo institucional",
        review: "Regras e alçadas não aprovadas",
        version: "Exemplo sintético v1",
      },
    },
    {
      id: "M02-demo-6",
      values: {
        resource: "Catálogo: cancelamentos e desistências",
        scope: "Sem escopo institucional",
        review: "Conteúdo depende de homologação",
        version: "Exemplo sintético v1",
      },
    },
    {
      id: "M02-demo-7",
      values: {
        resource: "Catálogo: resultados e documentos necessários",
        scope: "Sem escopo institucional",
        review: "Finalidade e conteúdo não aprovados",
        version: "Exemplo sintético v1",
      },
    },
    {
      id: "M02-demo-8",
      values: {
        resource: "Vínculo serviço–setor",
        scope: "Serviço/Setor sintéticos",
        review: "Sem efeito operacional; sem regra homologada",
        version: "Proposta D00-09",
      },
    },
    {
      id: "M02-demo-9",
      values: {
        resource: "Parâmetros de calendário, fila e prazo",
        scope: "SERVIÇO-SINTÉTICO-01",
        review: "Sem valores, fórmula ou fuso definidos",
        version: "Proposta D00-09",
      },
    },
  ],
  flow: [
    "Escolher um dos 17 grupos funcionais de M02; unidade e setor são referências de M01",
    "Selecionar uma família de catálogo ou parâmetro sem presumir valores institucionais",
    "Simular criação ou revisão com identificadores sintéticos; o rascunho existe apenas nesta tela",
    "Visualizar o vínculo serviço–setor como proposta, sem habilitar fila, agenda ou encaminhamento",
    "Revisar versão e vigência candidatas; não substituir referências históricas automaticamente",
    "Aplicar nenhuma alteração operacional: publicação, inativação e reativação aguardam decisão e homologação",
  ],
  actions: [
    "Simular rascunho de catálogo em memória",
    "Filtrar os grupos funcionais e exemplos",
    "Comparar versões demonstrativas",
    "Pré-visualizar vínculo serviço–setor",
    "Revisar parâmetros operacionais candidatos",
  ],
  notice:
    "Protótipo apenas visual e em memória. Valores, ciclos de vida, vigência, calendários, fuso, capacidade, fila, prioridades, prazos, SLA, campos adicionais, permissões e responsáveis continuam candidatos quando não homologados. Não há API, persistência nem liberação de acesso institucional.",
};
