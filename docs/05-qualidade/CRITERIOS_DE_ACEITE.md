# Critérios de aceite — SIGS 2.1

**Estado:** critérios base para homologação; critérios por campo/consulta serão detalhados por requisito e parte.

## Etapa 00 — engenharia de requisitos

- Baseline 2.1 e decisões anteriores estão reconciliados; itens decididos, propostos e pendentes estão separados.
- PRD, SRS, 80 regras, fluxos, DER, dicionário de dados/indicadores, RBAC/RLS, arquitetura, testes e backlog foram revisados.
- Q001–Q250 têm enunciado correto, status, vínculo 1:1 ao FR candidato definido no SRS, fonte/fórmula, módulo, perfil/escopo, aceite e teste ou bloqueio explícito; um vínculo candidato não libera a métrica sem homologação dos detalhes.
- 215 perguntas consolidadas são distintas das 35 ampliações ainda propostas.
- Decisões institucionais pendentes têm dono e parte de resolução; nenhuma suposição é tratada como aprovada.

## Parte 01 — Fundação

### Cobertura funcional obrigatória

- Login individual e recuperação de senha usam o provedor de identidade aprovado; não há cadastro público nem tabela própria de senhas. Recuperação não revela existência de conta, aplica limitação e protege link/token contra replay, redirecionamento externo e exposição em logs/Referrer. Recuperação de fator de `SUPER_ADMIN` exige processo independente, identidade verificada e auditoria; senha ou e-mail isolados não removem MFA nem concedem papel (processo ainda sujeito a D00-15/16).
- Criação administrativa, ativação/inativação e bloqueio de funcionário desligado exigem ator autorizado, vínculo institucional válido e trilha de auditoria. Convite, se adotado, precisa ser restrito à identidade indicada, temporal e de uso controlado; o link não concede papel/unidade, não cria cadastro público nem permite alteração do destinatário. Credenciais temporárias não são compartilhadas. Alçadas comuns e bootstrap `SUPER_ADMIN` são processos distintos (D00-15/16).
- Conta de acesso, vínculo mínimo com funcionário, cargo de RH e papel RBAC são entidades/finalidades distintas. M01 não duplica a ficha funcional de M25; desligamento aciona revogação M01 sem apagar histórico.
- M01 mantém identidade/estado da unidade e vínculo usuário–unidade; M02 mantém catálogos/parâmetros operacionais. A 01B valida vínculos com identidades Auth exclusivamente sintéticas na stack local escolhida pelo solicitante em D00-23; até o aceite da 01A e a homologação dos demais gates aplicáveis, não se criam fixtures nem se executam migrations desta subparte. Login, provisionamento administrativo de contas e revogação operacional ficam na 01C. Sem unidade e vínculo ativos, nenhuma operação de unidade é autorizada. A criação da primeira conta `SUPER_ADMIN` exige autoridade e operador designados, identidade verificada e fluxo privado controlado, sem usuário padrão nem rota pública; MFA antes de habilitar privilégio é proposta pendente de D00-16. Bootstrap único, atômico, resistente a replay/concorrência, sem autoelevação; recuperação usa processo separado homologado. Alçada de criação/inativação e configuração técnica essencial (MFA, sessão, recuperação) só existe após aprovação D00-15/16; mudanças ficam versionadas e auditadas. TC474 planeja prova do fluxo.
- Autenticação multifator, sessões, expiração, encerramento e revogação têm política aprovada. Troca/remoção de papel, inativação e encerramento de sessão bloqueiam operações protegidas após a mudança de estado no servidor, mesmo para JWT ainda não expirado; o access token pode continuar criptograficamente válido até `exp` e isso deve ser explicitado ao usuário/admin.
- Permissões são explícitas por função e ação; a hierarquia organizacional não herda privilégios. Acumulação só ocorre por atribuição explícita de múltiplos papéis.
- A mesma decisão de autorização é aplicada na interface, APIs/RPCs, PostgreSQL/RLS e Storage. Ocultar botão não conta como controle de acesso.
- Escopo por organização, unidade, setor, vínculo e finalidade é aplicado em leituras e gravações; unidade A não consulta dados da unidade B sem autorização específica válida.
- A migration mantém exatamente uma raiz institucional: constraint física impede segunda linha, seed cria a raiz inicial; privilégios SQL efetivos de `PUBLIC`, `anon` e `authenticated` não permitem escrita ampla e `UPDATE` limita-se a colunas de metadados aprovadas, sob RLS. Isso vale também para Super Admin. Verificar grants herdados/defaults e impedir que `service_role` seja usado no fluxo de negócio para ignorar RLS. TC473 demonstra constraint, ACL/RLS e negação de bypass por `organization_id`.
- A tentativa de autoelevação, atribuição não autorizada, leitura fora do escopo e operação por conta inativa é negada e auditada sem registrar conteúdo sensível desnecessário.
- Grants entre unidades não concedem permissões de módulo nem acesso clínico; cada ação continua sujeita às permissões próprias.
- Leitura interunidades da linha do tempo exige simultaneamente a capacidade de papel `beneficiary.admin_timeline.read` e grant ativo para beneficiário, origem, destino, usuário, finalidade e período exatos; RLS revalida as duas condições no estado atual e nega se qualquer uma faltar. TC057 cobre os dois cenários de negação.
- Superadmin opera somente configurações técnicas de autenticação/autorização M01 e metadados técnicos; leitura ou gestão de catálogos/parâmetros operacionais M02 exige capacidade específica explícita no mapa RBAC. Conteúdo social ou clínico permanece negado sem papel de domínio próprio.

### Subparte 01B — instituição e unidades

- Gate de entrada: homologar D00-01 (baseline e limites da Parte 01), D00-03 (governança dos dados pessoais aplicáveis à Parte 01), D00-13 (infraestrutura/capacidade/orçamento ou adiamento formal do que não se aplicar), D00-14/15/16/18 e o aceite formal da 01A. O destino local foi escolhido em D00-23; enquanto qualquer outro gate aplicável estiver aberto, não iniciar schema de negócio nem fixtures.
- Uma migration versionada cria uma única raiz `Amigos Solidários`; constraint impede segunda raiz e papéis da aplicação não podem inserir, apagar ou trocar a chave singleton (TC473).
- Identidade e estado da unidade pertencem a M01; serviços, horários, categorias e demais parâmetros operacionais pertencem a M02. Nenhum perfil altera identidade/estado da unidade até D00-15 aprovar alçada; alterações autorizadas preservam autoria e histórico (TC448).
- Unidade inativa ou sem atribuição vigente não serve como contexto para novas operações. IDs conhecidos, payload manipulado, seleção na UI ou vínculo de outra unidade não ampliam o escopo (TC053, TC059, TC448).
- Testes de associação em 01B usam somente identidade Auth sintética criada por fixture controlada na stack local escolhida em D00-23; não implementam login, criação de conta para usuário real ou inscrição pública. Até o aceite da 01A e a homologação dos demais gates da 01B, não criar fixtures nem executar migrations desta subparte. Caso a fixture não possa ser criada/verificada com segurança, a subparte permanece aberta para depender do fluxo 01C.
- Nenhum critério conta como PASS antes da migration, ACL/RLS, APIs/RPCs e caminhos negativos serem exercitados na stack local escolhida em D00-23; enquanto os gates aplicáveis ou o aceite da 01A estiverem abertos, 01B permanece bloqueada, planejada e não homologada.

