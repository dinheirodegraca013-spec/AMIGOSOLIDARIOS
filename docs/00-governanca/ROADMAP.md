# Roadmap canônico — SIGS 2.2 (adendo proposto)

**Estado:** proposta para homologação. **Contagem oficial:** Etapa 00 + Partes 01–17 = 18 marcos principais.

No documento mestre, “Fase 1–9” são agrupadores de várias partes, e letras A/B/C indicam checkpoints internos. Para evitar dupla contagem, o controle de progresso usa somente os 18 marcos abaixo. Uma parte só inicia depois da homologação da anterior; reprovação mantém o trabalho na parte atual.

| Marco | Entrega completa | Módulos | Agrupador do documento |
|---|---|---|---|
| 00 | Engenharia de requisitos: baseline, PRD/SRS, perguntas, regras, fluxos, DER, dicionários, RBAC/RLS, arquitetura, segurança, testes, aceite e backlog | Todos como requisitos | Etapa Zero |
| 01 | Fundação: instituição, unidades, autenticação, usuários, funções, permissões e auditoria | M01 | Fase 1 — MVP |
| 02 | Configurações operacionais | M02 | Fase 1 — MVP |
| 03 | CRM social, cadastro único, contatos, endereços, origens e duplicidades | M03–M04; formulário começa sempre pela busca da identidade central | Fase 1 — MVP |
| 04 | Recepção, visitas, entradas/saídas, triagem, filas e formulários F01–F08 | M05–M06; dados oficiais da equipe integram Partes 02–05, sem duplicar beneficiários | Fase 1 — MVP |
| 05 | Solicitações, protocolos, encaminhamentos, responsáveis, prazos e pendências | M07–M08; M10: acompanhamento manual de solicitação, responsável, prazo e histórico, sem cálculo automático de SLA; solicitações institucionais seguem protocolo próprio candidato | Fase 1 — MVP |
| 06 | Atendimentos administrativos, resultados e acompanhamentos básicos | M09; M10: registrar retorno/resultado do acompanhamento vinculado ao atendimento administrativo, conforme estados homologados | Fase 1 — MVP |
| 07 | Agenda presencial e externa básica, conflitos e cancelamentos | M11 | Fase 1 — MVP |
| 08 | Gestão operacional, histórico, qualidade dos dados, notificações internas e indicadores básicos | M33: notificações internas no SIGS; M34: indicadores operacionais agregados aprovados, inclusive prazo apenas com calendário, estados e fórmulas homologados. Sem comunicação externa/automação avançada (15) nem BI avançado/impacto (16) | Fase 1 — MVP |
| 09 | Núcleos familiares, assistência, estoque, doações, benefícios e equipamentos assistivos | M19–M22; M37 Equipamentos Hospitalares e Assistivos (candidato) | Fase 2 — Assistência |
| 10 | Medicina, enfermagem, psicologia e fisioterapia, cada especialidade homologada com responsável habilitado | M12–M14 | Fase 3 — Saúde |
| 11 | Home Care e gestão de equipes externas | M15–M16 | Fase 4 — Operações externas |
| 12 | Motoristas, deslocamentos, frota, manutenção e logística | M17–M18 | Fase 4 — Operações externas |
| 13 | Cursos, professores, turmas, matrículas, frequência, certificação e empregabilidade | M23; M36 Currículos e Empregabilidade (candidato) | Fase 5 — Educação |
| 14 | RH, processos internos, patrimônio, financeiro, documentos, ocorrências, ouvidoria, eventos e ações sociais | M24–M31 | Fase 6 — ERP administrativo |
| 15 | Comunicação institucional e integrações autorizadas | M32–M33 | Fase 7 — Comunicação |
| 16 | BI avançado, capacidade, metas, relatórios personalizados e impacto social | M34 | Fase 8 — BI |
| 17 | IA gerencial exclusivamente autorizada, com avaliação própria de privacidade e qualidade | M35 | Fase 9 — IA |

### Adendo de escopo 2.2 — formulários e módulos candidatos

