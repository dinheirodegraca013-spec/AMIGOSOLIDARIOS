# Matriz de rastreabilidade — SIGS 2.2 (adendo proposto)

Arquivo: `matriz-rastreabilidade-Q001-Q250.csv` (**nome legado**; o conteúdo atual abrange Q001–Q280).

Q001–Q215 derivam das categorias/faixas listadas no §11 do SIGS 2.0, também organizadas no §11 do SIGS 2.1; os domínios Q151–Q215 aparecem ainda em M16–M18 do SIGS 2.0 (Home Care/operações externas, motoristas e frota/logística). Os enunciados Q001–Q215 foram elaborados internamente, pois as fontes não fornecem essa redação pergunta a pergunta. Q216–Q250 são propostas adicionais da equipe. Q251–Q280 são propostas do solicitante incluídas em 14/12/2026; não foram atribuídas à equipe e aguardam homologação. O SIGS 2.1 não contém enunciados Q001–Q250: seu §11 lista categorias/faixas e seu §26 enumera artefatos de engenharia. Nenhuma pergunta Q001–Q250 é transcrição literal dessas fontes; Q251–Q280 reproduzem o adendo do solicitante, não uma pergunta do documento mestre. Nenhuma linha autoriza coleta ou implementação. O baseline completo continua sujeito à homologação da Etapa 00, incluindo D00-25–29.

Revisão de clareza em 2026-12-09: oito enunciados foram ajustados para separar perguntas repetidas em contextos distintos ou explicitar as unidades de contagem (Q053, Q057, Q069, Q077, Q110, Q162, Q166 e Q172). As alterações são propostas editoriais internas; mantêm o status pendente de homologação.