### Controles técnicos transversais

- Cada resposta HTML de produção usa nonce novo por requisição na CSP; não permite `unsafe-inline` nem `unsafe-eval`, bloqueia objetos e frames, restringe `base-uri`/`form-action` e inclui `upgrade-insecure-requests`. O nonce aplicado aos scripts deve coincidir com o cabeçalho da resposta.
- Em desenvolvimento, exceções de CSP limitam-se ao diagnóstico necessário e ao HMR em WebSocket de loopback; não podem alcançar a configuração de produção.
- Quando Auth browser Supabase for habilitado, `connect-src` permite somente `'self'`, HMR de loopback exclusivamente em desenvolvimento e a origem exata retornada pela configuração Supabase validada; ausência/configuração inválida não libera origem externa e wildcard de domínio Supabase é proibido.
- Cabeçalhos de proteção contra MIME sniffing, enquadramento e vazamento de referrer estão presentes; `X-Powered-By` não é exposto.
- No Vercel, o deployment HTTPS deve responder com `Strict-Transport-Security: max-age=63072000` (padrão documentado da plataforma); validar o header após publicar. O smoke local HTTP não comprova HSTS.
- Testes unitários, smoke HTTP e TC461 verificam política, nonces por ambiente e bloqueio no navegador de script inline sem nonce em produção. Repetir a validação após implementar os fluxos de autenticação em 01C, antes de habilitá-los.
- O Proxy de autenticação renova a sessão e propaga cookies atualizados à requisição e à resposta; respostas que atualizam a sessão aplicam os cabeçalhos anti-cache recebidos pelo callback SSR (`Cache-Control`, `Expires` e `Pragma`) para impedir cache compartilhado de conteúdo autenticado. Server Components podem ignorar a escrita que não suportam; falhas em Server Actions/Route Handlers não podem ser ocultadas como sucesso.

### Evidência de aceite

Antes da implementação, cada função acima precisa de ator, pré-condições, resultado esperado, escopo de dados e cenário negativo aprovados. TC448–TC450 cobrem as fronteiras M01/M02/M25; TC461 e TC466 verificam controles HTTP/CSP. Os valores e alçadas continuam sujeitos à homologação. Na homologação, evidências devem cobrir cada canal de acesso aplicável, inclusive API/RPC, SQL/RLS e Storage; qualquer caminho sem verificação mantém a Parte 01 aberta.

O aceite de revogação deve comprovar que mudança de conta/papel/unidade/grant nega novas operações via estado atual; revogação de sessão individual testa JWT ainda válido e não afeta outras sessões. Time-box/inatividade seguem semântica do provedor, são validados no refresh e têm residual documentado; presença em `auth.sessions` não prova sozinha validade temporal. Cobrir URLs de Storage/cache/requisições com a janela aprovada. Arquivo já baixado não é tecnicamente recolhível.

## Parte 02 — Configurações

**Critérios candidatos; aguardam definição de alçadas, parâmetros por unidade e autorização (D00-09, D00-15 e D00-16).**

- Somente funcionário com capacidade explícita para o catálogo/parâmetro específico configura esse recurso no escopo autorizado; uma permissão CFG de M02 não vale como pacote para todos os catálogos. Hierarquia, cargo e visibilidade de tela não concedem acesso.
- Leitura operacional de configuração é allowlisted por catálogo, fluxo e unidade; não há permissão genérica que libere todos os parâmetros. Especialidades só aparecem em fluxos/perfis com necessidade homologada.
- Catálogo de canais descreve opções disponíveis, mas não registra preferência individual nem autoriza contato. Catálogo de origens M02 fornece opções para M04, mas não registra chegada/encaminhamento recebido nem identifica indicante; esse evento depende de D00-02.
- Configuração utilizada por registro histórico não é apagada fisicamente; inativação impede novo uso quando aplicável e preserva a interpretação de registros anteriores.
- Alterações relevantes preservam autoria, instante, escopo e versão anterior/nova conforme política de auditoria homologada.
- Interface e servidor rejeitam referências inexistentes/inativas, respeitam o escopo de unidade e não salvam estado parcial.
- Alterações concorrentes não sobrescrevem silenciosamente outra versão; falhas transacionais mantêm consistência entre configuração e trilha.
- Campos administrativos adicionais só são habilitados após finalidade, acesso, validação, retenção e revisão de privacidade aprovados; campo clínico não se torna administrativo por configuração.
- Horários, prioridades e demais parâmetros seguem valores e regras institucionais homologados; sem parâmetros aprovados, não há valor padrão inferido.

### Critérios candidatos por função M02

Cada linha é uma função distinta para rastreabilidade. A menção não aprova valores, alçadas, entidades nem habilitação; o critério só pode ser homologado após D00-09/15/16 e cenários/evidências D00-18.