Os 18 marcos acima permanecem inalterados. Os formulários oficiais F01–F08 foram informados pela equipe do Amigos Solidários em 03/12/2026 e se integram às Partes 02–05: M02 mantém configurações versionadas; M03 mantém a identidade central; M05/M07 recebem os formulários e solicitações; M06/M08 tratam fila e encaminhamento conforme autorização. A tela deve pesquisar o beneficiário antes de criar identidade e reaproveitar dados permitidos, sem duplicar cadastros por serviço.

M36 — Currículos e Empregabilidade e M37 — Equipamentos Hospitalares e Assistivos são **propostas de ampliação**, ainda sujeitas à homologação (D00-25/27/28). M36 fica no marco 13 (Educação e empregabilidade); M37 fica no marco 09 (Assistência, benefícios, estoque e doações). Isso atualiza a contagem proposta de 35 para 37 módulos sem criar marcos adicionais. Campos complementares, compartilhamento de currículos, entrevistas/resultados, doações/empréstimos, manutenção/higienização e Q251–Q280 não estão aprovados por esta inclusão.

Os formulários e módulos permanecem candidatos até decisão de requisitos, finalidade, minimização, campos necessários por serviço, papéis, vínculos, RLS, armazenamento, retenção e testes. Campos RG, CPF, Cartão SUS e saúde não devem ser coletados nem expostos até aprovação aplicável; a interface de protótipo não armazena dados. F01–F08 e RN081–RN100 não habilitam acesso real, comunicação externa ou uso eleitoral.

## Checkpoints internos candidatos da Parte 02

Esta proposta detalha a Parte 02 sem alterar a contagem oficial de 18 marcos. A ordem organiza dependências; cada checkpoint continua sujeito aos gates institucionais e não habilita uso real. Cada homologação de marco continua exigindo D00-14; D00-18 rege evidências e cenários de teste aplicáveis por checkpoint. Só concluir M02 depois do aceite integrado 02E; a Parte 03 permanece fechada até então.

| Checkpoint | Escopo | Gate para avançar |
|---|---|---|
| 02A | Unidade/escopo e permissões: referências a unidades/setores M01; configuração por unidade; allowlist de leitura por catálogo/recurso; gestão M02 sem herança hierárquica nem mudança estrutural M01. | M01 homologada; D00-09/15/16 definem alçadas, vínculos e matriz por ação/recurso/unidade. |
| 02B | Catálogos de referência: serviços, especialidades, categorias, motivos de visita/cancelamento/desistência, origens, canais, tipos de solicitação/resultado e documentos necessários. | Entidade/fonte, unidade aplicável, dono, leitor/gestor e ciclo de vida aprovados por catálogo. Canal não autoriza envio; categoria de origem não cria evento M04. |
| 02C | Parâmetros temporais/operacionais: calendário, fuso, expediente/horários, feriados, capacidade/recursos, prioridades, prazos e SLA. | D00-09 define valores, semântica temporal, limites, concorrência e transições; nenhum padrão é inferido. |
| 02D | Campos administrativos adicionais e opções extensíveis. | Allowlist, finalidade, validação, acesso, retenção e revisão de privacidade aprovados (D00-03/09/16); conteúdo clínico ou campo arbitrário continua negado. |
| 02E | Aceite integrado de M02: versionamento, autoria, histórico, referência inativa, concorrência, atomicidade, isolamento por unidade, leitura por perfil/catálogo e chamadas UI/API/RPC/SQL/RLS; fechar lacunas de cobertura TC073–TC084 conforme D00-18. | Todos os catálogos/funções de 02A–02D passam aceite com evidência; sem cenário, evidência ou decisão pendente, M02 não conclui e a Parte 03 não inicia. |

Reprovação mantém o trabalho no checkpoint atual. Os casos TC073–TC084 permanecem planejados e as lacunas de cobertura atuais precisam ser resolvidas antes do aceite; este roadmap não adiciona nem declara execução de testes.

### Saída obrigatória do checkpoint 02A

