import type { PrototypeModule } from "../types";

export const m36: PrototypeModule = {
  id: "M36",
  name: "Currículos e empregabilidade",
  group: "Propostas SIGS 2.2",
  description:
    "Protótipo visual do F03 e dos complementos propostos para empregabilidade; não coleta nem envia currículos.",
  maturity: "proposed",
  screens: [
    "Visão geral",
    "F03 — campos recebidos",
    "Complementos candidatos",
    "Homologação e bloqueios",
  ],
  metrics: [
    {
      label: "F03 — campos recebidos",
      value: "Prévia",
      note: "Usa o cadastro central; nenhum dado real é exibido",
    },
    {
      label: "Complementos M36",
      value: "Candidatos",
      note: "Campos apresentados apenas para revisão de escopo",
    },
    {
      label: "Currículos e encaminhamentos",
      value: "Bloqueados",
      note: "Sem upload, armazenamento ou envio a empresas",
    },
    {
      label: "Homologação institucional",
      value: "Pendente",
      note: "D00-27 e decisões de privacidade ainda necessárias",
    },
  ],
  fields: [
    {
      id: "registrationDate",
      label: "F03 — Data do cadastro (gerada pelo sistema)",
      kind: "date",
      placeholder: "Prévia; não informe dados reais",
    },
    {
      id: "referral",
      label: "F03 — Indicação",
      kind: "text",
      placeholder: "Exemplo fictício; não identifique pessoas reais",
    },
    {
      id: "fullName",
      label: "F03 — Nome (cadastro central)",
      kind: "text",
      placeholder: "Campo reaproveitado; use somente texto fictício",
    },
    {
      id: "address",
      label: "F03 — Endereço (cadastro central)",
      kind: "text",
      placeholder: "Campo reaproveitado; use somente texto fictício",
    },
    {
      id: "neighborhood",
      label: "F03 — Bairro (cadastro central)",
      kind: "text",
      placeholder: "Campo reaproveitado; use somente texto fictício",
    },
    {
      id: "birthDate",
      label: "F03 — Data de nascimento (cadastro central)",
      kind: "date",
      placeholder: "Campo reaproveitado; use somente data fictícia",
    },
    {
      id: "phone",
      label: "F03 — Telefone (cadastro central)",
      kind: "text",
      placeholder: "Campo reaproveitado; use somente texto fictício",
    },
    {
      id: "education",
      label: "Escolaridade — proposta M36",
      kind: "text",
      placeholder: "Candidato; não preencher até homologação",
      proposed: true,
    },
    {
      id: "professionalTraining",
      label: "Formação profissional — proposta M36",
      kind: "text",
      placeholder: "Candidato; não preencher até homologação",
      proposed: true,
    },
    {
      id: "interestArea",
      label: "Área de interesse — proposta M36",
      kind: "text",
      placeholder: "Candidato; não preencher até homologação",
      proposed: true,
    },
    {
      id: "experience",
      label: "Experiência profissional — proposta M36",
      kind: "textarea",
      placeholder: "Candidato; não inserir dados reais neste protótipo",
      proposed: true,
    },
    {
      id: "availability",
      label: "Disponibilidade — proposta M36",
      kind: "text",
      placeholder: "Candidato; não preencher até homologação",
      proposed: true,
    },
    {
      id: "courses",
      label: "Cursos realizados — proposta M36",
      kind: "textarea",
      placeholder: "Candidato; não inserir dados reais neste protótipo",
      proposed: true,
    },
    {
      id: "lastUpdatedAt",
      label: "Data da última atualização — proposta M36",
      kind: "date",
      placeholder: "Critério candidato; ainda sem definição",
      proposed: true,
    },
  ],
  columns: [
    { id: "section", label: "Parte do protótipo" },
    { id: "status", label: "Situação" },
    { id: "integration", label: "Integração" },
  ],
  records: [
    {
      id: "M36-demo-f03",
      values: {
        section: "F03 — campos recebidos",
        status: "Prévia com estrutura fictícia",
        integration: "Sem API ou persistência",
      },
    },
    {
      id: "M36-demo-candidates",
      values: {
        section: "Complementos de empregabilidade",
        status: "Propostos; aguardam homologação",
        integration: "Coleta desativada",
      },
    },
  ],
  flow: [
    "F03 recebido da equipe: data do cadastro, indicação, nome, endereço, bairro, data de nascimento e telefone; os dados cadastrais devem ser reaproveitados do cadastro central.",
    "A estrutura visual aceita somente valores fictícios para demonstração; não enviar ou armazenar informações.",
    "Escolaridade, formação profissional, área de interesse, experiência, disponibilidade, cursos e data de atualização são complementos propostos, não aprovados para coleta.",
    "Upload de currículo em PDF, armazenamento de documentos e compartilhamento com empresas permanecem indisponíveis.",
    "Oportunidades, encaminhamentos, entrevistas, resultados e contratação não são registrados nem contabilizados.",
    "Q261–Q270 não são calculados; fórmulas, fontes, períodos e escopos aguardam homologação.",
    "API, persistência, acesso institucional e uso operacional não estão habilitados.",
  ],
  actions: [
    "Visualizar campos recebidos do F03",
    "Revisar complementos candidatos",
  ],
  notice:
    "Protótipo exclusivamente visual. Não use dados pessoais ou currículo real. F03 não é enviado nem persistido; campos complementares seguem propostos. D00-27 e decisões de privacidade, acesso e retenção precisam de homologação antes de qualquer coleta, anexo ou encaminhamento.",
};