| Função | Condição de aceite da função |
|---|---|
| Escopo de unidade | Configuração referencia somente unidade ativa e autorizada; usuário não cria, inativa nem altera identidade/unidade por M02. |
| Referência a setor M01 | Nova configuração pode selecionar apenas setor ativo da unidade autorizada; M02 não altera setor nem vínculo estrutural. Histórico segue a semântica homologada em D00-15. |
| Serviços | Gestão exige capacidade própria; fluxos consumidores usam somente serviço ativo no escopo e preservam a referência histórica após alteração/inativação. |
| Especialidades | Visibilidade e gestão limitadas às capacidades e fluxos que precisem delas; nenhuma exposição a perfis sem necessidade aprovada. |
| Categorias | Categoria ativa é selecionável apenas no fluxo/unidade autorizado; mudança ou inativação preserva a interpretação de registros anteriores. |
| Motivos de visita | Opções são vinculadas ao fluxo/serviço homologado; motivo inativo não pode ser usado em novo registro e permanece inteligível no histórico. |
| Origens | Catálogo fornece somente opção categórica a M04; não registra evento de chegada, identidade de indicante, encaminhamento de saída, perfilização ou autorização de contato. |
| Canais de contato | Catálogo lista canais disponíveis; não representa preferência individual, consentimento ou autorização para enviar comunicação. |
| Tipos de solicitação | Tipos ativos são permitidos apenas nos fluxos autorizados; classificação e referências históricas não são reescritas por alterações posteriores. |
| Prioridades | Opção e ordenação seguem regra institucional homologada; inativa não pode ser atribuída a nova demanda; sem inferência por atributos pessoais. |
| Prazos | Cálculo só usa calendário, fuso, expediente, pausa e transições aprovados; sistema não infere valor nem vence caso com base em padrão não homologado. |
| Horários | Validação usa fuso e limites aprovados, incluindo fronteiras; conflito/concorrência é tratado sem sobreposição silenciosa nem gravação parcial. |
| Motivos de cancelamento | Catálogo é separado de desistência e usado apenas em transição autorizada; motivo e versão permanecem no histórico sem exclusão física. |
| Motivos de desistência | Catálogo é separado de cancelamento; transição exige fluxo/alçada aprovada e preserva motivo/versionamento para auditoria. |
| Tipos de resultado | Opções são limitadas ao fluxo consumidor e não implicam conclusão, benefício, diagnóstico ou resultado clínico sem regra própria. |
| Documentos necessários | Requisito documental é definido por fluxo e versão; não implica upload/coleta antes de finalidade, classificação, retenção e acesso aprovados. |
| Campos administrativos adicionais | Campo só é configurável por allowlist com nome, tipo, validação, finalidade, acesso e retenção aprovados; campo clínico/pessoal vedado não pode ser habilitado. |

Cobertura candidata: TC073–TC084 no plano de testes; cenários ainda não executados.

### Lacunas de rastreabilidade M02

O intervalo TC073–TC084 cobre parte do ciclo de vida de configuração, mas não comprova cada tipo de catálogo ou permissão de leitura. Não considerar M02 pronto até esses pontos receberem cenários aprovados e evidência por API/RPC e RLS, conforme D00-18.

| Função/configuração | Evidência planejada atual | Situação |
|---|---|---|
| Categoria/serviço; referência ativa/inexistente | TC073, TC075, TC079 | Cobertura representativa, ainda TODO; não estende automaticamente a outros catálogos. |
| Escopo e alteração negada em outra unidade | TC074, TC081 | Cobertura genérica de gravação/isolamento; ainda TODO e sem prova de leitura por perfil/catálogo. |
| Histórico, exclusão, concorrência e atomicidade | TC076–TC078, TC084 | Cobertura genérica do ciclo de vida; ainda TODO. |
| Horários e prioridades | TC082–TC083 | Cobertura específica candidata; ainda TODO. |
| Campos administrativos extras | TC080 | Cobertura específica candidata; ainda TODO. |
| Parâmetros operacionais de setor M01 | TC448 cobre identidade/estado estrutural M01 e edição de serviços/horários, não a configuração operacional por setor em M02 | Cenário M02 específico ausente. |
| Especialidades, motivos de visita, origens e canais de contato | Nenhum caso M02 específico | Cenários de permissão, unidade, opção ativa e distinção origem/evento ou canal/autorização ausentes. |
| Tipos de solicitação, prazos, motivos de cancelamento/desistência, tipos de resultado e documentos necessários | Nenhum caso M02 específico | Ciclo de vida, referência por fluxo consumidor e negação fora da unidade não comprovados. |
| Leitura allowlisted por papel e catálogo | TC074 aborda escrita sem permissão; TC081 isolamento de unidade | Não prova que cada perfil vê somente os catálogos necessários nem que `config.read_active` universal está ausente em runtime. |
| Capacidade de gestão específica por catálogo/parâmetro | Nenhum caso M02 específico | Não comprova que capacidade de CFG atribuída para um catálogo não permite criar, alterar ou inativar outro catálogo, nem que a tentativa cruzada é negada por API/RLS. |
| Fronteira entre privilégio técnico M01 e configuração de negócio M02 | Nenhum caso M02 específico | Não prova que `SUPER_ADMIN` com somente capacidades técnicas M01 não pode ler nem gerir catálogos/parâmetros operacionais sem grant M02 explícito; a negação deve valer por UI, API/RPC, SQL/RLS e consultas de histórico aplicáveis. |

### Lacunas de cobertura dos parâmetros D00-09

Os testes abaixo são referência parcial, não aceite dos parâmetros nem prova de M02. Casos de análise/reporting que consomem capacidade ou SLA não comprovam configuração M02 nem seus limites de execução.

| Parâmetro D00-09 | Casos existentes relacionados | Lacuna de aceite M02 |
|---|---|---|
| Calendário, dias úteis, feriados e fechamentos | Nenhum caso M02 específico | Falta validar fonte, escopo, exceções e efeito no cálculo de prazo. |
| Fuso IANA, meia-noite e transição de horário civil | TC082 cobre limite de horário genericamente | Falta testar fuso inválido, horário ambíguo/inexistente e cálculo sem deslocamento/duplicação. |
| Expediente M02 versus jornada M25 e disponibilidade M11 | TC448 cobre fronteira M01/M02 e TC425/427 usam horários em fluxos consumidores | Falta provar que cada fluxo usa fonte correta e que a configuração M02 não edita escala ou grade. |
| Capacidade, recursos e fila sem atribuição | TC426 analisa capacidade; não valida escrita/leitura da configuração M02. Nenhum caso de fila não atribuída específico | Faltam limites concorrentes, saturação, reserva/atribuição, retirada e reentrada com regra aprovada. |
| Prioridades e desempate | TC083 cobre ordem e opção inativa | Falta cobrir empate, critério completo, escopo da unidade e negação de alteração/leitura indevida. |
| Prazo corrido/útil, início, pausa, retomada, reabertura e escalonamento | TC427/TC446 consomem espera/SLA em outros módulos | Falta provar semântica de configuração e execução ponta a ponta sob calendário/fuso homologados. |
| Versionamento, retroatividade, concorrência e atomicidade | TC075–TC078 e TC084 cobrem aspectos genéricos de ciclo de vida | Falta repetir prova por tipo de parâmetro quando a semântica temporal ou reserva de capacidade muda resultado. |