02A só passa para 02B quando todos os itens abaixo tiverem decisão institucional registrada, matriz atualizada e evidência aprovada. São critérios candidatos; nenhum deles está homologado ou executado neste estado.

| Item | Evidência exigida para aceite de 02A |
|---|---|
| Escopo de unidade | Matriz define vínculo ativo, unidade aplicável por configuração, negação de unidade inativa/não atribuída e regra de eventual delegação; M02 não cria nem altera identidade/estado de unidade. |
| Referência a setor M01 | Ação M02 só seleciona setor ativo da unidade e capacidade autorizadas; alteração estrutural continua em M01; consulta histórica segue regra aprovada em D00-15 sem cascade presumido. |
| Escrita granular | Papel tem capacidade atribuída por catálogo/parâmetro; comprovar que capacidade de um recurso não autoriza escrever/inativar outro, inclusive por API/RPC/SQL/RLS. |
| Leitura granular | Allowlist identifica papel, catálogo, fluxo, unidade e campos; usuário sem necessidade e `config.read_active` genérico são negados em todos os canais aplicáveis. |
| Sem herança | Hierarquia/cargo e visibilidade da interface não concedem capacidade; acumular papéis só funciona por atribuição explícita, auditada e vigente. |
| Revisão integrada | RBAC, DER/dicionário, políticas RLS, critérios e plano de testes referenciam a mesma matriz; homologação do marco registra D00-14 e as evidências/cenários aplicáveis de D00-18. |

Falha ou pendência em qualquer linha mantém M02 em 02A; não se inicia 02B por conclusão parcial.

### Saída obrigatória do checkpoint 02B

02B só passa para 02C quando cada catálogo aplicável tiver entidade/fonte canônica, unidade/serviço consumidor, gestor/leitor por capacidade explícita, estado/vigência e regra histórica aprovados. Os critérios abaixo são candidatos, dependem da saída integral de 02A e não declaram implementação.

| Catálogo | Evidência funcional exigida para aceite de 02B |
|---|---|
| Serviços | Criar/alterar/inativar somente com capacidade própria; consumidor usa opção ativa no escopo aprovado; inativação não invalida registros históricos. |
| Especialidades | Acesso restrito aos fluxos e perfis com necessidade homologada; capacidade administrativa e leitura operacional permanecem separadas. |
| Categorias | Definição, escopo e consumidor aprovados; seleção de inativa ou fora de escopo é negada, preservando referências históricas. |
| Motivos de visita | Vinculação a serviço/fluxo aprovada; opção inativa não pode ser usada em novo evento; histórico preserva valor e significado aplicável. |
| Origens | `referral_sources` fornece apenas categoria para M04; cenário distingue catálogo de evento individual e não identifica indicante nem perfiliza pessoa. D00-02 deve aprovar o evento M04 antes de seu schema/uso. |
| Canais de contato | `contact_channels` representa disponibilidade do canal; não contém preferência, consentimento nem permissão de envio. Fluxo de comunicação exige autorização separada. |
| Tipos de solicitação | Domínio e consumidores aprovados; novas solicitações só usam tipo ativo e permitido, sem reclassificar silenciosamente histórico. |
| Motivos de cancelamento | Usados somente em transições de cancelamento homologadas; separados de desistência; ator, instante, motivo e versão ficam no histórico permitido. |
| Motivos de desistência | Usados somente em transições de desistência homologadas; separados de cancelamento; transição e motivo ficam auditáveis. |
| Tipos de resultado | Consumidor, significado e limite não clínico/assistencial definidos; selecionar resultado não concede benefício nem declara desfecho fora da regra do fluxo. |
| Documentos necessários | Requisitos por fluxo e versão aprovados; configuração não coleta nem armazena arquivo; coleta/upload dependem de finalidade, classificação, retenção e acesso próprios. |

