# SRS — SIGS 2.1 + adendo 2.2

**Estado:** rascunho para homologação da Etapa 00. Requisitos e permissões sem decisão permanecem TODO e negados por padrão.

## 1. Contexto e limites

Aplicação web interna em português do Brasil, responsiva para desktop, tablet e celular. Uma instituição pode ter várias unidades. Arquitetura proposta: monólito modular Next.js/TypeScript, PostgreSQL/Supabase Auth/RLS/Storage e Vercel; REST/RPC para operações autorizadas. Ambientes são isolados.

## 2. Requisitos funcionais comuns

| ID | Requisito |
|---|---|
| FR-001 | O sistema autentica cada funcionário por conta individual; não há cadastro público nem conta de beneficiário. |
| FR-002 | O sistema mantém vínculo explícito de usuário, perfil, unidade, setor, validade e estado funcional. |
| FR-003 | O backend autoriza cada ação por recurso, ação e contexto; a UI não substitui autorização de servidor/banco. |
| FR-004 | Toda operação crítica registra usuário, horário, ação, entidade, resultado e justificativa aplicável. |
| FR-005 | O CRM mantém identificador institucional único; CPF pode faltar em cadastro provisório. Coleta, pesquisa, normalização e unicidade de CPF dependem de necessidade/finalidade, base legal, retenção e acesso homologados (D00-03/D00-16); conflitos não revelam registro fora do escopo e duplicidades exigem resolução humana autorizada, sem merge automático. |
| FR-006 | Uma visita pode gerar várias solicitações e atendimentos; solicitações podem existir sem visita; check-out não fecha protocolos. |
| FR-007 | Agendamento, encaminhamento e atendimento realizado são eventos distintos para contagem e histórico. |
| FR-008 | Protocolos têm responsável, transições válidas, prazos, resultado e trilha de atualização; exceções são justificadas. |
| FR-009 | A agenda bloqueia conflito incompatível e preserva cancelamentos, faltas e reagendamentos. |
| FR-010 | Relatórios definem período, fonte, filtros, inclusões/exclusões e proteção contra reidentificação. |
| FR-011 | Grants entre unidades são condição de compartilhamento, não permissão de papel: leitura exige também a capacidade explícita `beneficiary.admin_timeline.read`, atribuída ao destinatário e homologada. O acesso limita-se à linha do tempo administrativa do beneficiário/unidades/período definidos; não concede acesso clínico ou a outros módulos. Quando o Diretor for destinatário, o Super Admin aprova sem ver conteúdo nem texto livre; códigos controlados de motivo/finalidade são proposta técnica pendente de homologação. |
| FR-012 | Dados de desenvolvimento são fictícios; dados reais dependem de autorização e governança institucional. |
| FR-013 | A recepção pesquisa a identidade central antes de iniciar um formulário. Os métodos de busca ficam sujeitos à autorização por campo, escopo e finalidade; CPF e telefone não podem ser usados para enumeração. |
| FR-014 | As solicitações F01–F08 se vinculam a um único cadastro central de beneficiário e ao serviço correspondente; abrir nova solicitação não duplica a pessoa. |
| FR-015 | O sistema prevê formulários específicos versionados por serviço e solicita somente campos aplicáveis ainda ausentes, quando sua necessidade e autorização estiverem homologadas. O schema e a UI não podem habilitar coleta antes desse gate. |
| FR-016 | Data/hora, autoria e unidade de registro são geradas no servidor; versões novas de formulário não alteram o significado dos registros antigos. |
| FR-017 | Campos clínicos e identificadores de saúde são segregados e negados por padrão. Acesso depende de finalidade, perfil profissional, habilitação e vínculo assistencial explicitamente aprovados. |
| FR-018 | M36 (Currículos e Empregabilidade) e M37 (Equipamentos Hospitalares e Assistivos) são propostas de expansão; funções complementares, documentos e indicadores permanecem candidatos até homologação própria. |

## 2.1 Requisitos candidatos derivados das perguntas de gestão

Cada pergunta da matriz Q001–Q280 tem um requisito candidato correspondente `FR-Q001`–`FR-Q280` (vínculo 1:1). Q001–Q215 derivam das categorias/faixas explicitadas no §11 do SIGS 2.0 e também organizadas no §11 do SIGS 2.1; Q151–Q215 têm detalhamento de domínio adicional em M16–M18 do SIGS 2.0. As fontes não fornecem enunciados literais pergunta a pergunta, portanto as redações Q001–Q215 foram elaboradas internamente. Q216–Q250 são propostas adicionais da equipe. Q251–Q280 são propostas do solicitante apresentadas em 14/12/2026 e aguardam homologação de fontes, fórmulas, escopo e privacidade. Nenhuma redação Q001–Q250 é transcrição literal. A homologação do baseline e das métricas continua pendente. A declaração comum desses requisitos é: **o SIGS deve oferecer aos perfis autorizados uma forma verificável de responder à pergunta associada, por relatório, consulta ou análise humana documentada, usando fonte, método, período, filtros, escopo e proteções de privacidade aprovados para aquela pergunta.** A pergunta na coluna `Question` da matriz especifica o resultado informacional individual.