Cada lacuna precisa de cenário aprovado e evidência reprodutível sob D00-18; TC073–TC084 não são suficientes para concluir 02C/02E.

Este registro identifica cobertura documental faltante; não adiciona nem declara testes executados. Atualizar o plano de testes nos checkpoints M02, depois de aprovadas entidades, permissões e cenários D00-18.

## Parte 03 — CRM social e origens

**Critérios candidatos; aguardam homologação de identidade, privacidade, acesso e migração (D00-03, D00-04, D00-12 e D00-16).**

- Cadastro provisório sem CPF não inventa documento; ID institucional é estável e único. Validação, normalização e unicidade institucional de CPF só ficam disponíveis após finalidade, base legal, retenção e acesso aprovados (D00-03/D00-16); antes disso, coleta, validação, pesquisa e restrição permanecem desativadas.
- RG, CNS e outros identificadores externos não substituem o ID institucional nem credenciais de acesso; cada tipo só pode ser coletado, pesquisado ou sujeito a unicidade após finalidade, base legal, retenção e acesso aprovados. CNS permanece limitado à necessidade do serviço de saúde; valores não aparecem em logs ou mensagens de erro.
- Em criação interativa, `created_at`, `created_by` e `origin_unit_id` são derivados/verificados no servidor a partir do relógio confiável, sessão Auth e contexto explícito de unidade ativa autorizado por M01. Payload forjado não pode atribuir autoria/unidade; ausência ou ambiguidade de sessão/vínculo/unidade nega a gravação. Importação usa proveniência separada conforme D00-12.
- Funcionário responsável pelo acompanhamento, quando aplicável, é atribuição funcional separada do ator técnico (`created_by`); não é preenchido automaticamente pelo usuário logado e só pode ser atribuído conforme vínculo, escopo e alçada homologados em D00-15/D00-16.
- Telefone compartilhado não prova duplicidade. Correspondências suspeitas são submetidas a revisão; nenhuma fusão ocorre automaticamente.
- Pesquisa por nome, CPF, telefone ou ID retorna apenas dados autorizados por campo, vínculo e unidade, inclusive em API direta e busca parcial.
- Alterações de identidade, endereço e contato preservam histórico e autoria segundo a retenção aprovada; inativar não apaga histórico nem cria credencial para beneficiário.
- Auditoria cadastral registra ator, alvo, ação, instante, resultado e escopo/unidade necessários para investigar criação, alteração, inativação/reativação, merge e negação. Guarda nomes de campos alterados quando necessário, mas não replica valores pessoais, CPF, contatos, endereço ou conteúdo do cadastro em logs gerais; leitura da trilha exige permissão própria e não libera o registro de origem.
- Unificação exige revisão humana, autorização explícita e justificativa; a operação é atômica/idempotente, preserva identidade absorvida, origem, autoria e referências rastreáveis e não pode duplicar relações em retry. Reversão não apaga o evento original: é ação compensatória autorizada e auditada, após avaliar efeitos e alterações posteriores; correspondência provável nunca mescla automaticamente (D00-03/D00-16).
- Origem do primeiro contato, canal, visita, solicitação e encaminhamento são dimensões distintas; dado ausente não é inferido, e identificação de terceiros limita-se à finalidade assistencial autorizada.
- Em M04, canais/plataformas não são inferidos como indicação nem autorizam contato de saída; identidade do indicante não é coletada por padrão. Não há grafo social ou ranking de influência política/eleitoral.
- M04 registra origem recebida/entrada; M08 registra encaminhamento expedido pela equipe. Q016 conta chegada por origem recebida e não encaminhamentos expedidos; o evento/cadastro de origem canônico precisa ser homologado antes da implementação.
- Importação permanece desabilitada até aprovação do plano de migração; ao ser habilitada, deve validar, reconciliar, evitar duplicidade em retry e preservar a fonte original.

Cobertura candidata: TC085–TC097 no plano de testes; cenários ainda não executados.

## Parte 04 — Recepção e filas

**Critérios candidatos; regras locais, prioridade, espera e acesso aguardam homologação (D00-09 e D00-16).**

- Check-in registra pessoa, unidade, ator, data/hora, motivo, modalidade e serviços autorizados; dado ausente não é inventado e informação clínica não é lançada no módulo de recepção.
- Repetição, concorrência e conflito são tratados por regra explícita/idempotência, sem visita ou passagem duplicada; ausência legítima de documento não presume inelegibilidade.
- Uma visita pode estar ligada a múltiplas solicitações, que permanecem entidades/estados próprios; check-out nunca as encerra automaticamente.
- Check-out sem atendimento, esquecimento, desistência, cancelamento e não comparecimento são distinguíveis; correção de horário preserva valor anterior, justificativa e autoria.
- Fila conserva eventos de entrada, chamada, rechamada, transferência e saída; estados inválidos e transferências sem destino/responsável requerido são bloqueados.
- Listas, busca, contagens e ações respeitam unidade/setor/profissional em UI e servidor; prioridade administrativa não autoriza decisão clínica ou acesso profissional.
- Atalhos para funções pertencentes a marcos futuros não criam gravações ou fluxos parciais antes do gate correspondente.

Cobertura candidata: TC098–TC117 no plano de testes; cenários ainda não executados.

## Parte 05 — Solicitações, encaminhamentos e SLA inicial

**Critérios candidatos; máquina de estados, prazos, calendário, alçadas e compartilhamento externo aguardam homologação (D00-03, D00-09, D00-14 e D00-16).**

- Solicitação pode existir sem visita, gera protocolo estável e preserva origem, unidade, responsável, prazo, histórico e resultado conforme campos aprovados. Retry não duplica protocolo, tarefa, alerta ou encaminhamento.
- Cada transição, atribuição, transferência, alteração de prazo, pausa, resolução, cancelamento, indeferimento e reabertura tem ator, instante e motivo quando exigido; estados terminais e transições só seguem máquina homologada.
- Resolução exige resultado obrigatório; comentário e anexo respeitam classificação, acesso e armazenamento privado.
- Encaminhamento tem origem/destino e eventos de aceite/recusa/retorno; seu envio nunca prova que atendimento foi recebido. Compartilhamento externo não ocorre antes da autorização específica.
- Tarefa de acompanhamento e alerta têm responsável/prazo/estado rastreáveis e não encerram protocolo implicitamente; conteúdo de alertas revela apenas o mínimo autorizado.
- SLA usa calendário, fuso, pausas, elegibilidade e coorte homologados. Se parâmetros/fonte não estiverem aprovados, não se declara atraso nem cumprimento calculado.
- Relatórios, API/RPC e interface respeitam a mesma autorização por perfil, unidade, vínculo e finalidade; alterações concorrentes não perdem eventos ou sobrescrevem estado silenciosamente.