Para cada linha, o aceite inclui operações permitidas e negadas por API/RPC e RLS, isolamento de unidade, opção ativa/inativa, histórico e leitura por perfil/catálogo; cobertura é ligada a casos/evidências em D00-18 e homologada sob D00-14. Ausência de definição ou prova em qualquer catálogo mantém o trabalho em 02B.

### Saída obrigatória do checkpoint 02C

02C só passa para 02D após D00-09 aprovar por unidade/serviço os valores e a semântica de cada parâmetro aplicável e após validação de limites temporais, concorrência e transições. Critérios candidatos; não inferir valores nem habilitar fila, SLA ou alertas dependentes sem aprovação.

| Parâmetro | Evidência funcional exigida para aceite de 02C |
|---|---|
| Calendário | Dias úteis, feriados, fechamentos e exceções têm fonte, escopo, vigência, autoria e regra de alteração aprovados; ausência de calendário não cai em padrão presumido. |
| Fuso horário | Fuso IANA definido por unidade/serviço; persistência e exibição diferenciam instante absoluto e hora civil e rejeitam identificador inválido. |
| Virada de dia e horário civil | Regra para meia-noite, transições de horário civil e instantes ambíguos/inexistentes está aprovada; cálculo não desloca nem duplica prazo/agenda silenciosamente. |
| Expediente | Horários de funcionamento da unidade/serviço são separados da jornada/escala M25 e da disponibilidade/agendamento M11; cada fluxo consumidor usa sua própria fonte aprovada. |
| Feriados e fechamentos | Inclusão, exceção, abrangência territorial/unidade e impacto em prazo/operação são definidos; datas não alteram retroativamente resultado já registrado sem evento autorizado. |
| Capacidade e recursos | Unidade do limite, recurso contado, intervalo, concorrência e comportamento de lotação estão aprovados; reservas concorrentes não excedem capacidade nem perdem atualizações silenciosamente. |
| Fila sem atribuição | Política para entrada, ordenação, reserva/atribuição, retirada, reentrada e indisponibilidade do responsável está definida; sem regra homologada, fluxo não é ativado. |
| Prioridades e desempate | Valores, critérios, empates, exceções e permissão de alteração são explícitos; sistema não deduz prioridade de perfil pessoal ou atributo sensível. |
| Prazos: horas corridas ou úteis | Unidade do prazo, calendário, início, pausa, retomada, reabertura, vencimento e mudança de vigência estão definidos por fluxo; nenhuma unidade ou relógio é inferido. |
| SLA e escalonamento | Gatilhos, destinatários, limites, pausa/reinício, reabertura, escalonamento e alertas são aprovados; alerta não ocorre fora do estado/escopo autorizado. |

Todos os itens aplicáveis precisam de cenários nos limites e evidência reproduzível ligados ao ambiente/versão conforme D00-18; homologação do checkpoint registra D00-14. Se qualquer parâmetro, regra civil, fronteira M25/M11 ou resultado concorrente permanecer ambíguo, M02 fica em 02C.

### Saída obrigatória do checkpoint 02D

02D só passa para 02E após cada campo adicional ou lista extensível ser explicitamente aprovada como recurso fechado e allowlisted. “Extensível” não autoriza criar campos, categorias ou valores arbitrários em runtime; nenhum dado clínico ou pessoal sensível entra como campo administrativo por conveniência.