Revisão de rastreabilidade em 2026-12-09: a regra RN045 (“benefícios não dependerão de apoio político”) foi associada como candidata às perguntas Q076–Q084 sobre solicitação, entrega, recebimento, autorização e critérios de benefícios. A operacionalização continua pendente em [D00-07](../00-governanca/REGISTRO_DECISOES_PENDENTES.md) e nas [definições do M20](./CATALOGO_FUNCIONALIDADES.md#pendências-de-definição-para-m20), que exigem critérios objetivos, versão da regra, segregação de decisão, revisão/recurso e vedam uso de apoio político/eleitoral. Essas referências precisam de homologação e não habilitam decisões automatizadas.

## Colunas

- `ID`, `RequirementID`, `Question`: ID estável da pergunta, vínculo 1:1 ao requisito candidato `FR-Qxxx` definido na seção 2.1 do SRS e texto-fonte. Esses FRs são candidatos, não aprovados; fórmula, campos, escopo, aceite e teste continuam pendentes. `QuestionStatus` diferencia a base consolidada das ampliações propostas; o ID `Qxxx` isolado não é um requisito funcional.
- `FormulaOrQuery`, `BusinessRules`, `EntitiesAndCandidateFields`: conteúdo candidato por pergunta. Referências `RNxxx` na matriz são associações candidatas, não homologadas; “nenhuma RN diretamente aplicável identificada” sinaliza uma lacuna para avaliação na Etapa 00. Uma revisão semântica encontrou vínculos incorretos nos rascunhos herdados do SIGS 2.0; conteúdo não revalidado não deve orientar implementação ou modelagem.
- `TraceGroup`, `ModuleAndDelivery`, `ModuleMappingStatus`: agrupamento, módulo/marco candidato e indicação se o mapa é por faixa ou por pergunta; todos aguardam validação na Etapa 00.
- `ModuleMappingStatus`: `CANDIDATE_GROUP_PENDING_REVIEW` identifica mapa provisório herdado de uma faixa; `CANDIDATE_INDIVIDUAL_PENDING_REVIEW` identifica proposta específica daquela linha, ainda não homologada. Q216–Q280 são individualizadas; perguntas-base também podem ser individualizadas quando a revisão encontra ambiguidade ou erro no mapa de grupo.
- `PermissionAndRLS`: regra de acesso candidata; “negar por padrão” é apenas o limite seguro enquanto não há autorização homologada. A presença dessa frase não significa que a política por requisito esteja completa: qualquer `TODO Etapa 00` inclui referência aos módulos candidatos no `MAPA_RBAC_RECURSOS_ACOES.md`, mas ainda exige mapear e aprovar perfil, ação, campos, unidade, vínculo e finalidade conforme RBAC 2.1. Referência de módulo não concede acesso. Nenhum perfil ou dado sensível é autorizado por inferência.
- `AcceptanceAndTest`: critério candidato por pergunta e pendências conhecidas; todos aguardam homologação e podem depender de fixture/definições. `TC-Qxxx` é o identificador candidato: enquanto reservado, não tem caso escrito; se houver linha planejada no plano, ela continua TODO e não executada. Nenhum dos estados prova homologação.
- Na revisão de 2026-12-12, as 250 linhas então existentes tinham referências de teste: 215 usavam `TC-Qxxx`; 151 citavam casos canônicos (116 usavam ambos), e 68 IDs canônicos distintos apareciam no plano TC001–TC524. Q251–Q280 foram acrescentadas em 14/12/2026 e apontam para o caso agregado candidato TC543; não há um caso individual executado por pergunta. Todas as referências são candidatas e não provam cobertura, execução ou homologação.
- Snapshot atual: 280 requisitos; 215 usam `TC-Qxxx`, 181 citam casos canônicos (116 usam ambos) e 69 IDs canônicos distintos são referenciados. Q251–Q280 apontam para TC543, candidato e TODO; as contagens não significam cobertura ou homologação.
- `QuestionStatus`: separa as 215 categorias/faixas derivadas do SIGS 2.0 e também listadas no §11 do SIGS 2.1, as propostas da equipe Q216–Q250 e as propostas do solicitante Q251–Q280. Não afirma que o enunciado seja literal da fonte nem que esteja homologado.
- `TraceabilityStatus`, `ImplementationStatus`, `Evidence`: rastreabilidade, implementação e evidência. Todas as linhas começam TODO, sem evidência de implementação/homologação.
- `Origin`: proveniência por linha. Q001–Q215 derivam de categorias/faixas presentes no §11 do SIGS 2.0 e também listadas no §11 do SIGS 2.1; Q151–Q215 têm domínios detalhados em M16–M18 do SIGS 2.0. O cruzamento entre grupos e seções temáticas está na tabela abaixo. Essas referências são contexto temático do grupo/faixa, não comprovação de que cada pergunta esteja literalmente na fonte; o vínculo individual a módulos em `ModuleAndDelivery` é candidato e aguarda revisão. Os enunciados Q001–Q215 foram elaborados internamente, sem texto-fonte literal. Q216–Q250 são propostas da equipe. Q251–Q280 são propostas do solicitante em 14/12/2026. Todos aguardam homologação.

## Grupos de rastreabilidade

As faixas Q abaixo constam no §11 do SIGS 2.0 e são organizadas também no §11 do SIGS 2.1. Para Q151–Q215, os temas têm detalhamento adicional em M16–M18 do SIGS 2.0. A coluna “Categoria SIGS 2.0” reproduz os rótulos da fonte; “Tema da matriz” é o agrupamento interno e pode explicitar o assunto. A existência da faixa/categoria na fonte não significa que o enunciado individual esteja nela. Os códigos `Mxx` desta tabela são os módulos numerados originalmente no SIGS 2.0 §6; não devem ser confundidos com os códigos reorganizados no catálogo atual. Q216–Q250 são propostas da equipe e não têm categoria correspondente no §11 do SIGS 2.0.

| Grupo | IDs | Categoria SIGS 2.0 §11 | Tema da matriz | Fonte temática no SIGS 2.0 | Marco candidato |
|---|---|---|---|---|
| X01 | Q001–Q018 | Beneficiários e origens | Beneficiários e origens | §6: M03 CRM, M04 Origem/encaminhamentos; M29 impacto | Partes 03, 08 e 16 |
| X02 | Q019–Q031 | Recepção e fluxo | Recepção e filas | §6: M05 Recepção, M06 Filas; §9 central de comando | Partes 04 e 08 |
| X03 | Q032–Q044 | Solicitações e demandas | Solicitações, encaminhamentos e prazos | §6: M07 Solicitações, M08 Processos/SLA, M09 Atendimentos; §9 central de comando | Partes 05, 06 e 08 |
| X04 | Q045–Q060 | Saúde | Saúde e agenda | §6: M09–M10 Atendimentos/Agenda, M13–M15 Saúde/Psicologia/Fisioterapia | Partes 07 e 10 |
| X05 | Q061–Q075 | Educação | Educação | §6: M19 Educação, cursos e oficinas | Parte 13 |
| X06 | Q076–Q090 | Benefícios e doações | Assistência, benefícios e doações | §6: M11 Assistência, M12 Benefícios, M21 Doadores/Doações | Parte 09 |
| X07 | Q091–Q103 | Estoque e patrimônio | Estoque e patrimônio | §6: M18 Frota/Logística, M20 Estoque, M21 Doações, M22 Patrimônio | Partes 09 e 14 |
| X08 | Q104–Q116 | Funcionários | Funcionários e gestão | §6: M01 Fundação/Segurança, M23 Recursos Humanos, M24 Tarefas, M28 Ocorrências | Partes 01 e 14 |
| X09 | Q117–Q128 | Financeiro | Financeiro | §6: M25 Financeiro e prestação de contas | Parte 14 |
| X10 | Q129–Q150 | Impacto social | Indicadores e impacto | §6: M29 Business Intelligence/Impacto; §10 indicadores; §14 relatórios | Partes 08 e 16 |
| X11 | Q151–Q175 | Home Care | Home Care | §6: M16 Home Care/operações externas | Parte 11 |
| X12 | Q176–Q190 | Motoristas | Motoristas e deslocamentos | §6: M17 Gestão de motoristas | Parte 12 |
| X13 | Q191–Q205 | Frota e custos | Frota e logística | §6: M18 Gestão de frota/logística | Parte 12 |
| X14 | Q206–Q215 | Eficiência externa | Eficiência externa | §11: categoria/faixa e perguntas elaboradas internamente | Partes 11, 12 e 16 |
| X15 | Q216–Q230 | Proposta da equipe (sem categoria no SIGS 2.0) | Qualidade, segurança e continuidade | Propostas adicionais elaboradas pela equipe | Partes 01, 08 e 16 |
| X16 | Q231–Q250 | Proposta da equipe (sem categoria no SIGS 2.0) | Continuidade, capacidade e estratégia | Propostas adicionais elaboradas pela equipe | Partes 04–08, 14 e 16; Q245 também depende das Partes 09, 12 e 13 |
| X17 | Q251–Q260 | Proposta do solicitante (sem categoria no SIGS 2.0) | Atendimento institucional e profissional | Adendo SIGS 2.2, 14/12/2026; F01/F02 recebidos da equipe, perguntas propostas pelo solicitante | Partes 04–08; sujeito a D00-25/26/29 |
| X18 | Q261–Q270 | Proposta do solicitante (sem categoria no SIGS 2.0) | Currículos e empregabilidade | Adendo SIGS 2.2, 14/12/2026; propostas M36/Q261–Q270 | Parte 13 e Parte 16; sujeito a D00-25/27 |
| X19 | Q271–Q280 | Proposta do solicitante (sem categoria no SIGS 2.0) | Equipamentos hospitalares e assistivos | Adendo SIGS 2.2, 14/12/2026; propostas M37/Q271–Q280 | Partes 09, 14 e 16; sujeito a D00-25/28 |

## Regras transversais sem pergunta gerencial própria

- `RN051` (SIGS exclusivamente interno) é transversal, não uma métrica Q. Está refletida no limite do SRS (`FR-001`: autenticação individual, sem cadastro público/conta de beneficiário) e deve ser verificada em todos os pontos de entrada.
- Gate de rastreabilidade SIGS 2.2: `RN081`, `RN082`, `RN084`–`RN089`, `RN092`, `RN095`–`RN097`, `RN099` e `RN100` ainda não têm vínculo RN→Q aprovado na matriz. Não atribuir perguntas por inferência; a lacuna exige decisão e rastreabilidade formal antes da homologação dos requisitos correspondentes. Esta lista registra uma pendência, não declara as regras cobertas.
- Regras relacionadas a exportação e saídas pessoais aparecem em requisitos de relatório aplicáveis, mas continuam também como restrição transversal de RBAC; associação a uma pergunta não concede exportação.
- As demais RN estão ligadas a pelo menos uma pergunta por referências candidatas em `BusinessRules`. Essas ligações são para revisão, não homologam a regra nem a métrica.

### Indicadores de funcionários e equipes — Q004, Q028, Q029, Q071, Q106, Q176, Q177, Q200, Q206–Q208 e Q210–Q212

Essas perguntas atribuem atendimentos, cadastros, aulas, viagens ou uso de veículo a uma pessoa funcionária/professora, ou medem capacidade e cumprimento de equipes. Antes da homologação, definir finalidade, quem pode consultar dados nominais, como corrigir autoria e se a instituição quer medir volume operacional por pessoa/equipe. Não interpretar contagens ou tempos isolados como avaliação de desempenho ou motivo disciplinar. Em Q004, separar atendimentos sociais de clínicos; em Q071, definir co-docência e substituição; em Q106, separar atendimento único da participação por profissional e limitar dados clínicos por habilitação e vínculo; em Q176, definir a regra para viagens com mais de um motorista; em Q177, validar jornada e pausas com a política institucional aplicável; em Q200, explicitar a métrica de uso e não ranquear pessoas por ela; em Q206, só comparar capacidade entre serviços/territórios equivalentes ou com método aprovado; em Q207, não tratar tempo de deslocamento como produtividade isolada; em Q208, duração clínica não é, por si só, medida de qualidade ou desempenho; em Q210, separar evidência de hipótese e não atribuir culpa; em Q211–Q212, definir coortes comparáveis antes de comparar pontualidade ou cumprimento de agenda. As decisões continuam abertas em D00-03/D00-15/D00-16; os indicadores seguem candidatos e não autorizam acesso.

### Benefício recebido não é impacto familiar — Q078 e Q131

Q078 conta famílias distintas com entrega de benefício concluída. Q131 trata de resultado social familiar e não pode usar a entrega, por si só, como prova de impacto. Até aprovar resultado, método e composição familiar válida na data do evento, só cabe uma métrica separada de famílias com serviço/benefício registrado; um serviço a uma pessoa não significa que todos da família foram beneficiados. Q145 também é separado: mede mudança individual de qualidade de vida e exige instrumento próprio. As três perguntas permanecem candidatas, sem publicação ou causalidade presumida.

## Gate da Etapa 00

Para cada pergunta homologada, completar e revisar fórmula (período, numerador/denominador, inclusões/exclusões), fonte, campos, regras, perfil × ação × escopo, filtros, proteção contra reidentificação, módulo, critério mensurável e teste determinístico positivo/negativo. Perguntas qualitativas exigem análise humana e fonte explícita. Pergunta sem cobertura ou decisão crítica não pode ser marcada PASS nem liberar homologação da etapa correspondente.