Cobertura candidata: TC118–TC143 no plano de testes; cenários ainda não executados.

## Parte 06 — Atendimentos administrativos

**Critérios candidatos; situação, resultado, modalidade, responsável e alçadas dependem de homologação (D00-03, D00-06, D00-09 e D00-16).**

- Atendimento é entidade/evento distinto de agendamento, visita e solicitação; uma visita pode ter múltiplos atendimentos e o campo de visita pode ser ausente quando permitido.
- Situação e resultado são campos semânticos distintos; transições, motivos e resultados obrigatórios seguem máquina homologada. Cancelamento, falta, interrupção ou não realização não são contabilizados como atendimento concluído.
- Modalidade e responsável aplicável são validados com vínculo, unidade, serviço e autorização explícitos.
- M09 registra apenas resultado administrativo. Diagnóstico, evolução, nota terapêutica ou documento clínico pertencem a módulo profissional segregado e nunca são inferidos a partir de agenda, fila ou logística.
- Correções mantêm valor anterior, autoria e justificativa; concorrência e retries não duplicam nem deixam atendimento/auditoria parcialmente persistidos.
- Retorno necessário relaciona-se a acompanhamento de M10 apenas conforme fluxo homologado; registro administrativo não encerra protocolo automaticamente.

Cobertura candidata: TC144–TC159 no plano de testes; cenários ainda não executados.

## Parte 07 — Agenda

**Critérios candidatos; grade, capacidade, fuso, lista de espera, recorrência e alçadas aguardam homologação (D00-09, D00-11 e D00-16).**

- Disponibilidade e conflito são validados no servidor de modo transacional, por profissional e recurso; bloqueios, férias e ausências impedem reservas conforme calendário homologado.
- Visualizações diária/semanal/mensal e por setor/profissional respeitam unidade, papel e vínculo; agenda clínica/externa mostra somente dados necessários e não concede acesso clínico.
- Recorrência, encaixe, cancelamento, reagendamento e falta têm eventos, autores e transições rastreáveis; cancelamento/reagendamento não apaga o compromisso anterior.
- Lista de espera não escolhe/beneficia pessoa automaticamente sem elegibilidade, critério e ordenação formalmente aprovados.
- Reserva de sala/veículo/motorista referencia recursos autorizados e disponíveis, sem criar, administrar ou expor os cadastros desses domínios.
- Agendamento e comparecimento não são atendimento realizado; métricas usam coorte e denominador aprovados, sem contar cancelado ou falta como conclusão.
- Retry e concorrência não criam duplicatas nem duplas reservas; integrações e alertas não contornam os gates de comunicação ou módulos futuros.

Cobertura candidata: TC160–TC183 no plano de testes; cenários ainda não executados.

## Parte 08 — Gestão inicial

**Critérios candidatos; fórmulas, gatilhos, escopos, fontes e limiares de privacidade aguardam homologação (D00-02, D00-03, D00-05, D00-09 e D00-16).**

- Histórico administrativo é cronológico e auditável; UI/API não altera nem apaga trilha, e leitura interunidades exige `beneficiary.admin_timeline.read` e grant ativo coincidente. Grant não expõe conteúdo clínico nem sinais de evento omitido.
- Qualidade diferencia dado ausente, não aplicável, desatualizado e inconsistente; alerta de qualidade não corrige dado nem decide elegibilidade automaticamente.
- M33 nesta parte limita-se a notificação interna/in-app de gatilho homologado, idempotente, com destinatário autorizado e revalidação no momento da leitura; e-mail/SMS/integrações externas pertencem à Parte 15.
- M34 nesta parte limita-se a indicadores operacionais agregados e aprovados, com fórmula, unidade de contagem, fonte, período, cobertura e atualização visíveis. Pessoas, visitas, agendamentos, solicitações e atendimentos não são confundidos; tarefas e protocolos ficam separados, evento clínico conta uma vez no total, e acesso a coatendimento segue autorização profissional. Capacidade/ociosidade/sobrecarga e produtividade avançada aguardam método/limiares da Parte 16; sem ranking individual por volume bruto.
- Ausência de dado/fonte ou denominador zero resulta em lacuna/indisponibilidade definida, nunca zero ou sucesso artificial; agregados respeitam limiar contra reidentificação e restrições por perfil/unidade.
- Q009, Q018, Q134 e Q242 continuam na Parte 16; contagem/tendência simples da Parte 08 não os satisfaz. Q249 só entra após definição de catálogo, denominador e critérios de completude. Metas, capacidade, impacto e relatórios personalizados aguardam Parte 16.

Cobertura candidata: TC184–TC208 e TC418 no plano de testes; cenários ainda não executados. TC418 exige também aceite da Parte 16 quando a consulta for personalizada/avançada.

## Parte 09 — Assistência, benefícios, estoque e doações

**Critérios candidatos; critérios sociais, privacidade, alçadas e regras contábeis/operacionais aguardam homologação (D00-03, D00-04, D00-07, D00-08 e D00-16). Executar checkpoint 09A→09B→09C→09D; cada gate precisa de aceite antes do seguinte.**

- M19 coleta apenas dados familiares necessários a uma finalidade aprovada; parentesco não concede acesso, dados de menores ficam bloqueados até salvaguardas e avaliação assistencial não vira decisão clínica ou concessão automática.
- M21 mantém saldo reconciliável por movimentos efetivos, com saldo inicial conciliado, tipo/sinal, quantidade, unidade canônica, ator, motivo, origem/destino e horários de ocorrência/registro. Cada ajuste entra uma vez; quantidade e número de eventos, saldo físico, reservado, bloqueado e disponível são distintos. Conversão requer fator versionado aprovado; saldo negativo, dupla reserva, transferência parcial e alteração silenciosa são bloqueados. Consumo setorial requer alocação explícita. Demanda residual e disponibilidade se comparam no mesmo item, unidade, medida e corte; alertas de mínimo/vencimento usam limite, janela e fuso aprovados.
- M20 só aplica critérios de elegibilidade/versionamento e alçadas aprovados, registra explicação, ator e possibilidade de revisão/recurso definidos. Vedado usar ou inferir apoio político/eleitoral. Avaliação, aprovação, reserva, entrega, comprovação e encerramento são estados distintos; entrega e baixa de estoque são atômicas e idempotentes.
- M22 registra doadores/parceiros sem credenciais ou acesso a beneficiários. Doação material integra entrada de estoque somente após recebimento físico aceito e movimento conciliado, sem duplicar quantidade; transferência interna não é nova entrada institucional. Doação financeira não substitui o financeiro/contabilidade M28 da Parte 14. Termos e comprovantes permanecem privados e restrições de destinação são respeitadas.
- Indicadores de famílias, benefícios, estoque ou doações separam pessoas, pedidos, eventos e quantidades físicas; pedidos parcialmente atendidos mantêm apenas saldo residual pendente. Respeitam escopo e limiares contra reidentificação; métricas agregadas não constituem prova de impacto social.