| Controle | Evidência funcional exigida para aceite de 02D |
|---|---|
| Inventário do campo | Nome técnico e rótulo, definição, finalidade, domínio consumidor e responsável têm aprovação; campo sem owner/uso definido não existe no sistema. |
| Necessidade e classificação | Necessidade/minimização, classificação pessoal/sensível, base/finalidade e hipótese de compartilhamento são documentadas; dado vedado ou sem base fica indisponível. |
| Tipo e validação | Tipo, nulabilidade, limites, formato, enumeração e regra de validação são definidos; valor inválido é recusado no servidor e não só ocultado pela interface. |
| Acesso | Leitura e escrita identificam papel, capacidade específica, unidade, vínculo, finalidade e campos; APIs/RPCs, consultas, relatórios e RLS não ampliam a allowlist. |
| Opções extensíveis | Cada lista permitida aponta para catálogo aprovado, gestor/leitor, escopo, valores permitidos e ciclo de vida; não aceita texto arbitrário, opções clínicas ou expansão de alçada. |
| Histórico e retenção | Alterações preservam versão, autoria e referências históricas segundo política aprovada; retenção, correção e descarte respeitam D00-03 sem exclusão física fora do ciclo aprovado. |
| Integração e exportação | Consumidores, busca, métricas, logs, backup e eventual exportação são avaliados; campo não vaza por endpoint/relatório/telemetria nem passa a ser exportável por inclusão. |
| Mudança posterior | Inclusão, alteração, desativação e remoção exigem nova revisão de finalidade/acesso/impacto e trilha; mudança de definição não reinterpreta silenciosamente dado já gravado. |

Todos os campos/opções aprovados precisam de cenários de permissão positiva/negativa, validação, isolamento, histórico e exposição indireta conforme D00-18; decisão homologada sob D00-14. Qualquer item indefinido mantém M02 em 02D e não permite avançar a 02E.

### Saída obrigatória do checkpoint 02E — aceite integrado de M02

02E só conclui M02 e libera a Parte 03 quando os itens abaixo forem aprovados em conjunto. A aprovação de um catálogo não compensa falha em outro; cenários genéricos não substituem rastreabilidade às 17 funções M02.

| Verificação integrada | Evidência exigida para concluir M02 |
|---|---|
| Cobertura funcional completa | Matriz liga as 17 funções-base listadas no catálogo M02 e todos os parâmetros operacionais aplicáveis de D00-09 a requisitos, entidade/catálogo, capacidade RBAC, regra RLS, consumidores e casos de teste; itens sem nome canônico, caso ou decisão permanecem bloqueadores. |
| Autorização | Para cada ação/recurso/papel/unidade aplicável, prova positiva e negativa demonstra concessão explícita, leitura allowlisted, ausência de herança e revogação conforme estado atual. |
| Ciclo de vida e histórico | Criar, editar, inativar/reativar quando permitido, vigência, versão, referência histórica e proibição de exclusão física são consistentes nos fluxos consumidores. |
| Integridade transacional | Concorrência, idempotência quando aplicável e falha entre configuração e trilha resultam em estado completo ou nenhuma alteração; sem duplicidade ou sobrescrita silenciosa. |
| Isolamento por unidade | Consultas, seleção, mutações e canais indiretos não atravessam unidade sem delegação/capacidade aprovada; setor M01 respeita estado e vínculo. |
| Validação de parâmetros e privacidade | Limites temporais, valores, campos extras, documentos, logs e telemetria respeitam decisões aprovadas; nenhum padrão, campo ou exposição é inferido. |
| Canais de acesso | A evidência cobre UI, servidor/API, RPC, consultas SQL/RLS e Storage/relatórios quando aplicáveis; canal não implementado ou não observado não conta como aprovado. |
| Registro do aceite | Resultados PASS/FAIL, versão/commit, ambiente, fixtures, artefatos e responsável são reproduzíveis conforme D00-18; homologação formal registra D00-14 e pendências inexistentes. |

TC073–TC084 permanecem TODO e não cobrem sozinhos as 17 funções-base nem todos os parâmetros de D00-09; as lacunas da matriz de aceite precisam virar cenários aprovados em D00-18 antes da execução/homologação. Falha, ausência de canal verificável ou decisão pendente mantém M02 em 02E e a Parte 03 fechada.

## Checkpoints internos da Parte 03

A Parte 03 reúne M03 (CRM social) e M04 (origens/indicações). Os checkpoints abaixo são candidatos de sequência, não autorizam coleta, consulta, migração ou uso de dados reais. Cada avanço depende da homologação do checkpoint anterior, dos gates aplicáveis e de evidência por canal. O aceite 03G conclui a Parte 03 e só então libera a Parte 04.