Esses IDs tornam a rastreabilidade explícita, mas não aprovam a coleta nem a métrica: o estado do requisito acompanha `QuestionStatus`. Q001–Q215 são candidatos derivados do escopo; Q216–Q250 são propostas; Q251–Q280 são propostas do solicitante em 14/12/2026. Todos aguardam homologação. Até fórmula/fonte, campos, papéis, escopo, critério e teste da linha serem homologados, a função correspondente não pode ser ativada nem tratada como requisito concluído. Questões qualitativas exigem fonte e análise humana; não podem virar decisão automatizada.

## 3. Requisitos por módulo

O inventário abaixo representa os 35 módulos SIGS 2.1 e dois módulos propostos no adendo 2.2. Os oito formulários recebidos da equipe integram os fluxos existentes das Partes 02–05; não criam marcos adicionais. O catálogo completo está em `CATALOGO_FUNCIONALIDADES.md`. Cada módulo deve ser detalhado em casos de uso, campos, estados, atores e aceite antes de sua parte.

| Módulo | Funções previstas | Entrega |
|---|---|---|
| M01 Fundação | Autenticação, MFA, sessões, funcionários, unidades, funções, permissões e auditoria | Parte 01 |
| M02 Configuração | Parâmetros versionados por unidade/serviço: setores M01 como referência; serviços, especialidades, categorias, motivos de visita/cancelamento/desistência, origens/canais, tipos de solicitação/resultado, prioridades, horários, prazos, documentos e campos allowlisted; calendário/fuso, feriados/fechamentos, capacidade/recursos, fila sem atribuição e SLA quando aprovados em D00-09. Não altera identidade/estado de unidade/setor; expediente não substitui jornada M25 nem agenda M11; leitura/gestão são explícitas por recurso e escopo. | Parte 02 |
| M03 CRM | Cadastro único, contatos, endereços, duplicidade, inativação e histórico | Parte 03 |
| M04 Origens | Origem e indicação assistencial; proibição de atributos eleitorais | Parte 03 |
| M05 Recepção | Visitas, check-in/out, triagem administrativa e encaminhamento | Parte 04 |
| M06 Filas | Filas por unidade/setor, chamada, transferência e desistência | Parte 04 |
| M07 Solicitações | Protocolo, estado, responsável, prazo, resultado e pendência | Parte 05 |
| M08 Encaminhamentos | Setor destinatário, aceite, retorno e histórico | Parte 05 |
| M09 Atendimentos | Atividade, modalidade, responsável, resultado operacional | Parte 06 |
| M10 SLA | Acompanhamento manual de solicitação e prazo na Parte 05; retorno/resultado ligado ao atendimento administrativo na Parte 06; alertas e métricas básicas somente nos recortes M33/M34 da Parte 08, com calendário, estados e fórmulas homologados | Partes 05, 06 e 08 (M33/M34) |
| M11 Agenda | Disponibilidade, agendamento, conflito, falta, cancelamento e reagendamento | Parte 07 |
| M12 Medicina/enfermagem | Registro profissional autorizado e segregado | Parte 10 |
| M13 Psicologia | Sessões e notas sigilosas limitadas ao vínculo profissional | Parte 10 |
| M14 Fisioterapia | Avaliação, plano, sessões, materiais e evolução | Parte 10 |
| M15 Home Care | Designação, endereço de visita, chegada e fechamento; clínico separado por profissão | Parte 11 |
| M16 Equipes externas | Equipes, atribuições, tarefas e ocorrências | Parte 11 |
| M17 Motoristas | Jornada, viagem, km, checklist e ocorrência própria | Parte 12 |
| M18 Frota | Veículos, documentos, combustível, manutenção e custos | Parte 12 |
| M19 Assistência | Famílias, integrantes e avaliação assistencial | Parte 09 |
| M20 Benefícios | Solicitação, análise, aprovação, reserva, entrega e comprovação | Parte 09 |
| M21 Estoque | Itens, lotes, entradas, reservas, saídas e inventário | Parte 09 |
| M22 Doações | Doadores, parceiros, recebimentos e vínculo com estoque | Parte 09 |
| M23 Educação | Cursos, turmas, matrícula, lista de espera, frequência e conclusão | Parte 13 |
| M24 Eventos | Eventos, ações sociais, equipe e recursos | Parte 14 |
| M25 RH | Funcionários, unidade, jornada, escala e ausências | Parte 14 |
| M26 Processos internos | Tarefas, responsáveis, prazos e aprovações | Parte 14 |
| M27 Patrimônio | Bens, alocação e manutenção | Parte 14 |
| M28 Financeiro | Transações, orçamento, centros de custo e prestação de contas | Parte 14 |
| M29 Documentos | Anexos privados, classificação, validade e acesso autorizado | Parte 14 |
| M30 Ocorrências | Eventos operacionais, incidentes e providências | Parte 14 |
| M31 Ouvidoria | Reclamações, sugestões, denúncias, protocolo e resposta restrita; anonimato condicionado a D00-22 e a arquitetura validada contra reidentificação | Parte 14 |
| M32 Comunicação | Mensagens institucionais e integrações após base legal/aprovação | Parte 15 |
| M33 Automações | Parte 08: notificações internas no SIGS para fluxos homologados; Parte 15: integrações e comunicação externa autorizadas | Partes 08 e 15 |
| M34 BI | Parte 08: indicadores operacionais básicos agregados e aprovados; Parte 16: capacidade, metas, relatórios personalizados e impacto agregado | Partes 08 e 16 |
| M35 IA gerencial | Consultas e relatórios sobre fonte autorizada, com revisão humana | Parte 17 |
| M36 Currículos e Empregabilidade (proposto) | Candidato, currículo privado, qualificação, encaminhamento autorizado e resultado confirmado; não compartilhar com empresas sem autorização/finalidade aprovada | Fases correspondentes a serviços sociais/educação, após aprovação do módulo |
| M37 Equipamentos Hospitalares e Assistivos (proposto) | Solicitação e possível controle patrimonial/disponibilidade; empréstimo, reserva, devolução, higienização e manutenção são complementos candidatos | Fases assistenciais/estoque correspondentes, após aprovação do módulo |