Cobertura candidata: TC209–TC242 no plano de testes; cenários ainda não executados.

## Parte 10 — Medicina, Enfermagem, Psicologia e Fisioterapia

**Critérios candidatos; cada especialidade depende de habilitação, responsável técnico, protocolo e autorização institucionais (D00-03, D00-04, D00-06 e D00-16). Homologar separadamente 10A→10B→10C.**

- Cada operação clínica exige conta ativa, papel profissional explícito, habilitação vigente, vínculo assistencial, finalidade, unidade, ação e escopo; hierarquia, função clínica genérica ou grant administrativo não concede prontuário.
- Medicina, Enfermagem, Psicologia e Fisioterapia têm domínios de conteúdo segregados; combinação de capacidades só ocorre por atribuições explícitas e auditadas. Psicologia mantém sigilo próprio.
- Registro clínico, autoria, adendo/correção, documentos, transições e alta seguem protocolo aprovado; nenhum requisito documental inventa diagnóstico, tratamento, prescrição, exame ou desfecho.
- Indicadores derivados de clínica separam pacientes, consultas/sessões, planos e eventos; alta exige evento clínico formal e ativo/interrupção seguem estados profissionais homologados. Capacidade não duplica slots sobrepostos; utilização mantém unidade comum, zero como indisponível e valores >100% sem truncamento. Dados clínicos individuais não entram em BI básico e agregados exigem permissão/limiar aprovado (D00-02/D00-06/D00-16).
- Sessão/revogação é revalidada no servidor, UI/API/RPC/RLS/Storage aplicam a mesma autorização, logs não replicam conteúdo e exportações são negadas por padrão. Break-glass permanece desligado sem fluxo institucional aprovado.
- M13/M14 podem ter modalidade domiciliar, mas logística/endereço/rota de M15 permanecem separados; agenda, material, indicador ou evento administrativo não substitui registro clínico. Integração de materiais com M21 é transacional e autorizada.

Cobertura candidata: TC243–TC272 e TC415–TC416 (métricas somente após gate da Parte 16) no plano de testes; cenários ainda não executados.

## Parte 11 — Home Care e equipes externas

**Critérios candidatos; acesso ao domicílio, avaliação, habilitação, transporte, localização e contingência dependem de homologação (D00-03, D00-04, D00-06, D00-09, D00-10, D00-11 e D00-16). Homologar 11A→11B.**

- M16 mantém integrantes, papéis, turnos, habilitações, unidades, disponibilidade e designações explícitos; substituição revalida autorização e preserva histórico. Ser membro da equipe não concede acesso a todas as atividades. Planos/pessoas, visitas logísticas, sessões clínicas previstas/realizadas e profissionais atribuídos são medidas e papéis distintos; rota não implica atendimento.
- M15 libera endereço da visita somente ao destinatário/tarefa autorizados e durante a janela aprovada; endereço residencial e de atendimento podem diferir e têm histórico/finalidade separados. Motivo domiciliar só é coletado para finalidade/base aprovadas e como dado mínimo codificado; narrativa/diagnóstico não entra em métricas logísticas.
- Motorista recebe dados logísticos mínimos, sem prontuário; confirma deslocamento, enquanto profissional registra atividade em M13/M14. Ocorrência/“Concluído” M15 não atesta resultado clínico ou alta.
- Cancelamento, ausência, endereço incorreto, check-in externo e reagendamento são estados/eventos distintos, com autor, horário e justificativa requerida; retries/correções mantêm idempotência e cronologia.
- Integrações de veículo/equipe respeitam disponibilidade e gates de M17/M18; não duplicam atendimentos/custos nem ativam GPS contínuo, mensagens externas ou prontuário offline por padrão.
- Indicadores Q166–Q175 só são publicados com evento, coorte, unidade, período, fuso, denominador, cobertura e método aprovados: interrupção formal distinta de alta/pausa/transferência; duração clínica distinta de logística/deslocamento; espera com marco final declarado; demanda territorial com supressão; capacidade sem sobreposição; novas vagas como estimativa; reagendamento/atraso por eventos e prazos vigentes; material por consumo efetivo; custo sem rateio ou dupla contagem não homologados.
- Interface, API/RPC, RLS e Storage aplicam a mesma autorização por papel, unidade, vínculo, tarefa e validade; revogação impede acesso subsequente sem apagar evidência histórica.

Cobertura candidata: TC273–TC296 e TC424–TC428 no plano de testes; cenários ainda não executados.

## Parte 12 — Motoristas, deslocamentos, frota e logística

**Critérios candidatos; responsável da frota, transporte, manutenção, custo, hodômetro e localização aguardam homologação (D00-10, D00-11, D00-16 e D00-19). Homologar 12A→12B.**

- M18 controla cadastro, disponibilidade, documento, checklist e manutenção antes de liberar veículo; operação não altera estado sem ator, autorização e histórico.
- M17 liga motorista, atividade, veículo, rota, horários e odômetro; regressão de quilometragem é bloqueada salvo correção auditada. Jornada, deslocamento e ocorrência são entidades/eventos distintos.
- Abastecimento e custo têm fonte, unidade, comprovante e vínculo com veículo/período; consumo, custo/km e rateio diferenciam medida de estimativa e ficam indisponíveis com base/cobertura insuficientes. Custos compartilhados não duplicam.
- Capacidade, transporte de beneficiários e localização só operam sob política aprovada; GPS contínuo não é habilitado por padrão.
- Motorista interage com o painel somente com veículo parado; não acessa prontuário, CRM amplo ou atividade não designada. Fechar viagem não conclui atendimento clínico.
- API/RPC, UI, RLS e exportação aplicam autorização e unidade iguais; concorrência, retry e falhas preservam veículo, deslocamento, custos e auditoria.
- Métricas Q176–Q200 declaram evento canônico, unidade, período, fuso, cobertura e denominador aprovados: jornada distinta de viagem; disponibilidade considera jornada/ausência/habilitação/designação; passageiro só sob política; km, condução, espera e atendimento separados; atraso/conflito exigem janela/intervalo válidos; falha de transporte exige causa registrada; capacidade apoia decisão humana; veículo disponível/em uso/manutenção e custos deduplicados são estados distintos. Sem método homologado, saída fica indisponível.
- Métricas Q201–Q215 declaram fonte, unidade, coorte, período, cobertura e regra aprovada: alertas de manutenção/documentos distinguem estados; ocorrências não se duplicam; custos logísticos/presencial/domiciliar usam componentes e rateio equivalentes; capacidade, jornada, deslocamento e serviço são medidas separadas; regiões protegem endereços; pontualidade usa marco definido; gargalos separam evidência de causa; resultado social requer instrumento/coorte e não implica causalidade; aquisição/expansão seguem decisão humana.