| Checkpoint | Funções abrangidas | Condição para avançar |
|---|---|---|
| 03A — Cadastro e proveniência | Cadastro regular e provisório; criar/editar identidade; ID institucional; campos mínimos; atribuição funcional separada do autor técnico; `created_at`, `created_by` e `origin_unit_id` determinados no servidor a partir de sessão e contexto de unidade autorizados. | D00-03/04/15/16/23 resolvidas para o escopo; campos, finalidade, população etária e acesso homologados; gravação nega sessão, vínculo ou unidade ausente/ambígua e payload de proveniência forjado. Casos sintéticos devem cobrir TC085–TC088 e incluir a lacuna de forja de autoria/unidade apontada na auditoria 461. |
| 03B — Pesquisa e leitura mínima | Pesquisa por nome, nome parcial, CPF somente se aprovado, telefone e ID institucional; paginação e resposta de ausência sem enumeração entre unidades/campos. | D00-03/16 e limites de busca aprovados; TC090–TC091 demonstram leitura autorizada e negação por campo, ação, vínculo e unidade em UI/API/consultas, sem revelar existência por erro, contagem, ordenação ou paginação. |
| 03C — Contatos, endereços e ciclo de vida | Histórico de endereços e contatos; canais distintos; atualização; inativação e reativação; histórico cadastral e autoria. | D00-03/15/16 definem necessidade, finalidade, retenção, acesso e efeito sobre serviços/consultas; TC092/TC095 demonstram histórico preservado e negação de contato/envio presumido. Dados de contato não implicam autorização de comunicação. |
| 03D — Duplicidade e unificação | Detecção/sinalização de possível duplicidade, revisão humana, unificação autorizada e reversão compensatória auditada. | D00-03/15/16 definem campos, autoridade, justificativa, resolução de conflitos e retenção; TC087–TC089 e TC093–TC094 cobrem falso positivo, ausência de merge automático, atomicidade/idempotência, referências, identidade absorvida e reversão sem apagar o evento original. |
| 03E — Origem e indicação M04 | Registrar separadamente origem do primeiro contato, canal, origem da visita, origem da solicitação e encaminhamento recebido; distinguir M04 do encaminhamento expedido em M08; limitar identificação de terceiros à finalidade assistencial. | D00-02/03/16 homologa evento/cadastro canônico, vocabulários, finalidade e acesso; TC096 cobre dimensões, ausência explícita, opções aprovadas e negação de inferência/uso político. A matriz RLS conceitual M04 em `POLITICAS_RLS.md` depende da entidade canônica, detalhamento por campo/canal e homologação antes de schema/ativação. Aprovar o evento M04 não aprova métricas Q014–Q016; fórmula e relatório são gates próprios das partes correspondentes. |
| 03F — Importação autorizada | Importação somente após aprovação de fonte, base, acesso, mapeamento, reconciliação e descarte da origem. | D00-12/03/16/23 homologadas; TC097 cobre modo de validação, erro por linha, retry idempotente, proveniência, reconciliação e preservação da fonte. Sem aprovação, nenhuma gravação de importação é executada. |
| 03G — Aceite integrado | Todas as funções de 03A–03F, políticas RLS/ACL, auditoria, UI, APIs/RPC, SQL e exportação/relatórios quando aplicáveis; privacidade por campo, finalidade e unidade. | Matriz de rastreabilidade liga cada função do catálogo M03/M04 a requisito, permissão, entidade, regra RLS e caso; TC085/TC092 verificam trilha de auditoria sem valores pessoais em logs gerais. TC085–TC097 e lacunas adicionais passam com fixtures sintéticas no destino D00-23, revisão técnica/privacidade e homologação D00-14/18. Qualquer caso ou canal sem evidência mantém a Parte 03 aberta e a Parte 04 fechada. |

Reprovação mantém o trabalho no checkpoint corrente. D00-04 bloqueia dados de menores até decisão e salvaguardas aprovadas; D00-12 bloqueia importação; D00-02 bloqueia a entidade/evento de origem M04. Nenhuma funcionalidade pode ser liberada apenas por estar pronta na interface ou no banco.