### Formulários F01–F08 e fases de dependência

Requisitos de campo recebidos pela equipe em 03/12/2026: F01 atendimento institucional com Santiago (data automática, indicação, nome, endereço, bairro, nascimento, telefone); F02 Falar com Márcia (atendimento profissional: data automática, indicação, nome, RG, CPF, nascimento, Cartão SUS, endereço, bairro, CEP, telefone); F03 Currículo (data automática, indicação, nome, endereço, bairro, nascimento, telefone); F04 Psicologia presencial, F05 Fisioterapia presencial, F06 Psicologia Home Care e F07 Fisioterapia Home Care (data automática, indicação, nome, RG, CPF, nascimento, Cartão SUS, endereço, bairro, CEP, telefone e profissional designado); F08 Equipamentos hospitalares (data automática, indicação, nome, endereço, telefone e equipamento solicitado). Campos sensíveis só podem ser coletados após aprovação da necessidade, finalidade, base legal, retenção, acesso e salvaguardas clínicas.

| Parte existente | Responsabilidade relacionada aos formulários |
|---|---|
| 02 | Catálogo/configuração dos serviços e definição versionada de campos por serviço, somente após homologação |
| 03 | Identidade central do beneficiário, pesquisa autorizada e informação estruturada de indicação, sem cadastros paralelos |
| 04 | Interface da recepção, seleção de formulário e reutilização do cadastro existente |
| 05 | Solicitação/protocolo vinculado à pessoa e serviço, com encaminhamento e histórico conforme permissões aprovadas |

As expansões M36/M37 e os campos complementares propostos não têm aceite automático. Os 18 marcos do roadmap permanecem inalterados.

## 4. Requisitos não funcionais

- Segurança: menor privilégio, negação padrão, RLS, MFA, criptografia em trânsito/armazenamento, controle de sessão e proteção contra abuso.
- Privacidade: minimização, finalidade, base legal e retenção a homologar; dados clínicos e de menores com controles específicos.
- Integridade: transações, constraints, idempotência, detecção de concorrência e trilha de auditoria íntegra, protegida contra alteração ou supressão silenciosa. Retenção e descarte controlado seguem a política homologada (D00-03); imutabilidade técnica não é presumida.
- Disponibilidade, p95, RPO/RTO, acessibilidade e carga: alvos do documento mestre são propostas; validar em homologação e orçamento antes de assumir SLA.
- Operação: backups automatizados com restauração testada, monitoramento, gestão de incidentes e rollback.
- Compatibilidade: navegadores e critérios WCAG devem ser definidos no plano de qualidade.

## 5. Interfaces e dados

Interfaces incluem navegador web, Supabase Auth, PostgreSQL/RLS, APIs/RPC, Storage privado e integrações futuras autorizadas. Chaves `service_role` nunca vão ao navegador. Identificadores e colunas do DER são candidatos até revisão da Etapa 00.

## 6. Segurança e estados de requisito

Use estados TODO/DOING/TESTING/PASS/BLOCKED somente com evidência. Requisitos críticos de autorização, segregação clínica, integridade e auditoria sem teste positivo/negativo bloqueiam homologação. A matriz Q001–Q280 rastreia perguntas de gestão; ela não substitui os IDs FR acima nem dá autorização para coletar dados. As 20 RN081–RN100 propostas no adendo não se tornam regras aprovadas até homologação institucional.