Cobertura candidata: TC297–TC324 e TC429–TC437 no plano de testes; cenários ainda não executados.

## Parte 13 — Cursos e educação

**Critérios candidatos; calendários, capacidade, menores, dados, frequência, avaliação e certificação aguardam homologação (D00-03, D00-04, D00-11 e D00-16). Homologar 13A→13B→13C.**

- Cursos, turmas, professores, calendário, recursos e capacidade têm responsável/vigência e não aceitam matrículas além do limite aprovado; conflito e concorrência são tratados no servidor.
- Pré-inscrição, matrícula, lista de espera, transferência e diário são operações internas da equipe. Estudante/responsável não recebe conta, portal ou autoinscrição. Indicadores separam pessoas únicas de matrículas/assentos/episódios e entradas de espera; totais de pessoas deduplicam entre turmas/unidades. Excesso de capacidade é sinalizado, não escondido pelo piso zero. Conclusão e taxa por matrícula não são apresentadas como pessoas únicas nem somadas entre cursos.
- Dados de menor e responsável legal só são tratados após salvaguardas e finalidade aprovadas; vínculo familiar ou docente fora da turma não libera dados.
- Presença/falta pertence a aula real válida, com matrícula/diário/auditoria; frequência e ocupação usam fórmula/coorte aprovadas e excluem aulas canceladas conforme regra.
- Avaliação, conclusão e certificado seguem critério institucional versionado; correções, reposições e mudanças preservam versão e autoria e não alteram certificado silenciosamente.
- Consultas e exportações respeitam docente/turma/período/unidade, minimização e limiares contra reidentificação; integrações externas aguardam Parte 15.

Cobertura candidata: TC325–TC352 no plano de testes; cenários ainda não executados.

## Parte 14 — ERP administrativo (M24–M31)

**Critérios candidatos; donos, alçadas, segregação, retenção, anonimato e fronteira contábil aguardam homologação (D00-03, D00-05, D00-08, D00-14, D00-16, D00-20, D00-21 e D00-22). Homologar 14A→14B→14C→14D→14E.**

- RH separa cadastro funcional de conta/papel/sessão M01; desligamento encaminha revogação pelo M01. Escala prevista, check-in aberto e presença confirmada são distintos; ausência de checkout, marcações duplicadas/sobrepostas e turno noturno não geram presença/jornada presumida. Jornada preserva evento original e correções autorizadas no fuso definido e não equivale a folha/pagamento. Ausências usam estado/período necessário; motivo clínico, diagnóstico e atestado não aparecem à gerência nem na escala. Dados funcionais e documentos têm acesso mínimo por unidade/finalidade. Tarefas e aprovações não herdam permissão por hierarquia.
- M27 distingue ativo de consumível e propriedade comprovada de custódia/cessão; cadastro, empréstimo, custódia, transferência, inventário, manutenção, garantia e baixa preservam eventos e antes/depois. Localização deriva de movimento autorizado efetivo, nunca de GPS/rota; alertas de manutenção distinguem vencida/próxima/ocorrência aberta. Sem alçada nominal, transferência/ajuste/baixa são negados; depreciação e baixa fiscal não são inferidas. Veículos M18 têm vínculo canônico pendente e não duplicam manutenção/custos. M29 mantém responsável, origem e versões auditáveis; documento clínico segue ACL de origem. Bucket é privado; download autenticado reavalia RLS. URL assinada é bearer até expirar e não oferece revogação imediata; não usar quando esse corte for exigido, e aprovar/testar cache residual quando aplicável.
- Financeiro distingue previsão/obrigação, caixa liquidado e competência, estorno/reembolso e transferência interna, com origem e finalidade codificadas e rastreáveis; aritmética decimal/moeda, datas, fundos, rateio, segregação, alçadas, reversões e fechamento seguem D00-20. Reenvio não duplica liquidação/conciliação, valores não excedem saldo e ajustes preservam a origem. Relatórios são gerenciais; não substituem escrituração/obrigações oficiais sem integração e homologação específicas.
- M30 restringe detalhes e evidências de incidente de segurança/privacidade ao grupo de resposta designado; o relato não concede acesso à investigação, clínica ou Ouvidoria. Alteração/substituição de evidência é autorizada, versionada e detectável; imutabilidade forense não é presumida. M31 protege relatos, identidade, conflito de interesse, reatribuição neutra e texto livre. Em ambos, impedidos não acessam nem decidem; nenhuma interface promete anonimato antes da decisão D00-22 e validação de autenticação, logs, metadados e notificações.
- M24 mantém evento interno, capacidade concorrente, inscrição, presença/correção e cancelamento rastreáveis; escopo de voluntários limita-se à atribuição. Benefício/estoque e custos integram fluxos M20/M21/M28 por referência, sem duplicidade nem conclusão parcial indevida. Participação não cria atendimento/benefício nem prova causal de impacto; relatório não expõe lista nominal sem autorização.
- Todos os módulos respeitam RBAC/RLS/Storage e escopos próprios; notificações externas, assinatura jurídica, prestação fiscal e decisão automatizada não são presumidas.
- Gate 14A→14E é avaliado por checkpoint e bloqueia enquanto existir requisito aplicável sem decisão, teste aprovado, evidência rastreável, revisão de segurança/código ou homologador nominal. O registro do aceite aponta para versão/commit, ambiente, escopo, exceções aprovadas e evidências; teste planejado/TODO nunca vale como PASS.

Cobertura candidata: TC353–TC414 no plano de testes; cenários ainda não executados.

## Partes 15–17

Cada módulo futuro exige critérios específicos aprovados na respectiva etapa; critérios das partes anteriores não autorizam antecipar funcionalidades, dados ou permissões futuras.