## Checkpoints internos da Parte 09

A Parte 09 é um único marco principal, mas só avança após homologar, nesta ordem, os checkpoints internos abaixo. Eles não alteram a contagem oficial de 18 marcos: M21 fornece integridade de estoque antes de M20 reservar/entregar benefícios; M22 integra doações materiais a M21, enquanto escrituração financeira pertence à Parte 14.

| Checkpoint | Escopo | Condição para o próximo checkpoint |
|---|---|---|
| 09A | M19 — famílias e assistência | Finalidade/campos mínimos, salvaguardas de menores, escopo por caso e revisão humana aprovados e testados. |
| 09B | M21 — cadastro e movimentação de estoque | Unidades de medida, lotes, reservas, integridade, ajustes e segregação de funções aprovados e testados. |
| 09C | M20 — critérios, aprovação e entrega de benefícios | Elegibilidade/alçadas/recurso aprovados; reserva e entrega reconciliam com M21 sem duplicar ou gerar saldo negativo. |
| 09D | M22 — doadores, parceiros e doações | Recebimentos/destinação/restrições testados; doação material integra estoque; aceite completo libera a Parte 10. |

Reprovação mantém a equipe no checkpoint atual. O aceite 09D é necessário antes de iniciar a Parte 10.

## Checkpoints internos da Parte 10

A Parte 10 é um marco principal M12–M14, com aceite independente por especialidade. Os checkpoints não alteram a contagem oficial; o próximo só inicia após revisão técnica/de privacidade e homologação do anterior.

| Checkpoint | Escopo | Condição para avançar |
|---|---|---|
| 10A | M12 — Medicina e Enfermagem | Habilitações, protocolos, registros por profissão, escopo e testes negativos aprovados. |
| 10B | M13 — Psicologia | Sigilo psicológico, vínculo terapêutico, documentos, segregação e revisão de acesso aprovados. |
| 10C | M14 — Fisioterapia | Habilitações, planos/sessões, materiais, modalidade e segregação aprovados; aceite 10C libera a Parte 11. |

Reprovação mantém o trabalho no checkpoint atual. Nenhuma especialidade acessa prontuário de outra apenas por pertencer à saúde ou à hierarquia.

## Checkpoints internos da Parte 11

A Parte 11 continua sendo um marco principal. A preparação da equipe (M16) precede a operação domiciliar (M15), pois designação e disponibilidade são pré-requisitos.

| Checkpoint | Escopo | Condição para avançar |
|---|---|---|
| 11A | M16 — equipes, integrantes, turnos, disponibilidade e designações | Integrantes, vínculos profissionais, unidade, turnos, substituições e acesso mínimo estão homologados/testados. |
| 11B | M15 — solicitações e operação Home Care | Endereço/tarefa, agenda, designação, deslocamento, ocorrência e conclusão logística são testados; aceite libera Parte 12. |

Reprovação mantém o trabalho no checkpoint atual. O estado logístico nunca substitui registro ou conclusão clínica em M13/M14.

## Checkpoints internos da Parte 12

A Parte 12 é um marco principal, com preparação de recursos antes da escala/deslocamento de motoristas.

| Checkpoint | Escopo | Condição para avançar |
|---|---|---|
| 12A | M18 — cadastro, disponibilidade e manutenção da frota | Responsáveis, estado do veículo, documentação, manutenção, odômetro e disponibilidade homologados/testados. |
| 12B | M17 — jornada, deslocamento e abastecimento | Designação, motorista, rota, evento de saída/retorno, combustível, ocorrências e alocação rastreáveis; aceite libera Parte 13. |

Reprovação mantém o trabalho no checkpoint atual. Transporte de beneficiários só é ativado se D00-10 aprovar esse escopo e salvaguardas.

## Checkpoints internos da Parte 13

M23 é um marco principal executado em sequência, sem alterar a contagem oficial:

| Checkpoint | Escopo | Condição para avançar |
|---|---|---|
| 13A | Cursos, turmas, professores, calendário e capacidade | Catálogo, docentes, recursos, calendário e limite de turma aprovados e testados. |
| 13B | Pré-inscrição, matrícula, responsável e lista de espera | Fluxo interno, salvaguardas de menores, capacidade, transferência e acesso aprovados e testados. |
| 13C | Diário, frequência, avaliação, conclusão e certificado | Regras de presença/conclusão/certificação homologadas e auditadas; aceite libera Parte 14. |

Reprovação mantém o trabalho no checkpoint atual. Estudantes não recebem login, portal, autoinscrição nem conta; somente equipe autorizada registra as informações.

## Checkpoints internos da Parte 14

M24–M31 formam um marco principal com aceite sequencial; cada checkpoint mantém acesso mínimo e não antecipa o seguinte.

| Checkpoint | Escopo | Condição para avançar |
|---|---|---|
| 14A | M25 RH e M26 tarefas/processos | Cadastro funcional separado da conta de acesso; responsáveis, delegações, prazos e histórico aprovados. |
| 14B | M27 patrimônio e M29 documentos | Cadastro, empréstimo, custódia, transferência, inventário, manutenção/baixa, vínculo M27–M18, alçadas, classificação documental, autorização Storage e janela de exposição/cache homologados e testados. |
| 14C | M28 financeiro | Categorias, fundos, alçadas, conciliação, prestação e fronteira contábil homologadas; nenhuma operação financeira ambígua libera 14D. |
| 14D | M30 ocorrências/incidentes e M31 Ouvidoria | Confidencialidade, anonimato, resposta, investigação e segregação de acesso aprovados/testados. |
| 14E | M24 eventos e ações sociais | Capacidade, equipe, recursos, custos, presença, benefício/estoque e relatório reconciliados; aceite libera Parte 15. |

Reprovação mantém o trabalho no checkpoint atual. Canais de comunicação externos seguem bloqueados até Parte 15. Cada checkpoint libera apenas o próximo da sequência; registrar aceite nominal com versão/commit, ambiente, escopo, requisitos, resultados dos testes e evidências rastreáveis. Caso TODO, sem evidência ou reprovado, decisão pendente aplicável, revisão incompleta ou ausência de homologador mantém o gate fechado.

## Regra de aceite

Cada marco tem escopo, perfis, dados, regras, riscos, critérios e evidências próprios. Para avançar: testes automatizados/funcionais e de segurança aplicáveis aprovados; RLS, autorização de API/RPC e Storage verificados; migrações versionadas; auditoria e tratamento de erros verificados; documentação atualizada; revisão de PR concluída; responsável institucional homologa. Não há homologação por porcentagem ou mera conclusão do código.

## Ambientes

- O solicitante esclareceu em 2026-12-05 que `ephujmowttoqckmlizpm` é DEV e está reservado à Vercel Preview. Snapshots: em 2026-12-06, `[identificador de deployment omitido]` respondeu 200; em 2026-12-09, `[identificador de deployment omitido]` estava em `staging` e `/api/ready` 503; smoke anterior de 12/12 para `[identificador de deployment omitido]` registrou `/` e `/api/health` 200 e `/api/ready` 503 por cadastro público habilitado. Revalidação Vercel atual de 12/12: `[identificador de deployment omitido]` READY, `target=null`, sem aliases; SSO ativo e projeto `live=false`. Metadados não confirmam target Preview, acesso público, status do domínio ou Production; rotas não foram testadas nesta revalidação. Production Supabase separado não está selecionado; os gates da 01B continuam pendentes.
- Hospedagem de desenvolvimento/preview selecionada: Vercel `amigosolidariosofc`.
- Produção: projeto e credenciais separados; não provisionar nem publicar até autorização específica e gate institucional de privacidade/operação.

## Contagem do progresso

Use somente os marcos 00–17. Checkpoints A/B/C podem ter aceite interno dentro da parte, mas não são marcos principais adicionais. O dashboard não pode afirmar homologação sem evidência registrada.