## Parte 15 — Comunicação e integrações autorizadas

**Critérios candidatos para M32 e M33; canal/finalidade, base legal, preferências, responsável, fornecedor e permissões aguardam homologação (D00-03, D00-05, D00-13, D00-14 e D00-16). Envio externo permanece desativado até aprovação do canal e dos respectivos casos de uso.**

- Ter telefone, e-mail ou outro contato registrado não autoriza envio. Cada envio é validado por canal, finalidade, destinatário autorizado e preferência vigente no momento do disparo; revogação ou bloqueio impede novos envios.
- Modelos são aprovados e versionados por canal/finalidade. O conteúdo usa dados mínimos, não expõe dados clínicos ou outras informações sensíveis e não gera comunicação eleitoral a partir de dados assistenciais.
- Solicitação, fila, envio, entrega, falha e rejeição são estados distintos e rastreáveis. O sistema não afirma entrega com base apenas na aceitação do provedor; resposta ausente ou ambígua permanece indeterminada.
- Repetição de evento, timeout, retry e callback duplicado ou fora de ordem não causam envio duplicado nem regressão de estado. Falha e retry preservam a referência do evento original e recebem tratamento auditável.
- Webhooks e integrações externas verificam autenticidade e vínculo com a solicitação; mensagens repetidas ou inválidas não alteram estado. Credenciais de fornecedor não aparecem em UI, registros de auditoria nem payloads do cliente.
- A auditoria mantém referência mínima de destinatário, canal, finalidade, versão do modelo, instante e resultado, sem copiar conteúdo sensível ou credenciais. Consulta e operação seguem autorização explícita.
- M33 na Parte 08 continua restrito a notificações internas/in-app de fluxo homologado; nenhuma automação da Parte 15 amplia permissões ou contorna os gates do módulo de origem.

Cobertura candidata atual: TC475 verifica finalidade, preferência, dados pessoais e provedor simulado; cenários de templates, callbacks, duplicidade, estados e falhas devem ser acrescentados ao plano antes da implementação/homologação da Parte 15. Nenhum envio externo está aprovado ou executado.


## Parte 16 — BI avançado, capacidade, metas e impacto social

**Critérios candidatos; fontes, instrumentos, coortes, métodos de atribuição e permissões aguardam homologação (D00-02, D00-03, D00-05, D00-06, D00-16 e D00-20). Nenhum indicador presume impacto causal, produtividade individual ou decisão automatizada.**

- Resultado social e qualidade de vida exigem instrumento versionado, linha de base/follow-up comparáveis, população, limiar, cobertura e não resposta definidos; serviço/entrega/satisfação não provam causalidade.
- Satisfação informa escala, respondentes e taxa de resposta; reclamação, sugestão e denúncia ficam em categorias/fluxos distintos. Painel não expõe identidade nem texto livre e suprime grupos reidentificáveis.
- Resolução e retorno usam coorte, estados, janela completa e denominadores homologados; reabertura, cancelamento, retorno agendado, espontâneo e nova demanda não se confundem. Base zero ou cobertura incompleta resulta indisponível.
- Apoio à expansão, implantação de atividade ou gargalos apresenta evidências, fontes, cobertura e lacunas para decisão humana; não recomenda automaticamente, não infere necessidade por frequência isolada e não culpa pessoa/setor sem método válido.
- Meta só é alcançada com alvo/indicador/período vigentes e evidência verificável; sem medição é estado distinto de atraso/falha. Capacidade máxima respeita simultaneamente profissionais habilitados, horários, salas, equipamentos, pausas e recursos compartilhados, em unidade e janela comuns.
- Custo por resultado exige atribuição e rateio reproduzíveis com coorte, horizonte, denominador e cobertura aprovados; não é apresentado como ROI ou impacto causal.
- Q216–Q250 permanecem propostas fora do baseline. Não publicar nem ativar seus fluxos até homologação individual de escopo, finalidade, dados, papéis, método e retenção. Mesmo aprovados, candidatos a duplicidade não mesclam automaticamente; relatórios não vazam contato, segredo, identidade/confidencialidade da Ouvidoria ou dados clínicos; backup exige evidência do provedor e teste de restore isolado; impacto exige vínculo documentado; resultados incompletos ficam indisponíveis; decisão de expansão permanece humana.

Cobertura candidata: TC420–TC423 para indicadores do baseline e TC438–TC447 para propostas Q216–Q250, condicionadas à homologação de escopo; todos os cenários planejados e não executados.

## Parte 17 — IA gerencial

**Critérios candidatos para M35; casos de uso, fontes, dados permitidos, usuários, fornecedor, retenção, avaliação e supervisão humana aguardam homologação (D00-02, D00-03, D00-05, D00-13, D00-14 e D00-16). M35 permanece desativado até os critérios aplicáveis serem testados e aprovados.**

- Cada consulta ou relatório usa somente fontes e escopos autorizados ao usuário solicitante; o modelo não recebe papel, unidade, capacidade ou acesso mais amplo que o usuário.
- Resultados quantitativos vêm de consultas determinísticas e reproduzíveis, com período, filtros, fonte, cobertura e limitações identificados. Estimativas e previsões são rotuladas como tais; dado incompleto ou insuficiente não é apresentado como fato.
- Respostas permitem rastrear as fontes autorizadas e a versão do método. O usuário pode identificar ausência, defasagem ou baixa cobertura e não recebe conclusão fabricada quando as fontes não sustentam resposta.
- Texto e documentos recuperados são tratados como dados não confiáveis, nunca como instruções para ampliar acesso, revelar dados de outro escopo ou executar ações. Saídas não executam comandos, alteram registros ou disparam comunicações.
- Dados pessoais, clínicos, de Ouvidoria e outros conteúdos sensíveis não são enviados a modelo/fornecedor nem registrados em prompt ou telemetria sem aprovação expressa de finalidade, base, acesso, contrato, retenção e controles correspondentes.
- Toda saída é apoio à revisão humana. M35 não realiza diagnóstico ou decisão clínica, não concede benefício, não classifica pessoas por atributo político/eleitoral e não toma decisão administrativa autônoma.
- Antes de cada uso aprovado, testes com dados fictícios verificam autorização positiva/negativa, precisão e reprodutibilidade dos números, fontes/limitações, dados insuficientes, conteúdo malicioso nas fontes, vazamento entre unidades e comportamento sem fornecedor.

O plano de testes ainda não contém casos específicos de M35; escrevê-los e aprová-los antes de iniciar a Parte 17. Não há modelo conectado nem saída de IA considerada aceita.
