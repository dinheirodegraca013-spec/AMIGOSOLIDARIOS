# Auditoria documental — SIGS 2.1

**Escopo:** registro das revisões documentais/estáticas e de suas evidências e limites. A tabela inicial resume o estado dos marcos; o backlog operacional está em [`docs/00-governanca/BACKLOG.md`](../00-governanca/BACKLOG.md).

**Revalidação somente leitura (2026-12-13):** Preview direta `dpl_BQBQKhVGYTbT8p656SCeHExiTcT8` no projeto `amigosolidariosofc` está READY, `target=null`, sem alias confirmado; projeto `live=false`, SSO habilitado. Smoke via conector autenticado retornou `/`, CSS/JS e `/api/health` 200, `/api/ready` 503 por cadastro público habilitado no Supabase DEV. Login hospedado não foi testado. Supabase DEV permanece conforme leitura de 12/12: `ACTIVE_HEALTHY`, cinco migrations, nenhuma tabela de negócio em `public` e `private.sigs_auth_recovery_grants` com RLS/zero linhas. Nenhuma configuração Supabase, Production ou GitHub foi alterada.

**Snapshot técnico de 2026-12-11:** Vercel lista `dpl_2W2eCCj4vQVSBs17Ma8JvuHMBPtg` como READY em Preview; smoke atual `/` e `/api/health` 200 e `/api/ready` 503 por cadastro público DEV ativo. Readiness falha fechado se o provedor email/senha estiver desligado ou não verificável e usa prazo total de 8 s compartilhado entre Auth/REST/settings; a suíte completa passou 366/366, lint (69 arquivos), TypeScript e build passaram. A verificação anterior de Gitleaks examinou 3 MB e encontrou zero vazamentos; essa varredura antecede somente as correções de rota/teste desta auditoria. Supabase DEV `ephujmowttoqckmlizpm` segue `ACTIVE_HEALTHY` com cinco migrations; pgTAP local 122/122 confirmou rollback dos dados sintéticos. GitHub segue sem branches/código; os projetos Vercel `amigosolidariosofc` e `amigosolidarios` continuam ligados ao mesmo repositório e o push permanece suspenso. Não houve Auth real. Production segue intocada.

**Regra:** nenhum item começa antes de homologação do anterior. TODO significa planejado/não iniciado; nenhum status representa teste, deploy ou aprovação sem evidência.

| Marco | Entrega | Estado | Gate para iniciar/concluir |
|---|---|---|---|
| 00 | Engenharia: baseline, PRD/SRS, RN, perguntas, fluxos, DER, dicionários, RBAC/RLS, arquitetura, segurança, testes e aceite | EM REVISÃO — 250 requisitos candidatos; Q216–Q250 são propostas; base executável local 01A verificada; decisões institucionais ainda abertas | Homologar formalmente o baseline M01 e suas decisões/testes aplicáveis; decisões futuras permanecem vinculadas aos checkpoints e módulos desativados até aceite |
| 01 | Fundação, autenticação, perfis, unidades, RLS e auditoria; sequência 01A–01G em `PARTE_01_M01.md` | 01A verificada localmente. 01B permanece schema local fechado, sem policies positivas ou integração da aplicação; CRUD e dados reais seguem bloqueados pelos gates. 01C implementa login, recuperação controlada, troca de senha, TOTP/AAL2, workspace e logout. Login/logout técnico contra DEV e E2E Auth/MFA/recovery local foram exercitados, mas não há homologação autenticada na Preview nem concessão de `SUPER_ADMIN`. Supabase DEV foi revalidado em 12/12; cadastro público continua habilitado e readiness retorna 503. Vercel recebeu Preview direta em 13/12 (READY, `target=null`, sem alias confirmado, `live=false`, SSO); smoke autenticado: raiz/assets/health 200 e readiness 503. GitHub sem push; Production intocada; CI remoto não executado. |
| 02 | Configurações operacionais | TODO | Parte 01 homologada |
| 03 | CRM social | TODO | Parte 02 homologada |
| 04 | Recepção e filas | TODO | Parte 03 homologada |
| 05 | Solicitações, encaminhamentos e SLA | TODO | Parte 04 homologada |
| 06 | Atendimentos e resultados administrativos | TODO | Parte 05 homologada |
| 07 | Agenda básica | TODO | Parte 06 homologada |
| 08 | Gestão operacional inicial | TODO | Parte 07 homologada; marco MVP homologado |
| 09 | Assistência, família, benefícios, estoque e doações | TODO | MVP homologado; critérios/decisões institucionais aprovados |
| 10 | Saúde por especialidade | TODO | Módulos profissionais, habilitação e protocolos homologados |
| 11 | Home Care e equipes externas | TODO | Segurança clínica/logística homologada |
| 12 | Motoristas e frota | TODO | Regras de transporte, custos e frota homologadas |
| 13 | Educação | TODO | Responsáveis, cursos, menores e critérios aprovados |
| 14 | ERP administrativo (M24–M31) | TODO | Gate da Parte 13 homologado; concluir checkpoints 14A→14E em sequência; designar donos e aprovar alçadas, segregação, privacidade, retenção, testes e evidências de eventos, RH, tarefas, patrimônio, finanças, documentos, incidentes e Ouvidoria (D00-20–D00-22) |
| 15 | Comunicação e integrações | TODO | Bases legais, finalidade, canais e preferências/autorização de contato (consentimento quando exigido), conteúdo e provedores aprovados |
| 16 | BI avançado | TODO | Indicadores, privacidade, limiares e metas homologados |
| 17 | IA gerencial | TODO | Fontes, usos, riscos, revisão humana e proteção de dados homologados |

### Estado atualizado do Marco 01 — 11/12/2026

Este resumo substitui snapshots antigos de ambiente e prontidão na linha Marco 01 acima. Vercel Preview `dpl_5KsUNjw2BfiDbwH84u1bqjCrxxDz` está READY, target Preview, com SSO ligado; `/` e `/api/health` respondem 200, `/api/ready` responde 503 porque o cadastro público do Supabase Auth continua habilitado, os seis endpoints `/api/auth/*` rejeitam GET com 405/`private, no-store`, e `/workspace`/`/mfa`/`/update-password` sem sessão não expõem conteúdo protegido. Duas respostas da raiz continham 13 nonces CSP cada, todos correspondentes ao nonce do respectivo header. Supabase DEV `ephujmowttoqckmlizpm` está `ACTIVE_HEALTHY`, com quatro migrations; a consulta atual não encontrou tabelas em `public` e encontrou somente `private.sigs_auth_recovery_grants`, RLS ativa, zero linhas. A conta sintética confirmada e a allowlist Preview estão configuradas, mas login, sessão, recuperação real e TOTP não foram homologados. O projeto Vercel segue `live=false`; Production não foi publicada. A API do GitHub confirma o repositório esperado com `size=0`, sem código enviado; CI remoto não foi executado. A estrutura 01B permanece local e os gates institucionais/D00-23 não foram alterados.

## Dependências transversais pendentes

Responsável legal/controlador, bases legais e finalidades, retenção/descarte, dados de menores, protocolos clínicos/habilitações, critérios de benefícios, responsáveis por estoque/finanças/Ouvidoria, horários/capacidades, transporte de beneficiários, frota/professores, migração, orçamento e responsáveis pela homologação. Atribuições nominais e marcos estão em `REGISTRO_DECISOES_PENDENTES.md`. Não inserir dados reais nem abrir produção enquanto decisões obrigatórias estiverem pendentes.

### Lacuna de cobertura RLS por entidade

O mapa RBAC lista 35 módulos; a especificação RLS decompõe M01 e M03 por entidade e cobre parcialmente M02 (catálogos/configurações nomeados), além de manter seções para M24, M25 e M27–M31. Ainda faltam M02 para entidades sem nome canônico; M04–M23; M26; e M32–M35. As regras documentais são desenhos candidatos, não policies aplicadas ou comprovadas em runtime; antes de migrations/ativação, homologar matriz por papel, ação, campos, unidade/vínculo e finalidade e testar tabela, view, RPC, relatório e Storage por caminhos positivos e negativos. Para validar vínculo usuário–unidade em 01B antes do login operacional de 01C, usar somente fixtures de identidade Auth sintéticas no dev; se não for seguro ou viável no ambiente aprovado, não homologar 01B.

### Risco refinado de indicadores clínicos Q045–Q060

Não confundir pacientes com consultas, sessões, planos ou eventos de alta/interrupção; acesso a fonte clínica permanece por profissão/vínculo/finalidade e agregação precisa de limiar aprovado. Capacidade/utilização exige agenda e recursos válidos sem sobreposição; alta clínica não é encerramento administrativo. Regras/estados e permissões dependem de D00-02, D00-06 e D00-16; fórmulas continuam candidatas e não autorizam dados reais ou painel clínico.

### Risco refinado de M31

Relato interno enviado por sessão autenticada pode ser vinculado ao remetente por autenticação, logs, telemetria ou metadados. D00-22 precisa aprovar o modelo ponta a ponta. Até lá, não ativar/rotular opção anônima; fluxo identificado ou confidencial também depende de homologação própria.


### Risco refinado de M30

Resposta a incidente depende de D00-05/D00-21: sem grupo, severidade, conflitos, prazos e autorização definidos, não habilitar investigação nem usar dados reais. Relato incident.report não concede acesso ao caso; evidências e notificações permanecem restritas. O fluxo automatizado externo aguarda a Parte 15; resposta manual autorizada permanece sujeita ao procedimento institucional.

### Conferência de cobertura de perfis — M01 (2026-11-26)

A matriz `MATRIZ_RBAC.md` e a cobertura parametrizada de M01 em `PLANO_DE_TESTES.md` listam os mesmos 20 códigos de perfil. Conferência documental concluída; TC072 e demais cenários permanecem planejados e não executados. O gate de M01 continua pendente de homologação, matriz detalhada por recurso/ação/campo e designação nominal do aprovador.

### Risco refinado de sessão M01 (2026-11-26)

Revogação de conta/papel/grant, sign-out por sessão e timeout por inatividade/time-box têm semânticas distintas. O provedor pode validar timeout na renovação e manter registros expirados durante limpeza; `auth.sessions` não é prova isolada de validade temporal. D00-16 deve aprovar fonte de estado, residual de token/JWT, disponibilidade do recurso no plano selecionado e verificação booleana protegida sem expor tokens. TC451 cobre o cenário de sessão e continua TODO. O plano contém 476 IDs únicos, cada um com preparação/ação/resultado esperado; fixtures, canais e parâmetros aprovados ainda não estão fechados para todos. TC452–TC458 e TC459–TC470 passaram localmente/configuração em 2026-11-26; TC458 passou somente na stack nativa local isolada. TC471 espera deployment HTTPS para validação de HSTS; TC472/TC474 cobrem autenticação/bootstrap em 01C; TC473 valida o limite de instituição única. TC475 segue TODO e TC476 passou em pgTAP somente na stack local. Integração Supabase hospedada/Preview não foi aprovada e não faz parte do destino local escolhido em D00-23.

### Revisão de segurança do projeto Supabase selecionado (2026-11-26)

O projeto `ephujmowttoqckmlizpm` está `ACTIVE_HEALTHY`, sem tabelas públicas e sem migrations listadas; o painel o identifica como **PRODUÇÃO**, corrigindo a classificação anterior como desenvolvimento. Nenhuma chamada REST/RPC deve ser feita nele. Advisor alerta para `public.rls_auto_enable()` (owner `postgres`, `SECURITY DEFINER`, EXECUTE a `anon` e `authenticated`). Ela corresponde ao event trigger `ensure_rls`, retorna `event_trigger`; chamada SQL direta foi bloqueada (`0A000`) e papéis públicos não têm `CREATE` em `public`. Nenhum DDL ou grant foi alterado. TC458 foi executado depois apenas na stack nativa local, sem chamada ao projeto remoto, e passou sem alteração de estado. O solicitante decidiu em D00-23 usar a stack nativa local para 01B; integração com Supabase hosted/Preview segue não aprovada e o projeto remoto continua proibido para desenvolvimento. D00-24 rastreia separadamente o Supabase DEV hospedado, seu custo e a autorização necessários antes de qualquer Preview integrado.

Em 2026-11-26, Supabase cotou projeto novo em US$ 0/mês na organização `amigosolidarios`, mas recusou a criação porque a organização atingiu o limite de dois projetos gratuitos ativos. Branch alternativa cotada em US$ 0,01344/h (aprox. US$ 9,68 por 30 dias contínuos a 24 h/dia); não criada nem selecionada após o solicitante escolher a stack local para 01B. Branch seria banco separado sem dados de produção, mas herdaria migrations/schema da origem. Não pausar/apagar projetos existentes para liberar quota sem autorização.

### Invariante da instituição singleton (2026-11-26)

Revisão documental tornou a raiz única verificável no desenho: DER propõe coluna booleana constante com `UNIQUE`/`CHECK`, seed versionado e bloqueio de inserção, remoção e troca da chave pelos papéis da aplicação; TC473 inclui testes de constraint, privilégios e bypass de `organization_id`. A proposta ainda exige revisão/homologação do schema antes de migration. Nenhum DDL foi aplicado; o Supabase informado segue identificado como produção.

Revisão de ACL/RLS refinou a proteção: conferir privilégios efetivos de `PUBLIC`, `anon`, `authenticated`, memberships e defaults; não misturar grant por coluna com grant amplo de tabela; Super Admin não é owner SQL; `service_role` não pode ser usado no fluxo de negócio para contornar RLS. TC473 permanece TODO e agora exige essas verificações no Supabase dev isolado.

Rastreabilidade também foi fechada no dicionário de dados: `organizations` explicita `singleton_key` como coluna técnica candidata, imutável pelos papéis da aplicação, com seed/DDL restritos à migration.

### Fronteira do cliente SSR — M01/01A (2026-11-26)

O helper servidor foi explicitamente restringido a Server Components e não tem callsites. O `try/catch` de cookies só é aceitável quando o Proxy renova sessão e envia cookies/cabeçalhos; o Proxy atual não renova sessão. Não usar o helper até 01C; criar fluxo response-aware para Route Handlers, propagar erros em contextos graváveis e cobrir os headers de `setAll` em TC472. A suíte local agora tem 85 testes e inclui validação de cabeçalho e 16 campos por linha, além de sintaxe correta de aspas CSV da matriz Q001–Q250, continuidade TC001–TC476, consistência dos totais, cardinalidade de linhas e coerência do resumo de bloqueios. Os casos CSP inválidos, o comportamento HTTP do Proxy e a prévia real passaram; no desenvolvimento local, a CSP permite estilos do overlay do Next sem liberar estilos inline em Preview/produção. Build, typecheck e lint passaram nessa rodada; `npm audit` confirmou 0 vulnerabilidades. A allowlist de endpoint Supabase separa produção de development e bloqueia hosts iguais ou não homologados.

Revalidação pós-instalação limpa (2026-11-26): `npm ci` instalou pelo lockfile e reportou 0 vulnerabilidades; 45 testes, lint, typecheck e build passaram após a adição do validador documental. `npm ls --depth=0` ainda mostra `@img/sharp-wasm32@0.35.5` como extraneous: ele está no lockfile como dependência de variantes opcionais FreeBSD/WebContainers, ausentes nesta instalação Windows; não aparece no manifesto principal. Mantido sem alteração no lockfile, pois a remoção manual poderia prejudicar outras plataformas.

### CSP para integração browser Supabase — 01C

O código agora possui allowlist dinâmica: `src/proxy.ts` só resolve a URL Supabase através de `readSupabasePublicConfig` em local/Preview; Production inclui somente a origem allowlisted `ephujmowttoqckmlizpm`; alvos desconhecidos não recebem origem. `VERCEL_ENV=production` tem precedência e `NODE_ENV=production` também mantém política de produção diante de `VERCEL_ENV=development`; `VERCEL_ENV=preview` continua sendo Preview. D00-23 escolheu a stack local para 01B; D00-24 acompanha o Supabase DEV hospedado para Vercel Preview; `DEVELOPMENT_PROJECT_HOST` permanece nulo até criação do DEV; `PRODUCTION_PROJECT_HOST` está allowlisted somente para Vercel Production; em dev permanece somente o HMR de loopback e as diretivas `style-src-attr`/`style-src-elem` para o overlay do Next. Essas exceções de estilo só se aplicam em desenvolvimento local; scripts continuam nonceados. Ao implementar Auth browser em 01C, TC472 deve provar sucesso para host aprovado, integração real no navegador e bloqueio para ausência/host não aprovado. Não liberar wildcard `*.supabase.co` nem origem definida apenas por entrada não validada.

**Atualização de status (2026-12-13):** o parágrafo acima descreve o desenho anterior: `src/lib/supabase/config.ts` agora lê `NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST`, e 01C implementou Auth no navegador. Os testes locais de TC472 já cobrem login/CSP, refresh Proxy→RSC e Route Handler; falhas de gravação têm cobertura unitária. O TC472 segue TODO pela falha ainda não exercitada em runtime e pelas homologações Preview/Production e gates institucionais. O plano não autoriza criar hook artificial só para forçar essa falha. A revalidação de Production abaixo continua válida.

**Revalidação de Production — 2026-12-12:** a observação acima está desatualizada. `src/lib/supabase/config.ts` mantém `CONFIRMED_PRODUCTION_PROJECT_HOST = null`, então nenhuma variável de ambiente pode aprovar o host de Production até que um projeto Supabase de produção separado seja confirmado. Além disso, `getApprovedSyntheticUserEmail()` rejeita `VERCEL_ENV=production`; a rota `/api/ready` exige essa allowlist sintética. Portanto Production permanece deliberadamente sem readiness (`503`) e sem Auth operacional. Não liberar por ajuste documental: primeiro aprovar o projeto Supabase de Production e seus critérios de autenticação. Nenhuma configuração remota foi alterada.

### Revisão estática de exposição — 01A (2026-11-26)

Busca local encontrou somente `.env.example`, excluído de segredos reais, e nenhum arquivo com os padrões de chave privilegiada pesquisados. Não há Route Handlers, Server Actions nem consumidores dos helpers Supabase; portanto autenticação e APIs de negócio seguem inexistentes, e 01C não pode ser considerada pronta. Verificação estática limitada registrada na auditoria 315; sem teste de runtime ou scanner especializado nesta rodada.

Revisão do CRM (auditoria 316): CPF e data exata de nascimento não podem ser coletados só por disponibilidade ou deduplicação. Coleta/busca/unicidade de CPF dependem de D00-03/D00-16; resposta a colisão não pode revelar pessoa/unidade fora do escopo. Data exata exige necessidade aprovada, preferindo faixa etária quando suficiente. TC006–TC009, TC086–TC088 e TC091 continuam TODO; nenhuma decisão ou permissão foi homologada.

Matriz candidata de governança M01 registrada em LGPD.md (auditoria 317): finalidade técnica, origem, minimização, acesso e ciclo de vida por entidade. Controlador, bases/finalidades oficiais e retenções continuam desconhecidos e dependem de D00-03; alçadas, vínculos, RBAC/RLS e auditoria dependem de D00-05/D00-15/D00-16/D00-17. Nenhum DDL ou acesso foi habilitado.

Conferência de propagação (auditoria 318): a matriz RBAC M03 e o dicionário de dados agora também mantêm CPF e data exata negados até as aprovações D00-03/D00-16, inclusive busca sem vazamento entre unidades. Testes seguem TODO; nenhuma permissão foi concedida.

Auditoria 319 alinhou a matriz LGPD ao fluxo de grants: aprovação do Super Admin quando o Diretor é destinatário mostra somente identificador opaco/metadados mínimos e não libera conteúdo; leitura fica com o funcionário destinatário sob grant, capacidade e demais permissões. Retenção ainda depende de D00-03/D00-17.

Auditoria 320 detalhou TC069 para testar, após a aprovação do grant do Diretor, tentativas do Super Admin via UI/API/RPC/view/relatório/Storage; todas devem permanecer negadas e auditadas, sem conteúdo pessoal no evento. Caso permanece TODO até 01G e ambiente autorizado.

Auditoria 321 adicionou a D00-17 a decisão de linkabilidade da referência vista pelo aprovador. Proposta: referência exclusiva por pedido, sem resolução/correlação pelo Super Admin; ligação ao beneficiário permanece em fluxo/auditoria separados. TC069 agora usa dois pedidos da mesma pessoa e testa correlação. Decisão pendente; nenhum código/grant foi habilitado.

Auditoria 322 propagou essa proposta à Etapa 00, ao resumo de decisões confirmadas e ao mapa RBAC M01. A proposta continua explicitamente pendente de homologação em D00-17; grants não foram ativados.

Auditoria 323 identificou que a primeira conta `SUPER_ADMIN` e a recuperação sem administrador ativo ainda não tinham fluxo. 01C agora exige provisionamento privado, autoridade/operador designados, identidade verificada, processo único, sem autoelevação e MFA antes do privilégio (proposta). TC474 adicionado, TODO; bootstrap real continua suspenso até D00-14/15/16 e ambiente de desenvolvimento autorizado.

Auditoria 324 detalhou a resistência do bootstrap a concorrência/retry: somente a identidade preaprovada pode receber o único vínculo inicial, sem duplicação ou estado parcial. Critério incorporado em TC474; implementação segue inexistente.

Auditoria 325 restringiu campos M03 antes descritos como “quando disponível/opcional”: coleta depende de necessidade/finalidade; telefone não habilita WhatsApp ou outro canal; endereço de visita fica separado; dados de responsáveis/menores aguardam D00-04. TC475 cobre minimização, busca e envio em canal simulado; segue TODO. O plano contém 476 casos; contagens atuais: 456 TODO, 20 PASS e nenhum bloqueado.

Auditoria 326 ampliou TC047 e o aceite da recuperação: uniformidade/limitação, link de uso único, redirect, Referrer/logs, sessões anteriores e recuperação MFA privilegiada. Reset por e-mail/senha não pode retirar MFA ou atribuir papel; processo independente depende de D00-15/16. Fluxo continua não implementado e TC047 permanece TODO.

Auditoria 327 reforçou TC048 e o ciclo 01C: identidade e autorização para criar conta são separadas da atribuição de papel/unidade; convite, se usado, não pode trocar destinatário, ser reutilizado fora do prazo aprovado nem conceder privilégio pelo link. Alçadas/vida do convite aguardam D00-15/16; sem cadastro público.

Auditoria 328 delimitou a exceção de desenvolvimento local: somente a base técnica 01A pode existir isolada; nenhuma função de negócio 01B–01G começa antes do gate M01. Correção de redação; decisões e homologação continuam pendentes.

Auditoria 329 reverificou a alternativa local: WSL tem cliente PostgreSQL 18, mas não um Supabase local pronto; cluster do sistema está parado, não há Docker/Podman/CLI Supabase e iniciá-lo exige sudo. D00-23 registra a evidência daquele momento; o sandbox separado foi criado depois, conforme auditoria 330.

Auditoria 330 criou um sandbox PostgreSQL comum, sem equivalência a Supabase. Em seguida, a auditoria 331 habilitou stack Supabase nativa isolada no WSL, testou TC458 e confirmou comportamento seguro; o projeto remoto de produção não foi acessado. A matriz contém 250 Q únicas e o plano 475 TC únicas (456 TODO, 19 PASS, zero bloqueados).


Auditoria 333 revisou TC463 após a inclusão da configuração local: `.env.local` existe somente no workspace, contém URL loopback e publishable key, está ignorado pelo Git e seus valores não são exibidos. O plano continua com 476 IDs únicos (456 TODO, 20 PASS, zero bloqueios); TC476 valida privilégios padrão de função; 01B–01G aguardam aceite e decisões do gate.

Auditoria 339 avaliou dois exemplos públicos de RLS/pgTAP, sem instalar ferramentas nem copiar código. Recomenda-se adaptar somente os padrões de `SET LOCAL ROLE`, comparação de IDs visíveis, tentativa de escrita negada e rollback quando 01B for autorizada; o gate M01 permanece inalterado. Detalhes e limites: `docs/PESQUISA_AGENTES_GITHUB.md`.

Auditoria 340 validou o workflow atual completo com actionlint v1.7.12 após a inclusão do job local de migrations/pgTAP; o binário foi checado pelo SHA-256 oficial. Execução no GitHub continua pendente; não houve push.

Auditoria 341 confirmou na documentação da Vercel o HSTS padrão de dois anos, sem justificar header duplicado no Next.js. Leitura do projeto `amigosolidariosofc` mostrou zero deployments e domínios; TC471 permanece TODO até poder verificar uma resposta HTTPS real.

Auditoria 346 confirmou a disponibilidade atual da stack Supabase nativa local por leitura: Auth health HTTP 200, zero usuários em `auth.users` e zero relações em `public`. Nenhum registro foi criado e nenhum banco hospedado foi acessado; a checagem não altera os gates D00-14/15/16/18 para a 01B.

Auditoria 347 confirmou no banco local que a migration de defaults está aplicada sob `postgres` e que funções novas em `public` recebem EXECUTE somente do owner; os defaults do schema gerenciado `storage` permanecem separados. Uma consulta de inspeção malformada foi rejeitada em transação `--read-only`, sem efeito; a consulta simples subsequente confirmou o estado. A revisão 359 ampliou a inspeção para tabelas e sequências.

Auditoria 348 revalidou o GitHub: repositório sem conteúdo, sem branches e sem execuções de Actions. O workflow não pode validar código local enquanto uma referência não for publicada; não foi feito push nem criada branch remota.

Auditoria 349 corrigiu o cleanup do job Supabase: a CLI 3.4.0 não aceita `--no-backup`; o workflow agora usa `supabase stop`. A opção foi verificada na ajuda local da mesma versão; não foi preciso iniciar/parar a stack.

Auditoria 350 revalidou o workflow corrigido com `actionlint` 1.7.12, executável oficial conferido pelo SHA-256 do release; resultado limpo. Não houve CI remoto porque o repositório segue sem branches.

Auditoria 351 complementou a rastreabilidade da 01B aos FR-002/003/004 e separou o cadastro de unidade em schema de qualquer mutação na aplicação: criar/alterar/inativar permanece negado até D00-15/16 e suporte de auditoria da 01F. Nenhum caso foi reclassificado como executado.

Auditoria 352 corrigiu a rastreabilidade das perguntas: Q028, Q104, Q116, Q223, Q224 e Q226–Q230 também cruzam M01/Parte 01, embora nenhuma especifique a entidade singleton/unidade da 01B. Todas seguem TODO/Etapa 00 e o mapa de módulo não concede acesso.

Auditoria 353 corrigiu uma divergência no resumo de perfis RLS: a aprovação do Super Admin vale somente quando o Diretor é o destinatário do grant; para os demais destinatários, o Diretor aprova. O fluxo permanece apenas documental e bloqueado por D00-16/17.

Auditoria 354 comparou os códigos de perfil da matriz RBAC M01 com os testes parametrizados: 20/20 coincidem, sem perfil sem cenário ou código extra. TC072 continua TODO; presença na matriz de testes não significa execução ou homologação.

Auditoria 355 separou explicitamente a atribuição individual de papel da definição do catálogo: o Super Admin poderá gerir atribuições somente sob alçada homologada; alterações em `roles`, `permissions` e `role_permissions` ficam restritas a migration/release controlada. TC072 inclui negativas por UI/API/RPC/SQL e permanece TODO.

Auditoria 356 registrou a suíte `npm test` após a mudança documental: 5 arquivos e 45 testes passaram. Isso valida apenas a suíte automatizada existente; TC072 e RLS real seguem não executados.

Auditoria 357 tornou TC072 mais reprodutível: define role/claim de identidade Auth sintética, tentativa de DML sob RLS, conferência de ACL efetiva e rollback em pgTAP local. UI/API/RPC exigem validação independente quando implementadas; nenhum canal é considerado coberto por inferência.

Auditoria 358: suíte local de 45 testes e `git diff --check` passaram após a edição de TC072; isso não executa as policies ou canais de negócio ainda não implementados.

Auditoria 359 encontrou grants residuais padrão de tabela/sequência em `public`, apesar de `auto_expose_new_tables=false`. Uma pgTAP falhou nas seis verificações antes da correção; migration versionada revogou esses defaults para objetos criados por `postgres`. Após aplicação local, pgTAP passou 10/10, consulta read-only mostrou zero entradas default para os papéis da API e advisor de segurança não encontrou issues. Nenhum banco hospedado foi acessado.

Auditoria 360 repetiu o fluxo em base local limpa: `public_relations=0` e `auth.users=0` antes do reset; as migrations reaplicaram em ordem, seed seguiu vazio, pgTAP 10/10, suíte npm 45/45 e ACL padrão permaneceu sem grants aos papéis API.

Auditoria 361 ampliou TC476 para confirmar também ausência de grants default a `PUBLIC` em tabelas e sequências `public`; pgTAP local passou 12/12. Teste continua transacional, sem persistência de fixture.

Auditoria 362 repetiu varredura estática direcionada e `npm audit`: nenhum sink `dangerouslySetInnerHTML` ou uso runtime de chave privilegiada foi encontrado nos caminhos examinados; zero vulnerabilidades reportadas. A checagem não substitui revisão de histórico, deployment ou autorização/RLS.

Auditoria 342 revalidou dependências: `npm audit --audit-level=moderate` sem vulnerabilidades; `@types/node` 24.19.4 e TypeScript 5.9.3 são os mais recentes dentro das linhas principais já adotadas. Atualizações para 26/7 não foram aplicadas por quebra de major e incompatibilidade com os limites definidos.

Auditoria 343 revalidou a página depois do novo aviso: desktop local 1625×892 e build de produção 1280×720 renderizaram título e conteúdo corretamente. O viewport mobile 390×844 continua respaldado pela AUD262 anterior à alteração textual; o aviso ficou menor e nenhum CSS/DOM mudou, mas não houve nova captura mobile nesta rodada.

### Revisão adicional de segurança do código 01A (2026-11-26)

Revisão estática de `src/proxy.ts`, configuração CSP/Supabase e clientes browser/servidor não encontrou callsites de produção, fluxo de autenticação, Route Handlers ou Server Actions. O helper SSR engole falhas de escrita de cookie somente no adaptador destinado a Server Components; permanece explicitamente proibido até 01C, quando o Proxy de refresh e clientes response-aware devem ser implementados e validados por TC472. `npm audit --audit-level=moderate` reportou 0 vulnerabilidades. Esta revisão limitada não comprova autenticação, RLS, runtime hospedado ou controles de módulos futuros; não houve alteração de código, banco ou hospedagem. Não existem `ESTADO.md`, `TESTES.md` ou `AUDITORIA.md` neste repositório; o plano de testes existente é `docs/05-qualidade/PLANO_DE_TESTES.md` e a auditoria documental preserva escopo estático de documentos.

Verificação da interface local após a revisão: o servidor Next iniciou em `127.0.0.1:3103`, respondeu HTTP 200 e a árvore de acessibilidade expôs título principal, texto de estado e aviso de ausência de dados reais; a captura mobile já arquivada é de 390×844. O servidor foi encerrado ao concluir a verificação. Sem alteração de interface; essa checagem não cobre console, navegação teclado nem homologação móvel atual.

### Correção do alvo de ambiente no cliente Supabase (2026-11-26)

A documentação Next 16 instalada confirma que variáveis sem prefixo `NEXT_PUBLIC_` não são expostas ao browser. `createSupabaseBrowserClient` inferia o alvo por `VERCEL_ENV`; em bundle cliente sem essa variável, Preview podia ser classificado como production e rejeitado pela allowlist errada. O helper agora exige `CspDeploymentTarget` explícito, derivado no servidor; TC472 foi atualizado para cobrir dev/Preview/production e o bundle cliente. Teste regressivo RED reproduziu `production` no lugar de `preview`; após a correção, a suíte passou 83/83, lint e typecheck passaram e `next build` concluiu. Nenhum caller foi ativado, nenhum ambiente remoto foi acessado; TC472 permanece TODO porque refresh/Auth ainda não estão implementados.

Revisão subsequente retirou o default implícito `development` de `readSupabasePublicConfig`: o alvo agora é obrigatório em TypeScript e uma validação runtime rejeita ausência ou string desconhecida, mesmo quando uma allowlist válida é fornecida. Testes RED reproduziram a omissão aceita; GREEN passou com a regra corrigida. TC452 registra o contrato explícito. Verificação atual: suíte 85/85, lint, typecheck e build passaram; nenhum comportamento de Auth foi ativado.

### Solicitação de grant em nome de terceiro — delegação pendente (2026-11-26)

Revisão cruzada entre acesso interunidades, mapa RBAC, DER, LGPD e RLS encontrou divergência: o mapa propunha solicitação pelo próprio destinatário, mas alguns documentos não excluíam pedidos delegados. A proposta solicitante=destinatário e o bloqueio de delegação foram propagados à especificação, D00-17, DER, LGPD, RLS, TC061/TC072 e à fixture negativa de solicitante divergente. A exceção do Super Admin permanece somente quando o Diretor é destinatário; sem fallback por inferência. Nenhuma nova alçada foi presumida e nenhum fluxo foi implementado.

TC061 foi refinado contra payload forjado: no fluxo candidato, o backend deve obter `requested_by` da identidade Auth, exigir igualdade com `receiving_user_id` e rejeitar solicitante divergente até D00-17 aprovar delegação e respectiva alçada. O teste permanece planejado, sem banco ou endpoint de grant implementado.

Revisão de alçadas encontrou ambiguidade entre “atribuições individuais de acesso” do Super Admin e o fluxo 01G: a expressão podia sugerir que ele criasse grants interunidades diretamente. Matriz RBAC, mapa de ações e TC072 agora separam atribuições RBAC do grant e negam criação direta por Super Admin/Diretor; o Super Admin só decide quando o Diretor é destinatário. Grants e alçadas permanecem candidatos não homologados, sem implementação.

### Revisão técnica complementar da base 01A (2026-11-26)

Inspeção estática de `src/proxy.ts`, configuração Supabase, clientes browser/server e CSP não encontrou desvio da política atual: hosts remotos permanecem fechados até homologação; produção não recebe origem Supabase; chave privilegiada é rejeitada; falhas de configuração na CSP fecham `connect-src` por padrão. Varredura direcionada não encontrou credencial privilegiada em código/configuração versionados; `.env.local` permanece fora do controle de versão. `npm audit --json` reportou zero vulnerabilidades nos 178 pacotes resolvidos. Escopo limitado à base 01A; não executados testes nesta revisão, e nada comprova Auth, RLS de negócio, canais não implementados ou segurança de ambiente hospedado. Nenhum serviço remoto foi acessado.

### Revalidação somente leitura de GitHub e Vercel (2026-11-26)

O GitHub confirmou `dinheirodegraca013-spec/AMIGOSOLIDARIOS` como repositório público vazio (`size=0`, branch padrão `main`), sem refs entregues. O Vercel confirmou o projeto escolhido `amigosolidariosofc` com `live=false`, nenhum deployment/domínio listado e SSO aplicado às implantações. Nenhuma alteração foi feita. O código segue somente no workspace; publicar exigiria uma ação explícita de escrita. Até existir implantação de prévia, TC471 não pode ser fechado e o HSTS observado na borda não comprova a aplicação. D00-23 continua impedindo integração com Supabase hospedado; não fazer deploy com variáveis ou destino não homologados.

### Revisão estática das migrations e da pipeline de banco (2026-11-26)

Para funções `public` criadas por `postgres`, a migration revoga `EXECUTE` padrão de `PUBLIC` e dos papéis da API; para tabelas e sequências, revoga os defaults dos papéis da API. O pgTAP também verifica ausência de ACL efetiva para `PUBLIC` em funções, tabelas, views e sequências sintéticas, com rollback. O workflow não usa credenciais Supabase hospedadas e fixa as actions por SHA. Limite: a política depende de migrations executadas como `postgres`; esta inspeção não prova permissões atuais de serviço remoto nem cobre objetos criados por outro owner. Não alterei SQL e não executei testes nesta revisão.

### Correção da proveniência das 250 perguntas (2026-11-26)

Leitura direta do anexo SIGS 2.1 (`Texto colado.txt`) revelou erro nas referências de origem: §11 lista categorias/faixas Q001–Q215, enquanto §26 enumera artefatos de engenharia; não há enunciados Q001–Q250 nem correspondência literal na fonte. A matriz ainda tinha 215 linhas afirmando equivalência literal e 35 linhas atribuindo propostas à §26. Atualizei os 250 campos `Origin`, SRS, README da matriz, baseline, Etapa 00, especificação Superpowers e o contrato/fixture da regressão existente; Q001–Q215 ficam como redações derivadas, elaboradas internamente e pendentes de validação, e Q216–Q250 como propostas da equipe sem atribuição à fonte. `Import-Csv` conferiu os 250 campos (zero divergências); typecheck e lint passaram. As notas históricas 228/395 foram preservadas e explicitamente supersedidas na auditoria documental. A suíte de testes e CI não foram executados.

Revalidação da correção: `npm test` passou com 6 arquivos e 85 testes; typecheck/lint já haviam passado após a alteração do validador. CI remoto não executado; o repositório GitHub continua vazio.

Análise de cobertura da origem: inspeção integral do SIGS 2.0 não encontrou Home Care, atendimento domiciliar, Motoristas, deslocamentos, Frota, veículos, transporte nem Eficiência externa. Q151–Q215 (65 perguntas) cobrem justamente essas categorias, que constam no §11 do SIGS 2.1 como faixas sem enunciados. Atualizei seus campos `Origin`, a descrição do baseline/SRS, Etapa 00, a decisão D00-01 e a validação estrutural. As 65 linhas permanecem `BASELINE_PENDING_HOMOLOGATION` por constarem na lista de categorias 2.1, mas sua inclusão no baseline precisa de decisão formal; as redações são internas. Conferência de `Import-Csv`: 250 linhas, zero origens divergentes. `npm test` 85/85, typecheck e lint passaram. D00-01/D00-02 seguem abertos; nenhuma função foi implementada com base nessas perguntas.

Precisão adicional da origem: as faixas/IDs Q não aparecem no SIGS 2.0; o §11 do SIGS 2.1 é a fonte dos intervalos. Q001–Q150 continuam derivadas de domínios efetivamente descritos no SIGS 2.0, mas os seus campos `Origin` agora citam a faixa correspondente do §11 da 2.1. O validador e a regressão conferem o intervalo de cada linha. `Import-Csv` deu zero divergências; após corrigir um aviso de formatação, `npm test` 85/85, typecheck e lint passaram. CI remoto e homologação seguem pendentes.

Para tornar a origem verificável por grupo, `README-matriz.md` agora relaciona X01–X10 às seções temáticas do SIGS 2.0, marca X11–X14 como ausentes do 2.0 e diferencia X15–X16 como propostas internas. O cruzamento é temático e não afirma que o documento contém os enunciados; D00-01/D00-02 continuam necessários para homologar o escopo e as perguntas.

Auditoria 432 alinhou a descrição geral do catálogo ao recorte já aprovado no Roadmap: M33 é parcial nas Partes 08 e 15; M34, nas Partes 08 e 16. Nenhum escopo ou gate foi alterado.

Auditoria 433 delimitou a divisão candidata de M10 entre acompanhamento manual de solicitações (Parte 05), retorno/resultado administrativo (Parte 06) e alertas/indicadores nos recortes M33/M34 (Parte 08). Calendário, estados, pausa, escalonamento e fórmulas seguem pendentes de homologação.

Auditoria 434 verificou cobertura do Roadmap: 35/35 módulos M01–M35 presentes, sem ausências ou códigos extras; as divisões M10, M33 e M34 têm recortes documentados. A conferência não representa implementação nem aceite.

Auditoria 435 revalidou os gates externos por leitura: projeto Vercel sem deployment, domínio padrão verificado; repositório GitHub vazio, sem branches/commits e sem CI remoto. Nenhum recurso remoto foi alterado.

Auditoria 436 revisou dependências e exposição local: `npm audit --audit-level=moderate` encontrou 0 vulnerabilidades; nenhum arquivo de credencial/`.env` está rastreado e `.env.local` permanece ignorado. Busca de padrões sensíveis não encontrou chave privilegiada real; essa evidência não cobre todo o histórico Git nem todos os tipos de segredo.

Auditoria 437 complementou o scan de credenciais nos 4 commits alcançáveis pelas referências locais: nenhum padrão comum de token GitHub, chave AWS, segredo Supabase ou bloco de chave privada foi encontrado. O resultado não cobre commits inacessíveis nem todos os formatos de segredo.

Auditoria 438 corrigiu o fluxo M30: bloqueio de exclusão operacional permanece, mas retenção e descarte controlados devem seguir finalidade, prazo e obrigações aplicáveis após homologação; não se presume guarda indefinida nem eliminação automática. Referência oficial LGPD arts. 15–16; decisões dependem de D00-03/D00-05/D00-21.

Auditoria 439 alinhou as regras de preservação de autoria/histórico e auditoria com o ciclo de retenção: desativar conta não apaga registros automaticamente, mas não cria guarda indefinida; proteção contra alteração silenciosa permanece, sem declarar imutabilidade de armazenamento. Descarte depende da política institucional homologada.

Auditoria 440 confirmou que `COUNCIL_MEMBER` está explicitamente negado na matriz e sem grants nos módulos; a posição equivalente à Direção não herda permissões. A eventual liberação permanece dependente de D00-01/D00-16.

Auditoria 441 verificou a cobertura estrutural RBAC: os 20 perfis da matriz aparecem no mapa de 35 módulos; `COUNCIL_MEMBER` não recebe grants. A matriz inteira continua proposta, não homologada nem ativa em runtime.

Auditoria 442 esclareceu que termos como “administrativo”, “necessário”, “mínimo” e `R*` não autorizam campos por curinga; cada campo/ação precisa de allowlist aprovada e permanece negado até D00-03/D00-16.

Auditoria 443 removeu a interpretação de que `MANAGER` já poderia criar ou alterar contas M01 por uma delegação genérica; essas operações ficam negadas até D00-15 homologar alçada e escopo explícitos. Registros operacionais M25 continuam distintos de contas de acesso.

Auditoria 444 alinhou a cobertura M01 do Plano de Testes com a matriz RBAC: o perfil `MANAGER` recebe apenas leitura de metadados mínimos nessa superfície; operações de ciclo de contas permanecem negadas até D00-15 homologar alçada e escopo. A tabela não mistura operações M25, que têm cobertura própria. Uma regressão documental protege os dois limites. TC072 continua pendente.

Auditoria 445 corrigiu uma premissa errada nas auditorias 429/431 e na proveniência anterior: o anexo SIGS 2.0 lista as faixas Q001–Q215 no §11 e detalha Q151–Q215 também em M16–M18. As 65 linhas Q151–Q215 agora indicam essa origem; o texto das perguntas permanece elaboração interna. D00-01 ainda homologa o baseline completo e as 35 propostas Q216–Q250, mas não precisa decidir se as faixas Q151–Q215 aparecem no SIGS 2.0. Validação concluída: 250 linhas CSV, grupos 25/15/15/10, teste focal 34/34, lint, typecheck e `git diff --check` passaram; busca não encontrou alegações falsas nos documentos ativos.

Auditoria 446 corrigiu o cruzamento temático de Q001–Q150: a tabela citava seções numeradas do SIGS 2.0 com títulos incompatíveis. As referências agora apontam para módulos originais em §6 e para §§9/10/14 onde correspondem; a tabela separa categoria literal da fonte e tema interno, e identifica as 35 propostas sem categoria SIGS 2.0. O teste cobre os 16 rótulos/intervalos e dez mapeamentos temáticos. Verificações: 35/35 testes focais, lint, typecheck e `git diff --check` passaram.

Auditoria 447 uniformizou a coluna `Origin` para todas as Q001–Q215: cada linha agora declara a categoria/faixa exata do SIGS 2.0 §11, sua referência temática e redação interna. Q216–Q250 continuam propostas. O validador verifica origem, faixa, categoria, referência temática e ID; CSV com 250 linhas, 215 derivadas e 35 propostas; teste focal 35/35, lint, typecheck e `git diff --check` passaram.

Auditoria 448 esclareceu que referências temáticas em `Origin` contextualizam o grupo/faixa e não comprovam presença do enunciado individual na fonte; o vínculo individual de módulos continua candidato e precisa revisão. A ambiguidade da Q108 já está explicitamente bloqueada até decisão entre agenda de atendimento e jornada laboral. Teste focal 35/35, lint, typecheck e `git diff --check` passaram.

Auditoria 449 refinou D00-04 e LGPD.md: a análise de menores deve documentar base legal por finalidade e melhor interesse no caso concreto, distinguir quando consentimento é exigido, definir representação/salvaguardas e avaliar incidência da Lei 15.211/2025 ao serviço digital. Nenhum dado de menor foi habilitado; gates e bloqueios permanecem.

Auditoria 450 refinou o helper Supabase de Server Component: o código agora deixa explícito que não pode receber callsites antes de 01C implementar refresh de sessão/cookies no Proxy. A busca confirmou que não há callsites de produção para o helper e que o Proxy atual aplica somente CSP. Nenhuma falha ativa ou acesso remoto foi encontrado nesta revisão estática; autenticação ainda não está implementada.

Auditoria 451 corrigiu precisão do registro de 01A: `createSupabaseServerComponentClient` é invocado pelos testes, embora não tenha callsites de produção. O plano agora distingue esses usos; nenhuma alteração funcional ou de segurança foi necessária.

Auditoria 452 alinhou referências de consentimento em requisitos e teste: satisfação e acompanhamento pós-curso agora exigem base legal aplicável e consentimento somente quando requerido; contato em Ouvidoria fica como preferência/autorização de canal quando aplicável, separado do registro da reclamação. A visita domiciliar separa autorização operacional da visita e contato por finalidade/canal.

Auditoria 453 ajustou termos gerais de comunicação e acompanhamento: o gate da Parte 15 agora separa base legal, finalidade/canal, preferência ou autorização de contato e consentimento quando exigido. Q075 explicita base legal e canal aprovados para acompanhamento, sem chamar isso de consentimento.

Auditoria 454 alinhou o catálogo M02 ao limite já registrado em M01, MAPA_RBAC e TC448: “unidade” agora é apenas escopo de aplicação dos parâmetros operacionais, sem criar/inativar unidade nem alterar identidade/estado. A gerente continua limitada às configurações de unidades ativas atribuídas após homologação.

Auditoria 455 ampliou D00-09: corrigiu o marco indevido “configurações da Parte 01” e explicitou os parâmetros de horário, fuso IANA, calendário, feriados, virada de dia, capacidade, fila, desempate, prazo útil/corrido, pausas e escalonamento usados como dependência em M02–M08. O registro também separa expediente operacional de jornada M25 e agenda M11.

Auditoria 456 complementou o ciclo de vida de M02: catálogo e D00-09 agora tornam explícitos identificador estável, estado/vigência, versionamento, reativação/retroatividade, preservação de referências, concorrência e atomicidade com trilha. Retenção segue D00-03; alçadas/acesso seguem D00-15/16. TC075–TC078 já cobrem partes desses comportamentos e permanecem TODO.

Auditoria 457 esclareceu que o catálogo M02 de canais de contato representa opções disponíveis, não preferência individual ou autorização de envio. Comunicação exige finalidade, base legal e preferências/autorizações aplicáveis por canal, conforme D00-03 e a regra geral de minimização.

Auditoria 458 removeu a frase redundante sobre não apagar configurações históricas: a regra agora aparece uma vez, integrada ao ciclo de vida/versionamento do M02.

Auditoria 459 alinhou RN002, identidade M03 e critérios de aceite: CPF só pode ser validado, normalizado, pesquisado e sujeito a unicidade institucional após finalidade/base legal/retenção/acesso aprovados. A idade agora não implica persistir valor exato: derivar apenas quando necessário e preferir faixa etária.

Auditoria 460 corrigiu a proveniência declarada em REGRAS_DE_NEGOCIO.md: após a revisão de RN002 com condicionantes de privacidade, o cabeçalho não pode chamar o conjunto de transcrição. Agora informa base no capítulo IX e distingue redação revisada de transcrição literal/homologação.

Auditoria 461 definiu proveniência segura no CRM: timestamp, ator e unidade de origem da criação interativa devem ser definidos/verificados no servidor a partir de sessão Auth e vínculo/contexto M01 ativo, nunca aceitos do payload. Se contexto faltar/for ambíguo, negar gravação; importação usa fluxo separado D00-12. O critério foi registrado em catálogo, dicionário e aceite. Lacuna mantida para próxima revisão de QA: TC085 ainda não explicita tentativa de forjar `created_by`/`origin_unit_id`; nenhum teste foi adicionado/executado nesta etapa.

Auditoria 462 alinhou M04: canal/plataforma e origem/indicação permanecem dimensões distintas; não inferir encaminhamento de WhatsApp/redes/Google nem usar presença do canal como autorização de saída. Identidade nominal do indicante não é coletada por padrão e requer finalidade assistencial, acesso e retenção aprovados. Vedados grafo/ranking político. O cabeçalho do catálogo agora declara corretamente que o texto é baseado na fonte e contém salvaguardas complementares, não uma transcrição literal.

Auditoria 463 consolidou a salvaguarda M04 contra uso eleitoral em uma única frase, removendo repetição sem reduzir a proibição de grafo, ranking, rede eleitoral, perfilização ou inferência de voto.

Auditoria 464 separou M04 de M08: M04 registra origem/encaminhamento recebido (entrada da pessoa); M08 registra encaminhamento expedido pela equipe. O catálogo, DER, aceite e Q016 agora excluem encaminhamentos expedidos da métrica de chegada e identificam que a relação/evento canônico de origem ainda falta no DER e depende de homologação D00-02.

Auditoria 465 propagou a lacuna de origem recebida M04 para o dicionário de dados e detalhou D00-02: homologar entidade/evento canônico para Q014–Q016 antes do DER/schema, mantendo canal separado, indicante minimizado e M08 como domínio de saída.

Auditoria 466 separou em M03 a atribuição funcional de funcionário responsável do autor técnico `created_by`. A atribuição permanece opcional e depende de vínculo, escopo e alçada aprovados em D00-15/D00-16.

Auditoria 467 detalhou a unificação M03 com base no DER e TC440: revisão humana; operação atômica/idempotente; identidade, autoria e referências preservadas; reversão como ação compensatória autorizada/auditada após avaliar alterações posteriores. D00-03/D00-16 continuam gates e o schema segue pendente.

Auditoria 468 incluiu CPF/RG/CNS no dicionário e no aceite como identificadores externos, distintos do UUID e de credenciais. Busca, coleta e unicidade dependem de aprovação por tipo; CNS fica limitado à necessidade de serviço de saúde, e valores não entram em logs/erros.

Auditoria 469 criou decomposição RLS candidata de M03 por entidade, com negação padrão e filtros de unidade/campo; grant administrativo entre unidades não libera contatos, identificadores, endereço, família, clínica ou edição. D00-03/04/16 seguem gates; nenhuma policy foi aplicada.

Auditoria 470 corrigiu o escopo do bloqueio D00-04 na matriz RLS: protege menores e relações de representação/responsabilidade; household exclusivamente adulto continua negado até finalidade, minimização, unidade e acesso aprovados em D00-03/D00-16.

Auditoria 471 alinhou `contact_channels` como catálogo operacional M02 no DER e dicionário e acrescentou regra RLS direcionada por unidade/capacidade. A lista não guarda preferências individuais nem autoriza envio; D00-09/D00-16 mantêm a gestão bloqueada até homologação.

Auditoria 472 ampliou a RLS candidata de M02 a serviços, categorias, motivos, SLA e canais, moveu o catálogo `referral_sources` para configuração M02 e separou sua seleção do evento de chegada M04. Entidades de calendário/horário e outros parâmetros sem nome canônico, campos arbitrários e operações positivas continuam bloqueados até D00-02/09/15/16.

Auditoria 473 definiu a fronteira de setores: M02 só referencia setores ativos no escopo operacional autorizado; identidade, inativação e vínculo estrutural de `departments` pertencem a M01 e exigem sua alçada própria.

Auditoria 474 removeu a duplicidade de alçada sobre origens: M04 seleciona/consulta opções autorizadas; a gestão de `referral_sources` cabe apenas ao M02 por capacidade explícita.

Auditoria 475 removeu a concessão genérica de `config.read_active` aos demais perfis. Leitura M02 passa a ser explicitamente allowlisted por catálogo/recurso e unidade/serviço, e perfil sem fluxo que dependa da configuração não recebe acesso.

Auditoria 476 esclareceu que `CFG setores` em M02 significa configurar parâmetros operacionais de setores existentes; criação/inativação de `departments` e alteração de sua identidade/vínculo estrutural são operações M01 sob alçada própria.

Auditoria 477 completou a lista pendente RLS de M02 com especialidades e tipos de solicitação; especialidades exigem visibilidade limitada ao fluxo/perfil que delas necessite, e ambos os catálogos seguem bloqueados sem entidade/permissão homologadas.

Auditoria 478 alinhou a permissão de gerente M02 a todos os itens do catálogo funcional, substituindo “demais parâmetros autorizados” por uma lista explícita. Campos administrativos extras exigem allowlist e finalidade própria; enumeração não concede alçada.

Auditoria 479 levou aos critérios de aceite as fronteiras M02/M04: leitura por catálogo e unidade, especialidade por necessidade; catálogo de canal não autoriza envio; catálogo de origem não substitui evento M04 nem identifica indicante (D00-02).

Auditoria 480 tornou explícitas lacunas de rastreabilidade entre a lista M02 e TC073–TC084: diversos catálogos não têm cenário específico, e falta comprovar leitura allowlisted por perfil. Evoluir o plano somente após definição dos catálogos/permissões e fechamento D00-18; os casos atuais continuam TODO.

Auditoria 481 atualizou a síntese de cobertura RLS no backlog: M02 tem cobertura parcial para catálogos/configurações nomeados e M03 tem matriz por entidade. As entidades M02 sem nome canônico e os módulos indicados continuam sem cobertura completa; nenhuma policy está aplicada ou comprovada em runtime.

Auditoria 482 acrescentou a D00-15 a decisão pendente sobre inativação de setores e leitura/preservação de referências históricas; M02 seleciona apenas setores ativos para uso novo e não presume cascade nem snapshot.

Auditoria 483 corrigiu a enumeração do cabeçalho RLS: M02 tem cobertura parcial, M03 tem matriz documental e M04–M23 seguem sem seção específica.

Auditoria 484 alinhou a linha de escopo M02 no SRS à lista de configurações do catálogo funcional e à fronteira M01/M02; a mudança é de rastreabilidade e não homologa parâmetros ou alçadas.

Auditoria 485 alinhou o critério-resumo M02 do catálogo às regras detalhadas: escopo por recurso/unidade, opções ativas, histórico, fronteira estrutural M01, catálogos de canal/origem e allowlist de campos extras.

Auditoria 486 decompôs a Parte 02 em checkpoints candidatos 02A–02E e tornou explícito que nenhuma Parte 03 começa antes do aceite integrado de todas as funções M02; a contagem oficial de marcos não mudou.

Auditoria 487 alinhou os checkpoints M02 à exigência global de D00-14 em cada homologação de marco, preservando D00-18 para cenários e evidências de teste aplicáveis por checkpoint.

Auditoria 488 removeu a leitura de concessão ampla `CFG` para gerentes em M02: cada catálogo ou parâmetro requer capacidade específica atribuída e homologada.

Auditoria 489 registrou lacuna de cobertura para testar se CFG de um catálogo M02 é negada ao tentar gerir outro catálogo; atualizar o plano após D00-18.

Auditoria 490 alinhou o inventário M02 do DER e do dicionário com os catálogos `services`, `service_categories`, `visit_reasons` e `sla_policies` já nomeados na RLS, sem aprovar schema.

Auditoria 491 detalhou condições candidatas de aceite para cada função listada em M02; cenários e homologação continuam dependentes dos gates institucionais.

Auditoria 492 definiu a lista de evidências que precisa fechar por inteiro para 02A liberar 02B; o checkpoint permanece não homologado.

Auditoria 493 detalhou a saída de 02B por catálogo de referência e manteve o gate fechado até cada definição, autorização e evidência ser aprovada.

Auditoria 494 detalhou a saída de 02C segundo D00-09, incluindo tempo civil e as fronteiras com jornada M25 e agenda M11; nenhum valor foi inferido.

Auditoria 495 restringiu “opções extensíveis” a listas/campos allowlisted e especificou as evidências de privacidade, validação, acesso e ciclo de vida exigidas para 02D.

Auditoria 496 definiu o aceite integrado 02E por cobertura das 17 funções, canais de acesso e evidências formais; M02 só libera a Parte 03 sem pendências.

Auditoria 497 ampliou a matriz do 02E para incluir, além das 17 funções-base, todos os parâmetros operacionais de D00-09, cuja cobertura não é atendida por TC073–TC084.

Auditoria 498 discriminou as lacunas de cenários M02 para calendário/fuso, capacidade/fila, prazos/SLA e ciclo de vida; medições downstream não contam como prova da configuração.

Auditoria 499 alinhou escopo M02 do catálogo funcional e do SRS aos parâmetros D00-09 incluídos no 02C, mantendo sua ativação condicionada à homologação.

Auditoria 500 removeu a sugestão de que o cargo de gerente, por si só, concede configuração M02; capacidade precisa ser explícita por recurso/unidade.

Auditoria 501 alinhou RBAC, RLS, DER e dicionário ao escopo D00-09; parâmetros sem nome canônico/capacidade homologada seguem negados.

Auditoria 502 explicitou granularidade de autorização para horário civil, fases de prazo e escalonamento nos mapas RBAC/RLS, mantendo-os como candidatos sem concessão.

Auditoria 503 atualizou o resumo M02 do PRD e RN036 para refletir escopo por recurso/unidade, parâmetros D00-09 e preservação do histórico, sem fechar os gates.

Auditoria 504 separou leitura de opções ativas para novos registros da leitura mínima de referências já usadas no histórico, mantendo o escopo e os campos sob aprovação.

Auditoria 505 esclareceu no plano que TC001–TC045 repetidos em índice/detalhamento são os mesmos casos; totais e estados contam IDs únicos.

Auditoria 506 corrigiu os estados resumidos do plano para 455 TODO e 21 PASS conforme a contagem atual dos 476 IDs únicos.

Auditoria 507 corrige a contagem da 506: PASS foi extraído da coluna errada em TC309 (“passageiro”). O resumo correto, calculado pela última coluna, é 456 TODO e 20 PASS; TC309 segue TODO.

Auditoria 508 limitou a leitura de configuração atribuída ao Super Admin no recurso M01 a parâmetros técnicos de autenticação/autorização; M02 continua sujeito a grants específicos.

Auditoria 509 alinhou os critérios gerais e a matriz por perfil ao limite M01 do Super Admin; nenhuma configuração M02 é concedida por esse papel sem capacidade específica.

Auditoria 510 delimitou o escopo institucional amplo do Super Admin a metadados e configuração técnica M01, excluindo explicitamente catálogos/parâmetros M02 e registros.

Auditoria 511 registrou o caso negativo que falta para provar que privilégio técnico M01 do Super Admin não libera M02 sem grant específico; atualizar casos após D00-18.

Auditoria 512 alinhou a especificação arquitetural à fronteira Super Admin/M01/M02: privilégios técnicos de M01 não concedem catálogos ou parâmetros M02.

Auditoria 513 corrigiu os critérios de aceite da 01B para condicionar fixtures, migrations e homologação ao destino de desenvolvimento formalmente aprovado em D00-23. A decisão continua aberta; nenhuma atividade foi executada no Supabase.

Auditoria 514 alinhou o plano de execução da 01B ao mesmo gate: arquitetura, fixtures e comandos de validação usam somente o destino isolado que D00-23 aprovar. A subparte segue não iniciada.

Auditoria 515 revisou estaticamente CSP, resolução de configuração Supabase, ausência de callsites Auth e migrations de privilégios padrão da 01A. Não acessou ambiente nem repetiu testes; não encontrou defeito acionável neste recorte. O helper SSR segue reservado à implementação segura de sessão em 01C.

Auditoria 516 delimitou no README o uso de `supabase db reset` ao estado local atualmente autorizado da 01A e explicitou que D00-23 e demais gates continuam necessários antes de migrations/fixtures da 01B.

Auditoria 517 revalidou o inventário Supabase: somente o projeto `ephujmowttoqckmlizpm` aparece e não há branches. A API atual não classifica o ambiente, então D00-23 segue aberto sem qualquer alteração remota.

Auditoria 518 alinhou o plano mestre 01C/01E e os gates gerais para exigir destino isolado aprovado em D00-23 antes de integração Auth ou testes vinculados a projeto.

Auditoria 519 acrescentou D00-01 (baseline/limites de escopo) e D00-03 (governança de dados pessoais da Parte 01) aos gates de entrada da 01B, junto aos D00-14/15/16/18/23 já previstos.

Auditoria 520 acrescentou D00-13 ao gate da 01B para aprovação de infraestrutura/capacidade/orçamento ou adiamento formal dos itens não aplicáveis ao destino isolado.

Auditoria 521 registrou as decisões não aplicáveis ao gate específico da 01B (D00-02/04/12/17) e as condições para que cada uma volte a bloquear a função correspondente; nenhuma foi dispensada.

Auditoria 522 corrigiu o escopo de D00-04: não se presume que funcionários/voluntários sejam adultos; decidir a faixa etária de contas e resolver D00-04 antes de onboarding real se menores puderem participar.

Auditoria 523 alinhou o gate de D00-04 ao critério de saída 01C e à lista de pendências da Parte 01; onboarding real aguarda definição da população etária e salvaguardas.

Auditoria 524 revisou a hierarquia RBAC e confirmou nos documentos 19 perfis-base mais `COUNCIL_MEMBER` candidato, sem permissões automáticas ou concessões do perfil candidato no mapa. Revisão documental, não teste de runtime.

Auditoria 525 separou no plano 01B os procedimentos Supabase local e hosted; `db reset --remote` fica proibido e qualquer escrita/fixture em branch requer autorização específica, além do gate institucional.

Auditoria 526 alinhou TC448/TC473 aos gates completos da 01B. Auditoria 527 alinhou TC472/TC474 ao destino D00-23 e incluiu a decisão de idade D00-04 antes de bootstrap/onboarding real.

Auditoria 528 revisou estaticamente o CI: apenas stack local, permissões GitHub de leitura, sem escrita remota identificada e cleanup configurado. O workflow ainda não tem execução remota observada.

Auditoria 529: npm audit não identificou vulnerabilidades. O lockfile continua coerente com o manifesto; a árvore local mantém `@img/sharp-wasm32` como pacote extraneous opcional de plataforma mesmo após `npm prune`.

Auditoria 530: a revisão estática da 01A confirmou que a página é informativa e ainda não há formulário, handler, ação de servidor ou uso runtime dos clients Supabase. A base não contém funções de negócio homologáveis; 01B permanece não iniciada até resolução dos gates institucionais e do destino D00-23.

Auditoria 531 detalhou a Parte 03 em 03A–03G para cobrir as funções M03/M04 antes da Parte 04. A matriz RLS específica de M04, a lacuna de teste sobre proveniência forjada e os gates D00-02/03/04/12/14/15/16/18/23 permanecem explícitos; nenhum dado ou schema foi criado.

Auditoria 532 acrescentou uma matriz RLS conceitual para M04, separando evento de chegada, catálogo M02 e consultas/relatórios. D00-02 ainda precisa definir o evento canônico; a matriz não cria schema, policies ou concessões.

Auditoria 533 fortaleceu a cobertura da auditoria cadastral M03: TC085 e TC092 verificam trilha minimizada para criação, edição e negação, sem replicar dados pessoais em logs gerais; acesso à trilha exige capacidade própria.

Auditoria 534 ampliou TC096 para negar confusão M04/M08 e tentativas de inferência ou perfilização política a partir de canal/encaminhamento; o caso permanece planejado e não executado.

Auditoria 535 mapeou individualmente as 16 funções M03, a validação de CPF, as cinco dimensões M04 e a proteção transversal; também explicitou cadastro regular/campos mínimos, proveniência forjada, busca completa/parcial e reversão compensatória nos casos já existentes. A contagem de IDs do plano não mudou; nenhum teste foi executado.

Auditoria 536 completou TC096 com todas as opções do vocabulário M04 homologado e tentativa negativa de identificar indicante sem finalidade aprovada. O caso permanece TODO e sujeito a D00-02/03/16.

Auditoria 537 refinou D00-02 para Q014–Q016: homologar pessoas distintas, corte temporal, deduplicação, sobreposição entre categorias e ausência explícita, sem somar categorias como partições presumidas.

Auditoria 538 separou a aprovação do evento/vocabulário M04 na Parte 03 da aprovação das fórmulas e relatórios Q014–Q016 nas partes analíticas correspondentes; um gate não libera o outro.

Auditoria 539 confirmou que `amigosolidariosofc` ainda não está publicado: `live=false` e sem deployments. A listagem genérica indicava zero domínios, mas inspeção específica posterior confirmou o domínio padrão `amigosolidariosofc.vercel.app` anexado/verificado; não há domínio customizado nem variáveis de ambiente. A aplicação segue sendo apenas base 01A; SSO Protection está ligado fora de domínios customizados e precisa ser considerado na configuração de preview/deployment.

Auditoria 540 transformou o gate de produção do DoD em evidências verificáveis: homologação, isolamento de ambientes/segredos, CI e revisão, migrations/rollback, restauração de backup, domínio/TLS/HSTS/CSP, operação e aprovação específica de release. Continua bloqueado até essas evidências existirem.

Auditoria 541 confirmou no GitHub que o repositório continua sem conteúdo remoto (`size=0`, sem branches/commits), então ainda não pode haver CI remoto ligado a um commit de release. Nenhum push foi feito.

Auditoria 542 confirmou que `.env.local`, `.vercel`, `node_modules` e artefatos de build estão ignorados; `.env.example` contém apenas placeholders vazios. Revisão estática, sem push.

Auditoria 543 exige identidade entre o SHA revisado, a execução de CI e o deployment Vercel, além de árvore local limpa e confirmação do SHA publicado; nenhum commit remoto ou deployment existe ainda.

Auditoria 544 ampliou `.gitignore` para formatos usuais de chaves e keystores locais; a busca atual não encontrou arquivos correspondentes no workspace nem no índice.

Auditoria 545: varredura redigida de chaves privadas e padrões de credenciais privilegiadas não encontrou correspondências locais nos formatos consultados; o resultado é limitado aos padrões e não cobre histórico remoto.

Auditoria 546: o lockfile foi corrigido e npm ci passou; lint, typecheck, build de produção e auditoria de dependências também passaram. A validação ocorreu localmente; testes automatizados e operações remotas não foram executados. A base continua sem funções de negócio e não está pronta para produção.

Auditoria 547: matriz Q rastreada ao escopo fonte: 250 IDs contínuos e únicos, RequirementIDs 1:1, 215 derivados pendentes e 35 propostas pendentes. Mapeamento por módulo continua candidato; revisão estática, sem execução de testes ou mudança de escopo.

Auditoria 548: HSTS é fornecido por padrão na borda Vercel; não duplicar no app. TC471 aguarda deployment com rota SIGS; revisão estática da base 01A sem callsites de Auth/dados reais.

Auditoria 549: rechecagem Vercel confirma sem deployment, sem domínio customizado e SSO Protection ativo fora de domínios customizados; validação de headers da rota SIGS segue pendente.

Auditoria 550: Supabase CLI 3.4.0 validou config.jsonc; roles API ficam sem grants padrão sobre novos objetos públicos e funções novas não herdam EXECUTE de PUBLIC. Sem DDL de negócio nem acesso remoto.

Auditoria 551: workflow CI compatível com Supabase CLI 3.4.0; flags e nomes de variáveis usados foram confirmados localmente, sem exibir credenciais. CI remoto segue não executado.

Auditoria 552: npm test passou com 6 arquivos e 88 testes; evidência ativa da Parte 01 atualizada. CI remoto segue pendente.

Auditoria 553: lockfile corrigido após `npm ci` Linux detectar @emnapi/runtime faltante; instalação limpa Windows/Linux passou, build Linux e suite 88/88 passaram, npm audit sem vulnerabilidades.

Auditoria 554: smoke Linux do build otimizado passou em loopback; HTTP 200, nonce CSP confere nos 12 scripts, headers seguros presentes e serviço encerrado.

Auditoria 555: regressão documental pós-smoke Linux passou com 88 testes em 6 arquivos; critérios e gates permanecem inalterados.

Auditoria 556: validação de app em Linux passou depois de incluir .env.example na cópia de CI (sem .env.local): 88 testes, lint, typecheck e audit 0 vulnerabilidades.

Auditoria 557: árvore npm Linux está limpa; pacotes WASM extraneous aparecem só na instalação Windows de opções de outras plataformas, sem falha de npm ci/build.

Auditoria 558: Vercel `amigosolidariosofc` passou a reconhecer framework `nextjs`, confirmado em leitura posterior. Nenhum deployment foi iniciado e o projeto continua sem variáveis; prontidão de produção e gates institucionais não mudaram.

Auditoria 559: correção do contrato CSP: somente a origem HTTPS do projeto Supabase aprovada para o ambiente ativo pode entrar em `connect-src`; produção agora aceita sua origem própria quando confirmada, sem liberar a de desenvolvimento. A configuração de produção continua sem host aprovado e falha fechada; `npm test` (90), lint, typecheck e build passaram em Windows e Linux isolado.

Auditoria 560: smoke Linux após o build confirmou HTTP 200, nonce CSP correspondendo aos 12 scripts, headers seguros e `connect-src 'self'` sem host Supabase enquanto produção não está aprovada; porta 3341 encerrada. Nenhum dado ou serviço remoto foi usado.

Auditoria 561: ACL efetiva do schema `public` local foi verificada: `CREATE=false` e `USAGE=true` para `anon`, `authenticated` e `service_role`. TC476 agora inclui quatro asserts contra regressões e passou 19/19 por pgTAP. Sem DDL ou grants remotos.

Auditoria 562: reauditoria estática confirmou que a base não expõe rotas de negócio, persistência de domínio nem uso de chave privilegiada; isso não implementa o SIGS funcional nem cobre controles futuros. `npm audit --audit-level=moderate` encontrou 0 vulnerabilidades. Registro ativo corrigido: D00-23 escolhe Supabase local para 01B; branch não foi selecionada e Preview/hosted continuam não aprovados.

Auditoria 563: alinhados os gates ativos: D00-01–22 continuam abertos; D00-23 tem destino local decidido, sujeito aos demais gates da 01B. TC458 local não exige nem aprova Preview hospedado. Nenhuma migration, fixture, conexão remota ou deployment foi iniciado.

Auditoria 564: Etapa 00, baseline, especificação e plano CSP alinhados à decisão local de D00-23. Preview hospedado continua não aprovado, mas já não é descrito como uma decisão pendente dentro de D00-23. Histórico anterior à resposta do solicitante foi mantido.

Auditoria 565: rechecagem somente leitura confirmou repositório GitHub vazio (size 0), projeto Vercel `amigosolidariosofc` sem deployments e Supabase listando apenas `ephujmowttoqckmlizpm` `ACTIVE_HEALTHY`. A resposta atual do Supabase não informa tipo do ambiente; preservada a classificação PRODUÇÃO previamente verificada no painel. Nenhuma escrita remota, consulta SQL ou publicação.

Auditoria 566: corrigida rastreabilidade de gates em critérios e TC448/452/466/472/473/474. D00-23 não está mais listado como decisão pendente; TC466 acompanha a CSP implementada por alvo. Checagem somente leitura da matriz encontrou 250 perguntas/RequirementIDs únicos, distribuição 215 baseline + 35 propostas e nenhum campo de conteúdo/rastreabilidade vazio; isso não homologa requisitos.

Auditoria 567: instruções de README, aceite M01 e planos 01A/01B alinhadas ao destino local decidido em D00-23; host de produção segue bloqueado, Preview/hosted não autorizado e os gates institucionais continuam necessários antes de schema/fixtures 01B. Nenhum reset foi executado.

Auditoria 568: revisão cruzada da hierarquia confirmou alinhamento documental com as decisões explícitas sem herança automática: Diretor e Vereador têm o mesmo nível organizacional, mas o Vereador não herda a alçada do Diretor; grant de linha do tempo exige permissão própria; dados clínicos mantêm autorização profissional independente. Matriz e policies continuam propostas não homologadas, sem validação de runtime.

Auditoria 569: reforçados critérios documentais para restaurar componentes, lidar com segredos e sincronizar retenção/descarte de backup. Contingência agora declara que Gerência não recebe autoridade por inferência e lista alçadas/custódia/reconciliação pendentes. Definition of Done exige evidência de cobertura e restauração isolada antes do release. Sem configuração, teste de restore, cópia de produção ou operação offline.

Auditoria 570: TC442 detalhado para cobrir inventário por componente, destino isolado, dados sintéticos/sanitizados e evidência de integridade e RPO/RTO; continua TODO e não autoriza restauração de produção.

Auditoria 571: TC443 passou a exigir exercício de contingência autorizado/sintético, tentativa sem alçada, custódia e dados mínimos, reconciliação e retenção aprovadas. Não executado; o fluxo permanece desativado até homologação.

Auditoria 572: pré-voo local read-only confirmou Supabase CLI no WSL, target `127.0.0.1:27395`, banco `postgres`, `auth.users=0` e zero relações em `public`. Plano 01B atualizado; sem reset, schema, fixture ou acesso remoto. Evidência técnica não substitui o aceite 01A nem os demais gates.

Auditoria 573: revisão estática da 01A e proteção de segredos não encontrou chave privilegiada, chave privada literal, rota de negócio ou persistência funcional; `.env.local` permanece restrito a loopback e ignorado pelo Git. `npm test` 90/90, lint, typecheck, audit (0) e build passaram. Consulta somente leitura confirmou GitHub size 0 e Vercel sem deployments. Nenhuma mutação externa; homologação, CI remoto e produção seguem pendentes.

Auditoria 574: proposta de execução sequencial e publicação documentada em `docs/superpowers/specs/2026-11-25-sigs-design.md`. Preview após a primeira função SIGS utilizável; produção condicionada às homologações e ambiente separado. Design aguarda aprovação do solicitante. Sem código, push, deployment ou acesso ao Supabase remoto.

Auditoria 575: corrigida a proposta de deployment após confirmar que a stack local WSL não é acessível pela Vercel e a conta Supabase só lista o projeto identificado como produção, sem branches. Preview integrado depende de Supabase DEV hospedado isolado e aprovação do custo atual; demonstração visual sem backend não é sistema funcional. Não houve criação de branch/projeto nem deployment.

Auditoria 576: D00-24 criada para separar o consentimento de Supabase DEV hospedado da escolha Supabase local D00-23. A branch listada segue inexistente; nenhum custo foi assumido. Só haverá Preview integrado após cotação, revisão de origem/configuração e aprovação de infraestrutura e titular da conta.

Auditoria 577: ETAPA_00 e ROADMAP alinhados a D00-24; a escolha local D00-23 segue intacta e um Preview integrado exige decisão separada sobre Supabase DEV hospedado/custo. Nenhuma infraestrutura, migration ou deployment criado.

Auditoria 578: arquitetura e estado ativo do backlog alinhados a D00-24; Preview Vercel precisa de Supabase DEV hospedado separado, enquanto a 01B segue local conforme D00-23. Nenhuma ação externa executada.

Auditoria 590: requisito confirmado pelo solicitante: o sistema final deve funcionar diretamente no deployment Vercel, sem demo visual como entrega. D00-24 agora registra Supabase DEV hospedado isolado como necessário, mas cotação atual e aceitação explícita de custo/provisionamento continuam pendentes. Build local otimizado passou, porém a base contém apenas página de preparação e não representa o SIGS funcional. Nenhum recurso remoto foi criado.

Auditoria 591: rechecagem read-only após o requisito Vercel confirmou projeto sem deployment, sem variáveis e GitHub size 0. Supabase org `amigosolidarios` é Free, um projeto listado; projeto DEV separado cotado em US$ 0/mês e branch em US$ 0,01344/h. README/ETAPA_00/ROADMAP atualizados; destino aguarda confirmação do titular e nenhum recurso foi provisionado.

Auditoria 592: revisão do workflow CI encontrou permissões mínimas, actions fixadas por SHA, credenciais persistentes desativadas e banco de teste apenas local. Nenhuma alteração necessária; CI remota ainda depende de código/refs publicados no GitHub.

Auditoria 593: `/api/health` implementado como liveness dinâmica, não cacheada e sem consulta ao Supabase. Build confirmou rota dinâmica; smoke em `next start` retornou HTTP 200, JSON mínimo e timestamp ISO. Suíte 94/94, lint e typecheck passaram. Isso melhora observabilidade do deploy, mas não substitui readiness de banco nem torna o SIGS funcional; o endpoint ainda não está publicado.

Auditoria 594: allowlist Supabase agora pode ser configurada por hostname público exato em Preview e Production via `NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST` e `NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST`; continua fechada quando ausente, rejeita host divergente e exige hosts distintos. Variáveis e instruções documentadas; configuração remota, projeto DEV, aplicação SIGS, push e deployment continuam pendentes. Testes/build registrados após execução.

Auditoria 595: testes TC479/TC480 verificam allowlist exata por alvo Vercel e que o hostname de produção só é aceito em Production. Suíte total 96/96, lint, typecheck, build otimizado e `git diff --check` passaram. Consulta atual Vercel confirma 0 deployments e 0 variáveis (incluindo ocultas) no projeto; não houve publicação nem alteração remota.


Auditoria 596: TC477/TC478 foram incluídos no plano formal para rastrear allowlist Supabase exata por alvo Vercel e restrição do host Production. O validador documental agora espera 478 casos únicos (456 TODO, 22 PASS); teste de rastreabilidade passou. `npm test` 96/96, `npm audit` 0 vulnerabilidades e `git diff --check` passaram. Vercel segue sem deployments nem variáveis; nenhuma ação remota.

Auditoria 597: TC479/TC480 testam o Proxy real com `VERCEL_ENV=preview` e `production`: CSP incorpora apenas o host Supabase exato do ambiente correspondente, sem host cruzado ou relaxamento de desenvolvimento. Plano formal totaliza 480 casos (456 TODO, 24 PASS). `npm test`, lint, typecheck, build, `npm audit` (0 vulnerabilidades) e `git diff --check` passam; nenhum ambiente remoto foi configurado.

Auditoria 598: builds simulados de Preview e Production passaram com `VERCEL_ENV` e hosts Supabase distintos, usando publishable key fictícia. Ambos compilam sem conexão com Supabase; `/api/health` permanece dinâmico. Isso verifica compatibilidade do build com os alvos Vercel, não funcionalidades SIGS nem deployment remoto.

Auditoria 599: auditoria de segurança incremental da base 01A não encontrou vulnerabilidade reproduzível. Revisão estática confirmou que apenas `/` e `/api/health` estão disponíveis; auth e módulos SIGS não existem. `npm audit` retornou 0 vulnerabilidades; `.env.local` ignorado; busca por chaves/tokens identificou apenas sentinel de teste. Gitleaks não está instalado e o histórico remoto não foi coberto; resultado não certifica módulos futuros nem produção.

Auditoria 600: varredura manual do histórico local Git examinou 4 commits; árvore atual tem 4 arquivos versionados e nenhum `.env`. Regex para formatos comuns de chave/token retornou 0 correspondências. É evidência limitada a padrões conhecidos; Gitleaks não está instalado e código/documentos não publicados não fazem parte do histórico.

Auditoria 601: Gitleaks 8.30.1, obtido e verificado por SHA-256 contra checksum oficial, examinou código/configuração/docs selecionados e histórico Git local completo (`--all`), sem achados. O workflow GitHub Actions agora executa a varredura em histórico completo com `contents: read`, sem persistir credenciais, comentários ou artefatos; actionlint 1.7.12 passou. Testes 99/99, lint, typecheck, npm audit (0 vulnerabilidades) e `git diff --check` passaram. `.env.local` foi excluído da varredura e permanece ignorado; nenhum valor foi exposto.

Auditoria 602: leitura atual confirma Vercel `amigosolidariosofc` como Next.js/Node 24, `live=false` e sem deployments. A listagem genérica retornou `domains=[]`; inspeção específica posterior confirmou `amigosolidariosofc.vercel.app` anexado/verificado. Não há variáveis de ambiente. Supabase lista somente `ephujmowttoqckmlizpm` ativo, previamente identificado como produção; nenhum Supabase DEV hospedado está disponível. Isso mantém D00-24 aberto para o requisito de funcionamento integrado na Vercel. GitHub Actions ainda não pode executar remotamente porque o repositório permanece sem refs. Nenhum serviço remoto foi alterado.

Auditoria 603: formalizada a rastreabilidade da varredura de segredos como TC481, com PASS limitado a Gitleaks/actionlint locais e CI remoto explicitamente não executado. O plano agora tem 481 casos únicos (456 TODO, 25 PASS) e o validador de documentos exige TC481. `npm test` 100/100, lint, typecheck, build Next.js, `npm audit --audit-level=moderate` (0 vulnerabilidades) e `git diff --check` passaram. Nenhum deployment ou serviço remoto foi alterado.

Auditoria 604: Gitleaks 8.30.1 reexecutado após a inclusão de TC481; zero achados em `src`, `supabase`, `.github`, `docs`, arquivos do projeto e histórico Git local `--all`. `.env.local` ignorado ficou fora do escopo. Nenhum conteúdo de achado foi exposto. A suíte, build e demais verificações de TC481 já haviam passado nesta mesma versão dos arquivos.

Auditoria 605: leitura Vercel/GitHub confirmou os projetos `amigosolidariosofc` (Next.js, Node 24) e `amigosolidarios` ligados ao mesmo repositório público vazio. Ambos estão sem deployment. A checagem específica posterior confirmou o domínio verificado `amigosolidariosofc.vercel.app` no projeto selecionado; a listagem genérica retornou `domains=[]`. O selecionado mantém SSO nos domínios Vercel. Como um push pode acionar ambos, publicar fica condicionado a impedir impacto no projeto que deve permanecer intacto e validar o acesso dos homologadores. Nenhuma configuração ou recurso remoto foi alterado.

Auditoria 606: build limpo de Preview Vercel passou com `.env.local` temporariamente fora do projeto, `VERCEL_ENV=preview` e variáveis Supabase vazias. O arquivo local foi restaurado; `.env.local` foi confirmado presente. Evidência limitada à compatibilidade de compilação da base 01A; não comprova Auth, backend ou módulos SIGS e não substitui deployment. Nenhum serviço remoto foi alterado.

Auditoria 607: CI agora compila alvos Vercel Preview e Production em steps separados, com `VERCEL_ENV` correspondente e sem chave Supabase. Os dois builds limpos foram executados localmente com `.env.local` fora do projeto e passaram. TC482 formaliza a verificação; o validador exige 482 casos (456 TODO, 26 PASS). Workflow atualizado passou actionlint 1.7.12; `npm test` 102/102, lint, typecheck, build, audit (0 vulnerabilidades) e `git diff --check` passaram. CI remoto continua pendente porque o repositório GitHub está vazio; nenhum deployment foi criado.

Auditoria 608: o smoke Production local de TC482 passou com `VERCEL_ENV=production` e variáveis Supabase vazias: home 200, `/api/health` 200/no-store e CSP `connect-src 'self'`, sem Supabase, HMR ou `unsafe-eval`. O processo foi encerrado e a porta fechada. Evidência apenas do runtime local 01A; não representa deployment nem módulos funcionais. Nenhum serviço remoto foi alterado.

Auditoria 609: revalidada a organização Supabase somente por metadados: plano Free, um projeto ativo; ferramentas não expõem cota de projetos ou elegibilidade de um segundo projeto gratuito. Mantidos D00-23 (01B local) e D00-24 (Preview hosted sem aprovação). Nenhuma consulta de custo ou criação foi feita; nenhuma infraestrutura foi alterada.

Auditoria 610: rechecagem autenticada da Vercel confirmou que `amigosolidariosofc` está sem deployment mais recente, com SSO habilitado nos domínios Vercel. O projeto não está pronto para homologação pela URL informada. Corrigida no D00-23 a afirmação não comprovada de que a criação do projeto grátis foi recusada por limite de cota; a elegibilidade permanece desconhecida. Nenhuma configuração remota foi alterada.

Auditoria 611: GET direto a `https://amigosolidariosofc.vercel.app/` respondeu 404. `git ls-remote origin` não retornou refs; o repositório remoto continua sem branch implantável. A branch local `docs/sigs-design` tem 37 mudanças staged/unstaged/untracked e não tem upstream; `.env.local` não está versionado e é ignorado por `.gitignore`. Como dois projetos Vercel estão ligados ao mesmo repositório, nenhum push foi feito. CI remoto e deployment continuam indisponíveis até resolver a estratégia de publicação sem afetar o projeto Vercel não selecionado. Nenhum estado remoto foi alterado.

Auditoria 612: a inspeção específica de `amigosolidariosofc.vercel.app` confirmou que o domínio está anexado e verificado no projeto selecionado, apesar de `get_project` retornar `domains=[]`. Não há alias/deployment publicado; o GET 404 é consistente com `latestDeployment=null`, não com ausência de associação do domínio. Corrigida a afirmação anterior de que não havia domínio associado. Nenhuma configuração remota foi alterada.

Auditoria 613: Supabase conectado confirma uma organização Free (`amigosolidarios`) com um projeto ativo. A documentação oficial atual permite dois projetos Free ativos, mas a cota considera projetos usados por membros Admin/Owner em outras organizações; a elegibilidade final não é exposta pela API conectada. A estimativa de US$ 0/mês para projeto separado não garante que a criação seja elegível. Nenhum projeto foi criado e nenhuma infraestrutura foi alterada.

Auditoria 614: revisão do workflow identificou que `supabase start` poderia escrever chaves locais do stack em logs públicos do GitHub Actions. O job agora redireciona stdout/stderr do comando para arquivo temporário no runner, remove esse arquivo ao concluir/falhar e informa somente erro genérico; `supabase status --env` mantém stdout em variável de processo e descarta stderr. Regressão TC483 passou; suíte 103/103, lint, typecheck e actionlint 1.7.12 com SHA-256 conferido contra metadado oficial passaram; `git diff --check` passou com avisos de finais de linha preexistentes em três documentos. CI remoto não foi executado (GitHub sem refs); nenhum serviço remoto foi alterado.

Auditoria 615: o tool de deployment Vercel aceita implantação por arquivos e seleção explícita do projeto, permitindo preparar Preview apenas em `amigosolidariosofc` sem um push ao repositório compartilhado. A estratégia foi registrada como pendente de execução até haver app funcional, Supabase DEV aprovado e validação do acesso SSO. GitHub/CI remoto continua pendente separadamente. Nenhum deployment, domínio ou projeto Supabase foi alterado.

Auditoria 616: reconciliação documental da associação de domínio Vercel. Atualizado o registro inicial que atribuía ausência de domínios aos dois projetos; a API de detalhe do domínio confirma `amigosolidariosofc.vercel.app` anexado/verificado ao selecionado. Segue sem deployment/alias, e o GET direto mantém 404. Nenhuma configuração remota foi alterada.

Auditoria 617: varredura dos registros antigos encontrou mais afirmações baseadas apenas no `domains=[]` da API genérica. Corrigidas as auditorias 539, 591 e 602 e o critério HSTS da Parte 01 para registrar domínio padrão associado/verificado e ausência de deployment, sem inferir ausência de domínio. Consulta remota somente leitura; nenhum estado foi alterado.

Auditoria 618: Gitleaks 8.30.1 (SHA-256 do arquivo de release confirmado contra metadado oficial) reexaminou a árvore do projeto em `.github`, `src`, `supabase`, `docs`, `public`, `.superpowers` e arquivos raiz exceto `.env.local`, além do histórico Git local `--all`; zero achados. A exclusão de `.env.local` é explícita; nenhum conteúdo de achado foi exibido. Nenhum serviço remoto foi alterado.

Auditoria 619: requisito de funcionamento direto na Vercel confirmado. A criação de Supabase DEV gratuito foi rejeitada pela cota do plano; verificação posterior confirmou que o único projeto listado continua sendo a produção bloqueada, sem novo recurso ou custo. O app ainda é base técnica 01A e o domínio Vercel selecionado não possui deployment funcional. Para integração implantada, é necessário um Supabase DEV hospedado aprovado (cota liberada, organização elegível ou branch paga aprovada) e concluir as funcionalidades da parte antes de promover. Nenhum serviço remoto foi alterado nesta atualização documental.

Auditoria 620: `ETAPA_00.md` foi alinhada ao estado observado de D00-24, substituindo a antiga pendência genérica de cotação pela rejeição explícita do projeto gratuito por cota e pelos caminhos ainda não aprovados. A stack local D00-23 permanece para desenvolvimento; não comprova Preview integrado. Alteração documental apenas, sem serviço remoto.

Auditoria 621: após o solicitante esclarecer que `ephujmowttoqckmlizpm` é o Supabase de Vercel Production e que liberará a cota para criar um DEV separado, foram configuradas somente as três variáveis públicas do Production em `amigosolidariosofc`; Preview continua sem Supabase. Revisão read-only confirmou zero tabelas e zero migrations de negócio antes da correção. Aplicada migration `20261127014040_revoke_public_execute_rls_auto_enable`: `anon`, `authenticated`, `service_role` e PUBLIC perderam EXECUTE na função SECURITY DEFINER; `postgres` manteve execução e o event trigger `ensure_rls` permaneceu enabled. Supabase Security Advisor retornou zero lints. A migration foi sincronizada ao repo e reset/test local passou (19/19). Nenhum deployment funcional foi criado; demais gates e módulos seguem pendentes.

Auditoria 622: rechecagem remota confirma que o Supabase Production continua sendo o único projeto Supabase listado e que `amigosolidariosofc` continua sem deployment; Preview permanece sem backend DEV. Na base 01A, foi adicionado `GET /api/ready` para falhar fechado (503) quando URL, chave publishable ou allowlist do Supabase não validam para o alvo Vercel atual. A resposta não expõe configuração e declara apenas validade sintática/allowlist; não testa conectividade nem disponibilidade do banco. `npm test` passou 105/105, lint, TypeScript e build passaram; a primeira execução de `tsc` encontrou apenas tipos `.next` desatualizados antes do build e passou após a regeneração. Nenhum serviço remoto foi alterado.

Auditoria 623: a tela interna de login está implementada como prévia visual, sem chamada Auth; não há signup público. Chromium local validou viewports 280–390 px, nomes AX, ordem Tab, foco nos títulos ao alternar login/recuperação e contraste 4,76:1 do placeholder. `npm test` 110/110, lint, typecheck e build passaram. Supabase local está ativo com 0 usuários Auth; o Supabase remoto listado continua sendo apenas Production. O domínio `amigosolidariosofc.vercel.app` está associado/verificado, mas o projeto Vercel não tem deployment; GitHub ainda não possui refs. A branch local `docs/sigs-design` tem alterações não publicadas. Nenhum serviço remoto ou banco foi alterado nesta auditoria; o push de Preview fica pendente até revisão/commit e gates de publicação.

Auditoria 624: revalidação read-only confirmou deployment Preview READY (`target=null`), `/api/health` HTTP 200 com HSTS `max-age=63072000; includeSubDomains; preload` e `/api/ready` HTTP 503 por ausência de Supabase DEV. O único projeto Supabase remoto continua Production; na Vercel as variáveis URL, publishable key e allowlist estão apenas no alvo Production. Revisão estática do código confirmou que o host conhecido de Production é recusado fora do alvo Production, a CSP exige configuração/allowlist validada e os helpers Supabase Auth ainda não têm callsites de negócio. `.env.local` foi inspecionado só pelos nomes das variáveis; valores não foram exibidos. Documentos ativos reconciliados; TC471 permanece TODO para Production; nenhum banco, ambiente remoto ou código de runtime foi alterado nesta auditoria.

Auditoria 625: revisão estática da base 01A reexaminou proxy/CSP, validação de URL e chave Supabase, `/api/health` e `/api/ready`; `npm audit --audit-level=moderate` retornou zero vulnerabilidades. `git ls-files` encontrou somente `.env.example` como arquivo de ambiente versionado e seus valores estão vazios. Nenhuma falha reproduzível exigiu patch. Cobertura não inclui runtime/Auth/RLS nem histórico remoto; nenhum serviço foi acessado ou alterado.

Auditoria 626: suíte completa reproduziu duas falhas em `requirements.test.ts` no Windows: os casos removiam linhas com LF literal enquanto os documentos estavam em CRLF, deixando os fixtures intactos. Alterados os casos para separar linhas com `/\r?\n/` e remover o cabeçalho com padrão LF/CRLF. O validador passou 40/40, suíte 110/110, lint, build, typecheck e diff check passaram. Sem alteração na lógica de produção ou no plano de testes.

Auditoria 627: Docker Engine 28.5.2 e Compose 2.40.3 instalados no Kali WSL 2; usuário padrão recebeu acesso ao daemon para uso local. Supabase CLI 3.4.0 iniciou o stack como usuário padrão, e `supabase test db` passou 63/63 no alvo local, sem reset. `.env.local` foi sincronizado com API URL/ chave publishable locais sem exibir valores; `/api/ready` local reportou configuração válida, `/api/health`, Auth health e REST responderam 200. Supabase Production e Vercel não foram alterados.

Auditoria 628: reconciliado estado documental 01B/01C com runtime atual. Docker/Supabase local ativos; consulta somente leitura confirmou uma organização, zero unidades, zero vínculos e zero contas Auth; `.env.local` aponta ao loopback local. Corrigida informação obsoleta de que runtime precisava ser iniciado. Lacuna funcional não resolvida: vínculo não tem encerramento auditável; D00-15 ainda exige homologação antes da automação do ciclo de vida. Sem migration, reset ou acesso remoto.

Auditoria 629: revisão da migration 01B e dos testes locais; `supabase test db` repetido no stack local: 63/63 passaram (44 testes 01B e 19 privilégios). Confirma somente o escopo coberto; TC473 segue parcial e ciclo de vida/RLS de negócio continuam pendentes de decisões. Nenhuma mutação de banco ou acesso remoto.

Auditoria 630: revisão estática de `.github/workflows/ci.yml` confirmou jobs configurados para app, scan Gitleaks e Supabase isolado (migrations + pgTAP). Execução remota continua impossível de observar sem refs no GitHub. `actionlint` e `gitleaks` não foram encontrados em PATH Windows nem WSL; verificações locais anteriores registradas não foram repetidas. Sem mudança no workflow ou acesso remoto.

Auditoria 631: login e-mail agora define `autoCapitalize="none"`, `autoCorrect="off"` e `spellCheck={false}`. O teste SSR foi primeiro executado e falhou pela ausência dos atributos; teste focal 1/1, suíte 110/110, lint, typecheck e build passaram. Sem alteração na autenticação ou no envio de credenciais.

Auditoria 632: smoke visual pós-build em Chromium local carregou `/` e confirmou na árvore AX o campo de e-mail, senha e botões de ação. Nenhuma credencial foi digitada; não houve submissão ou request de Auth. As propriedades contra autocorreção são verificadas no SSR automatizado; dev server encerrado depois do smoke.

Auditoria 633: conferida a propagação da hierarquia fornecida pelo solicitante para as decisões e matriz RBAC. `DIRECTOR` e `COUNCIL_MEMBER` (Vereador) têm mesmo nível organizacional, sem equivalência ou herança de permissões; `MANAGER`, `DOCTOR` e `NURSE` têm perfis próprios. Testes de rastreabilidade passaram 2/2: 20 códigos únicos e nenhum grant de módulo ao Vereador enquanto pendente. Matriz segue proposta para homologação; sem política executável alterada.

Auditoria 634: corrigida contagem ativa no cabeçalho do checklist após nova consulta read-only ao Supabase local: organização=1, unidades=0, vínculos=0 e usuários Auth=0. Sem escrita, reset ou acesso remoto.

Auditoria 635: encontrada incompatibilidade no ciclo de vida proposto em D00-15/TC448: PK atual de `user_unit_assignments(auth_user_id, unit_id)` impede nova atribuição para o mesmo par quando o registro anterior precisa ser preservado. D00-15 e TC448 agora exigem, se aprovado, suporte a múltiplos intervalos históricos e no máximo um vigente por par. Verificado em `pg_constraint`; `requirements.test.ts` passou 40/40 após a atualização documental. Nenhuma migration ou escrita foi executada; implementação aguarda homologação da regra.

Auditoria 636: Preview do projeto `amigosolidariosofc` atualizado com a versão local do formulário de login. Primeira criação falhou `NEXT_NO_VERSION` por `rootDirectory` inferido incorretamente; log confirmou `package.json` dentro de `src`. Redeploy com `rootDirectory=src` ficou READY (`dpl_GuLG5XateUaP3ATLZGRxHJeDkMpg`, `target=null`). Smoke: `/` 200 com os três atributos e aviso de Auth desconectado; `/api/health` 200; `/api/ready` 503 por ausência de Supabase DEV em Preview. Nenhum alvo Production, variável, banco ou projeto alternativo alterado.

Auditoria 637: revisão do fluxo de login encontrou que a submissão nativa era descartada sem feedback; Enter dependia de tratamento separado. Botão e Enter agora convergem ao onSubmit sem rede nem envio de credenciais. Teste focal falhou antes da alteração, depois passou; suíte 110/110, lint, typecheck e build passaram. Autenticação Supabase continua pendente. git diff --check passou após atualizar o registro.

Auditoria 638: fluxo semântico do login publicado somente em Preview. Tentativa com um arquivo gerou deployment READY mas 404 em todas as rotas; manifesto completo com paths sem prefixo também falhou build em `cacheComponents`, pois rootDirectory src não resolveu a configuração. Manifesto completo com prefixo src/ construiu READY. Smoke `/` 200 (pt-BR, botão submit e aviso), `/api/health` 200, `/api/ready` 503 esperado sem Supabase DEV. Projeto `live=false`, target nulo, sem alias Production.

Auditoria 639: validado o fluxo do login no Chromium local com dados fictícios. Enter em senha válida exibiu aviso; URL permaneceu igual e log do servidor mostrou só GET `/`, sem POST. Recuperação limpou a senha, exibiu aviso sem envio e, ao retornar, manteve senha vazia. Servidor encerrado; nenhuma chamada Auth/Supabase. Checklist e plano de testes atualizados.

Auditoria 640: estado local revalidado após o último uso. Supabase CLI 3.4.0 informa runtime Docker alcançável, readiness sleeping por ativação sob demanda; GET Auth health 200, REST OpenAPI 200 usando apenas a publishable key local, DB healthy, `config_drift=unchanged`; `auth.users=0` em query read-only. Não há DEV Supabase remoto: lista mostra somente Production; Vercel envs continuam apenas em Production. Não houve migration, signup, mutação de dados ou alteração remota.

Auditoria 641: removidos os atributos `name` dos campos do login de prévia para que um envio sem JavaScript/hidratação não serializasse credenciais em uma query string. O teste SSR e TC487 cobrem a regra. A suíte também revelou o validador documental preso em TC483 e 27 PASS; totais, fixtures e contagem foram alinhados a 487 casos e 31 PASS. `npm test` 110/110, lint, typecheck e build passaram. Naquele momento, o patch ainda não tinha sido publicado; o redeploy e smoke posterior estão registrados na Auditoria 642. Production e serviços de dados não foram alterados.

Auditoria 642: corrigido o caminho do manifesto após tentativa Preview falhar com `NEXT_NO_VERSION` por prefixo `src/` duplicado. Novo Preview `dpl_BY7vzzmq43r5NTRhZGPAVLwHjXPr` no projeto `amigosolidariosofc` ficou READY com `target=null` e sem alias; smoke `/` 200 confirmou os inputs sem `name`, `/api/health` 200 e `/api/ready` 503 esperado sem Supabase DEV. Projeto continua `live=false`; nenhum deployment Production, banco ou variável foi alterado.

Auditoria 643: revisão do guard de callsites do cliente Supabase encontrou contorno por `const { createSupabaseServerComponentClient } = await import(...)`; também não resolvia o import relativo `./server` a partir de `src/lib/supabase`. O guard agora identifica o módulo importado dinamicamente, resolve caminhos relativos e registra aliases extraídos por destructuring. O teste focal falhou antes da correção e passou 3/3 depois; suíte 110/110, lint, typecheck e build passaram. Sem callsite de negócio, Auth ou alteração de serviço remoto.

Auditoria 644 (2026-12-01): encontrada variante do mesmo contorno via `await import('../lib/supabase/server.js')`, que TypeScript resolve para o módulo `.ts`, inclusive quando o namespace dinâmico é guardado e destruturado depois. O teste focal falhou antes da mudança; normalizados sufixos `.ts/.tsx/.mts/.cts/.js/.jsx/.mjs/.cjs` e rastreada a variável namespace; a resolução do callsite passou 3/3. Suíte 110/110, lint, typecheck e build passaram; Auth e serviços remotos intocados.


Auditoria 645 (2026-12-01): TC490 corrigiu falso positivo no guard Supabase: nomes de export repetidos em módulos alheios eram considerados callsites reservados. O teste reproduziu a falha; importações e namespaces agora são vinculados à origem do módulo. Plano: 490 casos (456 TODO, 34 PASS).
npm test 110/110, lint, typecheck, build e git diff --check passaram. Nenhum serviço remoto foi alterado.


Auditoria 646 (2026-12-01): TC491 fechou contorno do guard por destructuring com chave calculada literal em import dinâmico e namespace estático; a regressão falhou antes e passou após reconhecer ComputedPropertyName. Plano: 491 casos (456 TODO, 35 PASS).
npm test 110/110, lint, typecheck, build e git diff --check passaram. Nenhum serviço remoto foi alterado.


Auditoria 647 (2026-12-01): TC492 encontrou que chamadas require() do módulo Supabase Server escapavam do guard em destructuring e namespace. O teste reproduziu as duas formas; o reconhecimento do módulo agora inclui require() com caminho literal. Plano: 492 casos (456 TODO, 36 PASS). npm test 110/110, lint, typecheck e build passaram. Nenhum serviço remoto alterado.


Auditoria 648 (2026-12-01): TC493 encontrou que caminhos do módulo Supabase armazenados em const e usados em import() ou require() escapavam da análise. O teste falhou antes e passou após resolver aliases simples de string constantes. Plano: 493 casos (456 TODO, 37 PASS). npm test 110/110, lint, typecheck e build passaram. Nenhum serviço remoto alterado.


Auditoria 649 (2026-12-01): TC494 corrigiu colisão de escopos na resolução de caminhos constantes; constante homônima em outra função sobrescrevia a origem do callsite. Busca agora respeita escopos léxicos e seleciona a declaração visível mais próxima. Plano: 494 casos (456 TODO, 38 PASS). npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.


Auditoria 650 (2026-12-01): TC495 encontrou caminho Supabase literal em variável let sem reatribuição que escapava do guard. A resolução agora aceita inicializador string literal de const/let e respeita escopo léxico. Plano: 495 casos (456 TODO, 39 PASS). npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.


Auditoria 651 (2026-12-01): TC496 corrigiu reatribuição literal de caminho em variável let: começava em módulo alheio e mudava para server Supabase antes do import. O guard agora considera a última atribuição literal visível. Plano: 496 casos (456 TODO, 40 PASS). npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.


Auditoria 652 (2026-12-01): TC497 encontrou alias encadeado de caminho, como const modulePath = serverModulePath, que escapava do guard. A resolução agora acompanha aliases literais em import() e require() com proteção contra ciclos. Plano: 497 casos (456 TODO, 41 PASS). npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.


Auditoria 653 (2026-12-01): TC498 corrigiu caminho de módulo condicional que podia selecionar Supabase em um dos ramos e escapava do guard. O resolvedor agora considera ramos literais de ternário e operadores lógicos ||, ?? e &&. Plano: 498 casos (456 TODO, 42 PASS). npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.


Auditoria 654 (2026-12-01): TC499 corrigiu contorno por alias encadeado de require(): a função de carregamento agora é rastreada quando copiada para uma ou mais constantes antes de receber o caminho Supabase. Plano: 499 casos (456 TODO, 43 PASS). npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.


Auditoria 655 (2026-12-01): TC500 corrigiu caminho de módulo com asserção TypeScript que escapava da análise literal, por exemplo '.../server' as const. O resolvedor agora remove wrappers as, satisfies, type assertion, non-null e parênteses antes de resolver o literal. Plano: 500 casos (456 TODO, 44 PASS). npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.


Auditoria 656 (2026-12-01): TC501 ampliou a resolução de caminhos literais para incluir variáveis var; o padrão escapava porque só const/let eram aceitos. Plano: 501 casos (456 TODO, 45 PASS). npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.


Auditoria 657 (2026-12-01): refinado TC501 após detectar que var declarada num bloco é acessível após o bloco no escopo de função/módulo. O teste reproduziu escape; o guard agora procura var no escopo de hoisting e interrompe em funções aninhadas. Plano: 501 casos (456 TODO, 45 PASS). npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 658 (2026-12-01): TC502 fechou caminho de módulo Supabase construído por template literal com substituição estática. Plano: 502 casos (456 TODO, 46 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 659 (2026-12-01): TC503 fechou contorno por asserções TypeScript em torno de import() dinâmico do Supabase Server. Plano: 503 casos (456 TODO, 47 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 660 (2026-12-01): TC504 fechou contorno por atribuição posterior do export client a variável. Plano: 504 casos (456 TODO, 48 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 661 (2026-12-01): TC505 fechou contorno por alias de client em destructuring assignment, inclusive chave computada literal. Plano: 505 casos (456 TODO, 49 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 662 (2026-12-01): TC506 passou a detectar invocações `.call()` e `.apply()` do client reservado. Plano: 506 casos (456 TODO, 50 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 663 (2026-12-01): TC507 passou a rastrear client reservado encapsulado por `.bind()` e chamado depois ou imediatamente. Plano: 507 casos (456 TODO, 51 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 664 (2026-12-01): TC508 passou a detectar chamadas do client reservado via Reflect.apply, inclusive acesso computado ao método. Plano: 508 casos (456 TODO, 52 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 665 (2026-12-01): TC509 passou a rastrear alias de Reflect.apply guardado em constante. Plano: 509 casos (456 TODO, 53 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 666 (2026-12-01): TC510 passou a rastrear Reflect.apply atribuído após declaração. Plano: 510 casos (456 TODO, 54 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 667 (2026-12-01): TC511 passou a rastrear Reflect.apply extraído via destructuring, com alias e shorthand. Plano: 511 casos (456 TODO, 55 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 668 (2026-12-01): TC512 passou a desembrulhar wrappers de parênteses e TypeScript ao analisar chamadas do client reservado. Plano: 512 casos (456 TODO, 56 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 669 (2026-12-01): TC513 corrigiu falso positivo de alias Supabase sombreado por parâmetro local. Plano: 513 casos (456 TODO, 57 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 670 (2026-12-01): TC514 corrigiu falso positivo para variável local homônima do alias Supabase. Plano: 514 casos (456 TODO, 58 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 671 (2026-12-01): TC515 corrigiu falso negativo introduzido por controle de shadowing, preservando alias local que recebe o client em atribuição posterior. Plano: 515 casos (456 TODO, 59 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 672 (2026-12-01): TC516 corrigiu falso negativo de alias local em ramos condicionais, evitando depender da ordem textual de writes mutuamente exclusivos. Plano: 516 casos (456 TODO, 60 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 673 (2026-12-02): TC517 corrigiu falso negativo do guard em que uma closure atribui o client Supabase a uma variável let externa. O rastreamento compara o binding léxico resolvido, preservando parâmetros sombreados e escopos irmãos. Plano: 517 casos (456 TODO, 61 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 674 (2026-12-02): TC518 cobriu atribuições lógicas OR/AND/nullish que podem atribuir o client reservado a uma variável local antes da chamada. Os três casos falharam antes e passaram após rastrear os operadores nos aliases e writes. Plano: 518 casos (456 TODO, 62 PASS). Teste focal 3/3, npm test 110/110, lint, typecheck, build e diff-check passaram. Nenhum serviço remoto alterado.

Auditoria 675 (2026-12-02): TC519 corrigiu o nome acessível variável do botão toggle de visibilidade da senha. O nome agora é estável e o estado usa aria-pressed, conforme WAI-ARIA APG. Plano: 519 casos (456 TODO, 63 PASS). Teste SSR, suíte 110/110, lint, typecheck, build e diff-check passaram. Não foi testado com leitor de tela. Nenhum serviço remoto alterado.

Auditoria 676 (2026-12-02): verificação de interação de TC519 no navegador local ficou BLOQUEADA. A árvore acessível confirmou o botão toggle, mas o Computer Use encerrou a operação por não determinar a URL da janela Chrome com confiança. Nenhum clique ou credencial foi enviado. Próximo passo: usar runner Browser Use confiável ou validação manual; sem alteração de código decorrente dessa tentativa.

Auditoria 677 (2026-12-02): pgTAP reproduziu que o trigger row-level de DELETE não bloqueava TRUNCATE da raiz quando todas as tabelas filhas eram incluídas. Migration local 20261202031808 adicionou trigger BEFORE TRUNCATE FOR EACH STATEMENT e revogou EXECUTE direto da função; TC520/TC521 aprovados. Plano: 521 casos (456 TODO, 65 PASS). Supabase test db 65/65, migration list local e advisors local confirmaram; consulta read-only após testes retornou 1 organização e zero unidades, vínculos ou usuários Auth; nenhum remoto alterado.

Auditoria 678 (2026-12-02): TC473 e o checklist esclareceram a fronteira de confiança do owner do schema/superuser; consulta read-only local confirmou tabela `organizations` de propriedade do papel `postgres` e triggers de DELETE/TRUNCATE habilitados. D00-18 foi corrigido: a raiz singleton tem schema draft local, mas homologação e TC473 integral continuam pendentes. Validador documental 40/40 e diff-check passaram; nenhum dado ou serviço remoto foi alterado.
Auditoria 679 (2026-12-02): leitura somente consulta das ACLs efetivas de `organizations`, `units` e `user_unit_assignments` confirmou RLS habilitada, zero policies, nenhum privilégio de tabela para `anon`, `authenticated` e `service_role`, e EXECUTE dos guards negado a esses papéis. `service_role` mantém `BYPASSRLS`, mas não tem grants nessas tabelas; esse papel não deve ser usado em fluxo de negócio nem receber acesso sem revisão RBAC/RLS. Nenhuma alteração de banco foi feita.
Auditoria 680 (2026-12-02): TC519 agora inclui interação real em navegador local. O toggle revelou e ocultou senha sintética, campo foi limpo; nenhum submit ocorreu e o log do Next mostrou somente GET /. Checklist e plano de testes atualizados; leitor de tela permanece pendente. Nenhum acesso remoto ou dado real foi usado.
Auditoria 681 (2026-12-02): revisão estática dos helpers Supabase e do Proxy confirmou que `createSupabaseServerComponentClient` permanece reservado a 01C; a busca na árvore `src` encontrou apenas sua definição e nenhum callsite de produção. Nenhuma falha nova reproduzível neste recorte, nenhuma alteração de código ou teste dinâmico. Auth não deve ser ativada até aprovação das políticas D00-04/15/16 e implementação do refresh/cookies response-aware.
Auditoria 682 (2026-12-02): reexecutados testes focais de configuração Supabase e CSP após a revisão SSR; 50/50 passaram em 2 arquivos. Sem alteração de código, config ou serviço externo.
Auditoria 683 (2026-12-02): default ACL read-only mostrou grants de Supabase nos objetos futuros do schema `storage`, enquanto `public` não apresentou grants para PUBLIC/anon/authenticated/service_role. No ambiente local, `storage.objects`/`storage.buckets` têm RLS habilitada, zero policies e zero buckets. A documentação oficial do Storage confirma que o schema é dedicado e que as políticas em `storage.objects` controlam operações; mantidos os grants da plataforma e registrada a dependência de políticas antes de ativar M29. Nenhuma alteração de banco foi feita.
Auditoria 684 (2026-12-02): tentativa autorizada de criar `amigosolidarios-dev` Free em `us-east-2` foi recusada pela Supabase por limite de 2 projetos Free ativos. O inventário pós-tentativa ainda lista apenas o projeto de Production; nenhum recurso foi criado. A API não identifica a origem do segundo slot contabilizado (pode ser quota de outro Owner/Admin). Não foi pausado Production nem autorizada opção paga. Bloqueio de Preview integrado registrado em D00-24 e checklist.
Auditoria 685 (2026-12-02): consultas Vercel read-only encontraram uma única tentativa `target=production`, `CANCELED`, sem aliases; nenhum deployment Production READY. Os deployments READY recentes são Preview (`target=null`). Corrigidos os resumos atuais do backlog, checklist e Etapa 00 para diferenciar tentativa cancelada de produção publicada. Nenhuma configuração Vercel alterada.

Auditoria 686 (2026-12-02): Preview atual publicado diretamente pelo Vercel MCP a partir de 18 arquivos de runtime/configuração do workspace, sem GitHub, `.env.local`, testes, documentação ou migrations. O primeiro pedido falhou por `invalid_root_directory` com `rootDirectory="."`; a raiz padrão resolveu. Deployment `dpl_GA25ztCq4ear5vBYXqcxc8zCiZo7` READY, `target=null`, sem alias; smoke `/` 200, `/api/health` 200, `/api/ready` 503 sem Supabase DEV. Chrome real confirmou tela pt-BR, toggle de senha 0→1 e recuperação/retorno com estado inicial restaurado; nenhum dado ou envio submetido. Production e Supabase permaneceram intocados.

Auditoria 687 (2026-12-02): reconsulta Supabase confirmou apenas o projeto `ephujmowttoqckmlizpm` (Production); sem DEV hospedado, quota Free não liberada de forma observável. D00-15 continua sem homologação do ciclo de vida de unidades/vínculos; migration local não foi alterada. Chrome Preview: submit com campos vazios acionou validação nativa no e-mail (“Preencha este campo”), sem inserir dados nem enviar formulário; leitor de tela permanece não testado.

Auditoria 688 (2026-12-02): revisão de segurança da base 01A/Preview examinou Proxy/CSP, validação e allowlist Supabase, rotas health/readiness, arquivos de ambiente, `.gitignore` e workflow CI. `npm audit --audit-level=low` retornou 0 vulnerabilidades; somente `.env.example` está versionado entre arquivos de ambiente; workflow limita permissões a `contents: read`, fixa ações por SHA e desativa persistência de credenciais no checkout. Nenhuma falha reproduzível ou correção de runtime encontrada. Limite operacional: `/api/ready` confirma configuração, não disponibilidade Auth/Postgres; manter essa distinção explícita até implementar/validar 01C.

Auditoria 689 (2026-12-02): investigada a divergência em que a árvore CUA anunciava o controle `aria-pressed` como checkbox. HTML da resposta do Preview confirma `<button type="button" aria-pressed="false">`; a semântica publicada é botão toggle, então a discrepância está na representação do adaptador AX. Nenhuma falha de código reproduzida; não houve alteração de runtime. A validação com leitor de tela continua pendente.

Auditoria 690 (2026-12-02): verificada a operação do toggle do Preview sem mouse. Tab levou o foco ao controle e Espaço alternou o estado 0→1→0, mantendo o foco; não foi digitada senha. Evidência cobre operação por teclado, não validação com leitor de tela. Nenhuma alteração de código ou serviço remoto.

Auditoria 691 (2026-12-02): rechecados os estados externos da infraestrutura de Preview. Supabase retorna uma organização Free e somente um projeto Production; Vercel retorna `live=false`, Preview READY e nenhuma implantação Production READY. A tentativa Production continua cancelada e sem alias. Nenhum ambiente ou dado foi alterado; D00-24 continua dependendo da liberação observável da cota.

Auditoria 692 (2026-12-02): inspeção read-only dos logs do Preview; janela `since=1h` foi rejeitada pela retenção do plano Hobby e a consulta corrigida para `since=30m` retornou “No logs found”. Nenhum erro de runtime foi observado nessa janela limitada; histórico anterior não verificado.

Auditoria 693 (2026-12-02): confirmado no Supabase local que `GET /auth/v1/health` com cabeçalho `apikey` publishable retorna HTTP 200. Nenhuma chave registrada, Production consultada ou dado alterado. Implementação de probe no `/api/ready` segue aguardando a escolha de escopo do solicitante.

Auditoria 694 (2026-12-02): `/api/ready` agora exige resposta HTTP 2xx do health Auth antes de retornar ready, usando publishable `apikey`, `cache: no-store` e timeout de 5 s. Testes inicialmente reproduziram 200 falso sem probe, depois cobriram Auth 503 e falha de rede. Smoke local reproduziu timeout com limite de 2 s durante cold start (handler 2,1 s); aumento para 5 s, após aquecimento retorna 200. Suíte 113/113, lint, typecheck e build passaram. Nenhum acesso remoto ou Postgres afirmado; Vercel Preview ainda precisa receber o snapshot atualizado.

Auditoria 695 (2026-12-02): Preview atualizado com TC522. Primeiro deployment `dpl_Ak3UbBqE13suksdkZ2cxannBrZ91` falhou em `missing_pages_app` porque os caminhos tinham prefixo `src/` duplicado; leitura do manifesto confirmou `src/src/src/app`. O manifesto corrigido removeu o prefixo redundante e gerou `dpl_5j7NNe8smoaS3qZpxBG5gEzXD9pT` READY (`target=null`). Smoke autenticado: `/` 200 (pt-BR), `/api/health` 200, `/api/ready` 503 esperado sem configuração Supabase DEV; nenhuma chave ou URL exposta. Nenhuma variável Production, migration, banco, `.env.local` ou branch GitHub foi alterada.

Auditoria 696 (2026-12-02): revisão de segurança identificou que o `fetch` de `/api/ready` seguia redirects por padrão; embora a URL inicial seja validada contra o projeto permitido, um redirect poderia encaminhar a chave publishable. O teste de contrato foi escrito primeiro e falhou; `redirect: "error"` foi adicionado, fazendo o handler responder 503 genérico em vez de seguir o destino. `npm test` 113/113, lint, typecheck e build passaram. Preview `dpl_CYMVabz4Rm5qHDMjCBTgw9fNAtud` READY (`target=null`); smoke `/` e health 200, readiness 503 por falta de DEV, nenhum host/chave Production na resposta. Sem acesso a Production ou banco.

Auditoria 697 (2026-12-02): pgTAP reproduziu 4 casos de whitespace periférico aceitos por `name = btrim(name)` (que só remove espaço ASCII): tab no início/fim de nome de unidade, NBSP final em código e em space final no nome institucional. Migration aditiva `20261202043000_reject_edge_whitespace_names.sql` atualizou as três constraints CHECK para rejeitar whitespace POSIX nas bordas; os 4 casos passaram após aplicação no Supabase local. `supabase test db` 69/69 (50 01B + 19 segurança base), sem reset; Production e dados remotos intocados.

Auditoria 698 (2026-12-02): após aplicar a migration 20261202043000 e executar pgTAP 69/69 sem reset, consulta read-only à stack Supabase local confirmou 1 organização, 0 unidades, 0 vínculos e 0 usuários Auth. Os fixtures da suíte foram revertidos como esperado; nenhum dado real ou serviço remoto envolvido.

Auditoria 699 (2026-12-02): catálogo Supabase local revisado em transação read-only para caminhos de acesso indiretos às tabelas 01B. `public` contém somente `organizations`, `units` e `user_unit_assignments`, todas com RLS; não há views, materialized views ou policies. `anon`, `authenticated` e `service_role` não têm SELECT; as únicas rotinas públicas são os triggers de DELETE/TRUNCATE, `SECURITY INVOKER` e sem EXECUTE para papéis API. Sem alteração de schema, dados ou serviço remoto.

Auditoria 700 (2026-12-02): revalidação atual `npm audit --audit-level=low` encontrou 0 vulnerabilidades. `npm ls --depth=0` mostra `@img/sharp-wasm32` e `@emnapi/runtime` como extraneous na árvore Windows; `npm explain` associa ambos a dependências/variantes WASM opcionais e o lockfile já os descreve como opcionais. Mantidos sem edição manual do lockfile; nenhum teste de aplicação foi executado nesta auditoria.

Auditoria 701 (2026-12-02): revisão da matriz RBAC contra as instruções de hierarquia confirmou os perfis `SUPER_ADMIN`, `DIRECTOR`, `COUNCIL_MEMBER`, `MANAGER`, `DOCTOR` e `NURSE` e a regra explícita de não herança. Diretor e Vereador não compartilham automaticamente permissão/aprovação; cada acesso depende da allowlist por recurso, ação e contexto. Nenhuma divergência encontrada; sem alteração de código ou permissões.

Auditoria 702 (2026-12-02): rechecagem manual em Chrome do Preview `dpl_GA25ztCq4ear5vBYXqcxc8zCiZo7` confirmou navegação por teclado entre campos e ações, foco de título ao alternar login/recuperação e validação nativa de e-mail vazio. Nenhuma credencial foi inserida e nenhum formulário enviado. Evidência apenas desktop; mobile e leitor de tela continuam pendentes.

Auditoria 703 (2026-12-02): revisão read-only do predicado `[[:space:]]` usado nas constraints 01B cobriu 25 codepoints ASCII/Unicode. O banco local reconheceu todos como whitespace e as expressões ancoradas no início/fim também corresponderam. Isso verifica a classe e o padrão, não substitui INSERT/UPDATE de regressão para todos os caracteres; sem mutação ou alteração de migration.

Auditoria 704 (2026-12-02): revisão do alvo de toque no login mediu 20 px de altura para “Esqueci minha senha”. Aplicado `min-h-6` a esse botão e ao retorno de recuperação; teste SSR falhou antes e passou depois, `npm test` 117/117, lint, typecheck e build passaram. Preview `dpl_9LoSLMNkYKKtLw8QhAFUohFTDihq` READY; Chrome mediu ambos com 24 px. `/api/ready` 503 esperado sem Supabase DEV; Production intocada.

Auditoria 705 (2026-12-02): Supabase CLI atualizada de 3.4.0 para 3.5.0 após confirmar que `supabase/config.jsonc` e o banco local usam PostgreSQL 17.12 (3.5.0 exige 15+). Binário Linux AMD64 verificado pelo SHA-256 oficial; cópia de retorno 3.4.0 preservada. Runtime antigo recusou a primeira execução antes de iniciar testes; stack local parada preservando volume, retomada com `--frozen`, config sem drift e pgTAP 69/69. O startup exato do workflow (`--runtime docker --preparation on-demand --frozen`) passou localmente e YAML parse passou. Workflow CI alinhado para 3.5.0; remoto não executado por falta de refs. Sem alteração em Production.

Auditoria 706 (2026-12-02): revalidação funcional do Preview `dpl_DmebWPhVgFm38se3noQTZwvAgYT7` confirmou pelo DOM que o autocomplete do e-mail alterna de `username` no login para `email` na recuperação. Os dois fluxos, em 280/320/390 px, não têm overflow horizontal; os links permanecem em uma linha e os alvos medem 24 px. Nenhuma credencial ou formulário foi enviado; sem alteração de código, banco ou Production.

Auditoria 707 (2026-12-02): teste HTTP sem sessão confirmou que o Preview `dpl_DmebWPhVgFm38se3noQTZwvAgYT7` retorna 302 para `vercel.com` SSO; o alias padrão do projeto não está associado e retorna 404. Nenhum cookie/segredo foi enviado nem alteração de configuração aplicada.

Auditoria 708 (2026-12-02): corrigida a enumeração anterior de `[[:space:]]`, que registrara 25 codepoints; a consulta ao PostgreSQL local encontrou 29, incluindo U+001C–U+001F. PgTAP ampliado para exercitar os 29 como valor vazio, prefixo e sufixo nos três campos sujeitos às constraints; `supabase test db` passou 72/72 (53 01B + 19 privilégios). Rollback confirmado por consulta read-only (1 raiz, zero unidades, vínculos e Auth users). Nenhuma alteração de migration ou ambiente remoto.

Auditoria 709 (2026-12-02): pgTAP de segurança padrão ampliado para falhar se qualquer tabela permanente existente em `public` ficar sem RLS; `supabase test db` passou 73/73 (53 01B + 20 segurança) no stack local, com transação revertida e sem reset. Os privilégios padrão seguem revogados, sem migrations de schema ou acesso remoto nesta revisão.

Auditoria 710 (2026-12-02): pgTAP de privilégios também passou a rejeitar qualquer função em `public` executável por `anon`, `authenticated` ou `service_role`, incluindo grants explícitos de migrations futuras. Suíte local passou 74/74 (53 01B + 21 segurança); sem reset, migration ou acesso remoto.

Auditoria 711 (2026-12-02): revisão estática do login visual e `GET /api/ready`. Formulário não chama Auth nem envia credenciais; prontidão não expõe detalhes e só confirma alcance do Auth, sem afirmar disponibilidade de Postgres. Nenhum defeito reproduzível no recorte; nenhum teste de runtime executado e nenhuma alteração de código/serviço.

Auditoria 712 (2026-12-02): alinhado o bloqueio de vulnerabilidades do workflow CI de `moderate` para `low`, igual ao limiar das últimas verificações locais. `git diff --check` passou; execução do CI remoto continua pendente porque o GitHub está sem refs.

Auditoria 713 (2026-12-02): revisão estática das migrations e pgTAP 01B cobriu singleton/proteção da raiz, FKs, unicidade de código, RLS/grants e proteção contra DELETE/TRUNCATE. Nenhum defeito novo reproduzível no recorte; encerramento/reatribuição auditável continua condicionado à decisão D00-15. Nenhuma consulta ou mutação de banco/teste foi executada nesta revisão.

Auditoria 714 (2026-12-02): revisão estática da página, metadados e segurança de resposta encontrou `lang=pt-BR`, título/descrição, CSP com `frame-ancestors 'none'`/`form-action 'self'` e headers `nosniff`, `X-Frame-Options: DENY` e `Referrer-Policy`. Nenhuma falha reproduzível; HSTS em Production depende de deployment Production ainda inexistente. Sem alteração de código/serviço ou teste de runtime.

Auditoria 715 (2026-12-02): `npm audit --audit-level=low` retornou zero vulnerabilidades. `npm ls --depth=0` terminou sem erro e repetiu `@emnapi/runtime`/`@img/sharp-wasm32` como `extraneous`, já associado em revisão anterior a dependências WASM opcionais; lockfile preservado.

Auditoria 716 (2026-12-02): conteúdo versionado rechecado com `git ls-files`; somente `.env.example` entre arquivos `.env`, nenhum segredo/chave privada nem dependência/artefato de build versionado. `git check-ignore -v .env.local` confirmou exclusão pela regra `.env*`. Nenhum conteúdo local de ambiente foi aberto.

Auditoria 717 (2026-12-02): reconciliadas contagens atuais entre `PARTE_01_M01.md` e `PLANO_DE_TESTES.md`: estado vigente 74/74 (53 01B + 21 segurança); 72/72 permanece descrito como histórico daquela rodada. `git diff --check` passou; sem mudança de código, testes ou banco.

Auditoria 718 (2026-12-02): reconsulta Vercel read-only confirmou Preview mais recente `dpl_DmebWPhVgFm38se3noQTZwvAgYT7` READY (`target=null`) e única implantação Production `dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x` CANCELED. Sem alteração de deployment, alias ou configuração.

Auditoria 719 (2026-12-02): smoke HTTP autenticado do Preview: `/` 200 com `lang=pt-BR`, `/api/health` 200 e `/api/ready` 503 por configuração Supabase inválida/ausente. Headers incluem CSP, `no-store`, `nosniff`, `X-Frame-Options: DENY` e HSTS. Evidência não cobre interação de navegador nem Production; sem alteração remota.

Auditoria 720 (2026-12-02): duas respostas do Preview vieram de cache HIT (`public, max-age=0, must-revalidate`); em ambas o nonce de HTML/script/style correspondeu ao CSP daquela resposta e mudou entre respostas. Página atual não contém dados de usuário; rever cache por rota antes de implementar conteúdo autenticado. Sem alteração de código/configuração.

Auditoria 721 (2026-12-02): Chrome tab `290284866` confirmou a URL do Preview READY e expôs árvore de acessibilidade com rótulos de e-mail/senha e nomes dos botões. Superado o bloqueio anterior de confirmar a URL para inspeção read-only; nenhuma interação foi executada e leitor de tela continua pendente.

Auditoria 722 (2026-12-02): interação desktop no Chrome confirmou a ordem de foco por Tab, a transição login/recuperação com foco nos títulos e o toggle de senha vazia; nenhum dado foi digitado nem formulário enviado. Leitor de tela segue pendente.

Auditoria 723 (2026-12-02): botão “Entrar” com campos vazios disparou validação nativa (“Preencha este campo”), focou o e-mail e manteve a URL. Nenhum dado inserido ou formulário enviado; sem mudança de código/serviço.

Auditoria 724 (2026-12-02): recontagem por identificador único do `PLANO_DE_TESTES.md` confirmou 523 casos, 456 TODO e 67 PASS; o parser considerou o rótulo especial `PASS:` de TC469. Não havia divergência no resumo.
Auditoria 725 (2026-12-02): revisão estática de `GET /api/ready` confirmou allowlist por ambiente, redirect bloqueado, timeout de 5 s, `no-store` e erro genérico sem detalhes. A rota verifica alcance de Auth, não Postgres, distinção mantida nos documentos. Sem falha nova e sem testes de runtime nesta revisão.
Auditoria 726 (2026-12-02): revisão estática de `readSupabasePublicConfig` não encontrou bypass da allowlist ou SSRF reproduzível; host remoto exige HTTPS e aprovação exata, credenciais/porta/path/query/hash são rejeitados e o host Production é bloqueado fora de Production. Loopback limitado ao Supabase local em development. Nenhum teste de runtime executado.
Auditoria 727 (2026-12-02): revisão estática do Proxy/CSP não encontrou falha nova; nonce criptográfico por requisição propagado ao render e response, exceções de desenvolvimento isoladas ao alvo local e headers básicos globais. Nenhum teste dinâmico executado nesta revisão.
Auditoria 728 (2026-12-03): após atualizar os registros de checklist, segurança e prontidão, `npm test -- src/lib/quality/requirements.test.ts` passou com 41/41; matriz Q/TC e resumos documentais sem divergência detectada.

Auditoria 729 (2026-12-03): TC519 tinha expectativa obsoleta de `aria-pressed="false"`, em conflito com o componente atual, que usa o texto visível “Mostrar”/“Ocultar” como nome acessível e remove estado/label redundantes. Navegador local confirmou alternância de nomes e foco estável; teste SSR confirma ausência dos atributos redundantes. Plano/checklist alinhados; leitor de tela segue não testado.

Auditoria 730 (2026-12-03): revisão do guard Supabase reproduziu quatro caminhos indiretos que escapavam à detecção: alias ligado diretamente a import dinâmico, export chamado dentro de callback `.then()`, encadeamento de `.bind()` e `Reflect.apply()` sobre função ligada. Revisão independente encontrou ainda destructuring do export no callback `.then()`. Cobertura ampliada em TC488/TC507/TC508 e correções no guard; suíte focada 16/16 e completa 129/129, lint, typecheck e build passaram. Teste negativo adicional confirma que parâmetro homônimo em escopo irmão não é classificado como client dinâmico. Matriz de aceite permanece 523 IDs (456 TODO/67 PASS); CI GitHub e deployment Production continuam pendentes. Nenhum serviço remoto alterado.

Auditoria 731 (2026-12-03): duas auditorias independentes confirmaram zero vulnerabilidades atuais em `npm audit`, ausência de Auth real por gates D00 e ausência de deployment Production ativo/integração Preview-Supabase DEV. O checklist e o resumo 01A tinham totais vigentes antigos (122 testes/guard 9/9); atualizados para 129/16, preservando linhas históricas. Teste de rastreabilidade 41/41 e `git diff --check` passaram; sem mudança em serviços remotos.

Auditoria 732 (2026-12-03): revisão independente do schema 01B e do fluxo visual de login/recuperação não encontrou falha reproduzível. A cobertura automatizada da UI permanece SSR/autocomplete (2/2); foco, recuperação, toggle de senha e validação nativa têm evidência manual registrada. O checklist foi atualizado para explicitar essa divisão; nenhum código ou banco alterado.

Auditoria 733 (2026-12-03): estado remoto revalidado: repositório GitHub sem branches, único Supabase visível é o alvo Production, Vercel Preview READY e único deployment Production CANCELED. Leitura dos eventos/logs do deployment falhou com 403; CLI Vercel não está instalada localmente, portanto não foi possível confirmar a causa do cancelamento. Nenhuma configuração ou deployment foi alterado.

Auditoria 734 (2026-12-03): comparação da hierarquia definida pelo solicitante com o baseline encontrou que Medicina e Enfermagem estavam implícitas dentro de “executores/operadores”. Baseline e especificação agora as nomeiam após Gerência e Recepção, seguidas das demais funções executoras/operadoras. Mantida a regra de não herança automática; nenhum acesso foi concedido.

Auditoria 735 (2026-12-03): a cobertura de TC485 no login/recuperação era apenas manual para transições. Incluído `happy-dom` 21.0.4 como dependência de teste fixada; dois testes de interação validam foco, troca de telas, limpeza da senha, validação e ausência de chamadas de rede. `npm ci`, suíte 131/131 (login 4/4), lint, typecheck, `npm audit --audit-level=low` (0 vulnerabilidades), build e rastreabilidade 41/41 passaram. Sem Auth real, dados reais ou alterações remotas.

Auditoria 736 (2026-12-03): TC485 ampliado com teste automatizado para campos obrigatórios no login. Submissão sem e-mail ou sem senha não mostra resultado e não chama a rede; após campos válidos, a tela segue apenas em modo de prévia. Login focal 5/5, suíte completa 132/132, lint e typecheck passaram; `git diff --check` e rastreabilidade registrados após atualizar os totais. Sem alteração de autenticação.

## Auditoria 737 — Preview Vercel atualizado (2026-12-03)
Deployment dpl_42mL5B6YYqSHsNVjRJD7Cu2ic5Ai READY em https://amigosolidariosofc-eo3bwgntz-dinheirodegraca013-specs-projects.vercel.app/. Smoke autenticado: raiz 200, lang=pt-BR; /api/health 200; /api/ready 503 com supabaseConfiguration=invalid. Confirma publicação da interface em Preview, não prontidão para uso com autenticação. Supabase Production, deployment Production e GitHub não alterados.

## Auditoria 738 — allowlist imutável para Supabase Production (2026-12-03)
Reprodução: ambiente Production aceitava qualquer host quando a URL e `NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST` eram trocados juntos. A allowlist de runtime agora aceita apenas `ephujmowttoqckmlizpm.supabase.co`; outros valores deixam o projeto não confirmado e não ampliam a CSP. TC524 criado. `npm test` 133/133, lint, typecheck e `git diff --check` passaram. O teste é unitário: nenhuma variável Vercel ou projeto Supabase remoto foi alterado.

Auditoria 739 (2026-12-03): a configuração Supabase de Production foi endurecida para aceitar somente `ephujmowttoqckmlizpm.supabase.co` como host autorizado; substituição simultânea da variável e URL reproduzida e bloqueada. TC524 criado; suíte 133/133, rastreabilidade 41/41, lint, typecheck e build local passaram. A mudança foi publicada em Preview `dpl_J21ah5bRbiqEtfFX31tp35YLEcWP` (READY, `target=null`, sem alias Production); build remoto concluído, página e health 200, readiness 503 esperado sem Supabase DEV. Nenhuma variável, database Production, GitHub ou alias de produção foi alterado.
## Auditoria 740 — rechecagem do Supabase DEV (2026-12-03)
A listagem atual mostra uma organização (`amigosolidarios`) e somente o projeto `ephujmowttoqckmlizpm` em `ACTIVE_HEALTHY`, classificado como Production. Nenhum DEV é listado. A API não expõe a cota total/compartilhada nem confirma sua liberação; não foi feita nova tentativa de criação nem alterado plano. D00-24 continua pendente.

Auditoria 741 (2026-12-03): TC524 agora cobre no Proxy o caso de URL e allowlist Production alteradas juntas; a CSP não inclui origem Supabase alternativa. TC485 ganhou teste DOM de `form.requestSubmit()` além do teste de clique, sem envio à rede. Suíte completa 135/135, login 6/6, Proxy CSP 9/9, rastreabilidade 41/41, lint, typecheck e `git diff --check` passaram. Nenhum dado real, Auth ou ambiente remoto utilizado.

Auditoria 742 (2026-12-03): `npm audit --audit-level=low` retornou 0 vulnerabilidades. `npm ls --depth=0` mostrou duas cópias classificadas como extraneous (`@emnapi/core`, `@img/sharp-wasm32`); a explicação do npm identifica o primeiro como arquivo de suporte WASM opcional bundled pelo Tailwind, e `npm prune --dry-run` não indicou remoção. Nenhum lockfile/dependência foi alterado. `git diff --check` passou.

## Auditoria 743 — caminho de publicação isolado no GitHub/Vercel (2026-12-03)
Rechecagem read-only: o repositório GitHub continua sem branches; contexto Vercel confirma que `amigosolidariosofc` e outro projeto (`amigosolidarios`) estão vinculados ao mesmo repositório. A primeira criação de `main` pode acionar deployments de ambos, contrariando a instrução anterior de preservar o outro projeto. O `gh` CLI não está instalado e o histórico local registra que push foi recusado por credencial de outra conta. Nenhuma criação de arquivo/branch, push ou alteração Vercel foi feita. Próximo passo de publicação deve criar origem/branch isolada que não dispare Produção nem altere o projeto irmão; `/api/ready` também continua bloqueado pela ausência de Supabase DEV e Auth real.

## Auditoria 744 — anúncio acessível das respostas de acesso (2026-12-03)
TC485 ganhou cobertura de `role="status"` e `aria-live="polite"` nas respostas de prévia do login e da recuperação. A mutação para `aria-live="off"` falhou nos dois testes; configuração correta restaurada. Suíte completa 137/137 (login 8/8), lint, typecheck e `git diff --check` passaram. Nenhum runtime, ambiente remoto ou dado real foi alterado.

## Auditoria 745 — região de anúncio montada antes do resultado (2026-12-03)
O teste de regressão reproduziu que o login não tinha a região `[role="status"]` no DOM inicial. O componente agora mantém uma região `aria-live="polite"` vazia e visualmente oculta, exibindo-a junto ao resultado; isso permite que leitor de tela observe a atualização de texto. Teste focal 9/9; suíte 138/138, lint, typecheck, build local e `git diff --check` passaram. Correção local ainda não publicada em Preview; nenhum ambiente remoto alterado.

## Auditoria 746 — publicação da região acessível na prévia (2026-12-03)
Preview `dpl_HTZqDWgzXXiLFq8MWNYiFJ4wzUGt` no projeto `amigosolidariosofc` ficou READY (`target=null`). Smoke autenticado: `/` 200, HTML contém região `role="status"` com `aria-live="polite"` montada e `sr-only` antes do resultado; `/api/health` 200. `/api/ready` permanece 503 pela falta de Supabase DEV. Nenhum deployment Production, alias, banco, variável ou branch GitHub foi alterado.

## Auditoria 747 — cota Free impede provisionar Supabase DEV (2026-12-03)
Após a indicação do usuário de que liberaria a cota gratuita, foi reconsultada a organização `amigosolidarios` (plano Free) e tentada a criação de `amigosolidarios-dev` em `sa-east-1`. Supabase recusou por limite de 2 projetos Free ativos, embora `list_projects` retorne somente `ephujmowttoqckmlizpm` (Production). Nenhum projeto foi criado/pausado e nenhum custo foi cobrado ou aceito; Production não foi interrompido. D00-24 continua bloqueando a integração Auth no Preview até um slot gratuito ser liberado.

## Auditoria 748 — lockfile e revalidação da prévia (2026-12-03)
Reconciliado o `package-lock.json` após o build remoto com `npm ci` falhar em `@emnapi/runtime@1.11.3`; Vercel concluiu o build com `npm install` e o lockfile presente no deployment. A versão `dpl_FMSsk2LUHBqpdUasdjwbvkbFUTuQ` está READY (`target=null`); smoke autenticado `/` 200 com `lang=pt-BR` e região persistente `aria-live`, `/api/health` 200, `/api/ready` 503 sem configuração DEV. Após a atualização do lockfile: testes 138/138, lint, typecheck, build, `npm audit` (0 vulnerabilidades) e `git diff --check` passaram. Dois envios incompletos anteriores falharam (`NEXT_NO_VERSION` ao enviar só o lockfile e `npm ci` no manifesto completo); nenhum deles alterou Production.

## Auditoria 749 — publicação GitHub isolada segue indisponível (2026-12-03)
Repo `dinheirodegraca013-spec/AMIGOSOLIDARIOS` segue vazio, sem branches. `create_file` inicializaria o default `main`; `create_branch`/`create_commit` requerem base existente. Os projetos Vercel `amigosolidariosofc` e `amigosolidarios` estão ligados ao mesmo repositório, então não inicializar o repo sem um plano que proteja o projeto irmão. O deploy direto da API no Preview SIGS continua funcionando; nenhum commit, branch ou configuração foi alterado.

## Auditoria 750 — npm ci reproduzível na prévia (2026-12-03)
Build com `npm ci` do npm pré-instalado no Vercel falhou solicitando `@emnapi/runtime@1.11.3`, enquanto `npm install` teve êxito. O ambiente local usa npm 11.6.2 e `npm ci --dry-run` passou após sincronização do lockfile. Fixado o instalador do Preview como `npx --yes npm@11.6.2 ci`: deployment `dpl_DsaNPLUdiaTeCB1fDqRWMZbkPKpu` ficou READY; logs confirmam 106 pacotes instalados e build Next.js. Smoke `/` 200 com live region, `/api/health` 200 e `/api/ready` 503 sem Supabase DEV. O hash SHA-1 local do lockfile corresponde ao UID publicado. Nenhuma alteração em Production.

## Auditoria 751 — CI alinhado ao npm validado no Vercel (2026-12-03)
O job `verify` em `.github/workflows/ci.yml` agora instala com `npx --yes npm@11.6.2 ci`, a mesma versão que concluiu a instalação limpa na prévia. Isso remove a divergência de versão que fazia o npm padrão do Vercel recusar o lockfile. `git diff --check` passou; actionlint não está instalado neste workspace. CI remoto continua sem execução porque o repositório GitHub está vazio.

## Auditoria 752 — comando de instalação fixado na configuração Vercel (2026-12-03)
Atualizada a configuração do projeto `amigosolidariosofc` para `npx --yes npm@11.6.2 ci` após validar o mesmo comando em build Preview READY. A reconsulta confirma que `dpl_DsaNPLUdiaTeCB1fDqRWMZbkPKpu` continua sendo o Preview mais recente e READY (`target=null`); nenhum deployment, domínio, variável ou projeto Production foi promovido ou alterado.

## Auditoria 753 — smoke remoto de headers e dados do login (2026-12-03)
Revalidada a prévia `dpl_DsaNPLUdiaTeCB1fDqRWMZbkPKpu`: raiz 200 com `lang=pt-BR`, live region persistente, inputs sem `name` e nonce CSP do HTML igual ao CSP; diretivas `form-action 'self'`, `frame-ancestors 'none'`, `object-src 'none'`. `/api/health` 200 com `no-store`, HSTS, `nosniff`, `X-Frame-Options` e `Referrer-Policy`; `/api/ready` 503 com resposta genérica, sem detalhes de URL/chaves. Sem vazamento ou regressão reproduzível; nenhuma configuração foi alterada neste smoke.

## Auditoria 754 — limite Supabase sem inventário de cota no conector (2026-12-03)
Reconsulta confirmou plano Free, somente o projeto Production listado, nenhum projeto DEV, Preview sem configuração Supabase e nenhum deployment Production READY. O catálogo Supabase conectado oferece somente `list_projects`/`get_organization` para esse diagnóstico; não há consulta de quota nem lista de projetos pausados para explicar o contador de 2 projetos ativos. Não houve nova tentativa de criação nem qualquer pausa. Próximo passo externo: revisar o painel Supabase da organização e liberar um slot gratuito sem pausar Production.

## Auditoria 755 — custo da varredura do guard Supabase (2026-12-03)
A execução completa reproduziu timeout em 1 de 145 testes: o scan da aplicação passava pela análise de shadowing em toda chamada. A hipótese foi confirmada pelo fluxo: `hasShadowedReservedParameter` varria escopos antes de confirmar qualquer referência ao client. Reordenado para executar a análise cara somente em chamadas candidatas; `npm test` passou 145/145 em 5,56 s. `npm audit --audit-level=low` encontrou 0 vulnerabilidades; lint, typecheck, build e `git diff --check` passaram. Primeira checagem lint identificou somente formatação, corrigida com Biome. Nenhuma alteração Supabase/Vercel/GitHub; Production permanece CANCELED.

## Auditoria 756 — negação direta de DML para papéis API em 01B (2026-12-04)
Na stack Docker local indicada por D00-23, psql conectou ao banco codex/sigs-foundation-preview em 172.17.0.3:5432, sem exibir credenciais. Estado inicial lido: uma organização e zero unidades. Tentativas transacionais de SELECT, INSERT, UPDATE, DELETE e TRUNCATE em public.units foram negadas aos papéis anon, authenticated e service_role (15/15). A contagem final de unidades permaneceu zero. Evidência parcial de TC473; gates D00-01/03/13/14/15/16/18, owner/Super Admin e rotas API/RPC/grants/defaults continuam pendentes. Production não foi acessada.

## Auditoria 757 — ACL direta nas três tabelas 01B (2026-12-04)
Na stack Docker local de D00-23, psql realizou 45 tentativas transacionais: SELECT, INSERT, UPDATE, DELETE e TRUNCATE contra organizations, units e user_unit_assignments, como anon, authenticated e service_role. Todas foram negadas por permissão. Contagens antes/depois: 1 organização, 0 unidades, 0 vínculos, 0 usuários Auth. Evidência parcial de TC473; o caso permanece TODO para D00-01/03/13/14/15/16/18, owner/Super Admin e caminhos API/RPC/grants/defaults. Production não foi acessada.
## Auditoria 758 — revalidação da tela visual de login (2026-12-06)

`npm test -- src/app/login-form.test.ts` passou 9/9; lint verificou 29 arquivos sem ajustes e `npm run typecheck` passou. Nenhum código foi alterado. A execução valida somente a UI local; não comprova Supabase Auth, sessão, recuperação, MFA, bootstrap nem autorização. Esses itens permanecem bloqueados pelos critérios institucionais 01C/D00-15/16.
## Auditoria 759 — corrigir estado factual do Supabase na Parte 01 (2026-12-06)
PARTE_01_M01.md agora classifica o Supabase DEV hospedado como conectividade verificada e operações de negócio bloqueadas; removida a afirmação incorreta de que nenhum banco remoto foi acessado, pois houve consultas somente de leitura ao catálogo, advisories e ACL. Nenhuma mutação remota. git diff --check passou.
## Auditoria 760 — validar matriz documental após reconciliação de ambiente (2026-12-06)

npm test -- src/lib/quality/requirements.test.ts passou 41/41; mudanças recentes foram documentais e git diff --check passou. Isso valida o validador e as regras da matriz cobertas pela suíte, não a implementação de Auth ou dados remotos.
## Auditoria 761 — revalidar Preview/Production e readiness Supabase (2026-12-06)
Vercel MCP confirmou amigosolidariosofc live=false, Preview READY em target=null e único deployment Production CANCELED. Fetch autenticado de /api/ready respondeu 200 com configuração válida e Auth alcançável; CSP manteve origem exata do Supabase DEV. Nenhuma configuração/deployment/banco alterado.
## Auditoria 762 — limpar pendências históricas e comandos truncados (2026-12-06)
Corrigida a nota de erro Free do checklist, que ainda pedia liberar cota apesar da confirmação posterior do Supabase DEV. Corrigidos também três registros nos quais PowerShell havia removido o primeiro caractere de npm. Busca documental e git diff --check não apontaram resíduos.
## Auditoria 763 — advisories de dependências (2026-12-06)
npm audit --audit-level=low terminou com 0 vulnerabilidades no lockfile local. Nenhum pacote foi atualizado. Resultado não substitui revisão de código, runtime, Auth, RLS ou configuração de produção.
## Auditoria 764 — estado atual aguardando nova varredura Gitleaks (2026-12-06)
O executável Gitleaks não está no PATH do Windows. A última varredura registrada é de 2026-12-02 (5 commits/1,96 MB, zero achados após exceções exatas), anterior às alterações posteriores da workspace. A varredura do estado atual fica pendente até disponibilizar uma cópia verificada do scanner; nenhuma instalação ou alteração de workflow foi feita.
## Auditoria 765 — varredura Gitleaks atual da árvore versionável (2026-12-06)
Gitleaks 8.30.1 validado por SHA-256/tamanho do release oficial. Scan de 88 arquivos rastreados e não ignorados encontrou 0 achados; histórico Git --all também 0. Quatro fixtures deliberadas geraram falsos positivos e receberam fingerprints exatos por arquivo/regra/linha em .gitleaksignore, verificados em cópia temporária tanto com dir quanto com git. Scan de toda a pasta também marcou arquivos ignorados .env.local e .next; eles não fazem parte do conteúdo versionável. Nenhum valor de segredo foi emitido; não houve alteração remota.

## Auditoria 766 — reconciliação da contagem do gate D00-18 (2026-12-06)
O `PLANO_DE_TESTES.md` tem 569 linhas de casos/referências, com 524 IDs distintos no intervalo TC001–TC524. Corrigida a contagem ativa de D00-18, de 523 para 524 casos únicos; histórico antigo permanece datado. `git diff --check` passou; nenhuma função ou gate foi considerado homologado.

## Auditoria 767 — explicitar bloqueio da stack local nos resumos (2026-12-06)
README e Etapa 00 agora indicam que Kali WSL não inicializa (`Wsl/Service/E_UNEXPECTED`) e que 74/74 pgTAP é resultado histórico de 2026-12-04, aguardando reexecução. Revisão documental; Supabase remoto e Windows não foram alterados.

## Auditoria 768 — validar ausência de runtime local alternativo (2026-12-06)
Docker Desktop não foi encontrado nos caminhos padrão; Docker, Podman, `psql`, `postgres`, `initdb` e `pg_prove` não estão disponíveis e não há listener nas portas locais esperadas. O bloqueio do pgTAP continua sendo o WSL indisponível. A suíte documental `npm test -- src/lib/quality/requirements.test.ts` passou 41/41 após as correções de status; `git diff --check` passou. Nenhum serviço remoto ou configuração Windows foi alterado.

## Auditoria 769 — revisão estática das constraints de whitespace 01B (2026-12-06)
A migration e TC523 cobrem 29 codepoints `[[:space:]]` para instituição, unidade e código, nos casos somente whitespace e nas duas bordas. Nenhum defeito estático encontrado. O pgTAP 74/74 de 2026-12-04 não foi repetido porque WSL continua indisponível; nenhum DDL ou dado foi alterado.

## Auditoria 770 — validar rastreabilidade após registros da auditoria 01B (2026-12-06)
`npm test -- src/lib/quality/requirements.test.ts` passou 41/41 após as atualizações do checklist, backlog e auditoria documental. Isso valida a consistência documental coberta pelo teste; não reexecuta pgTAP nem homologa a Parte 01.
## Auditoria 771 — proposta de desenho da autenticação 01C em DEV (2026-12-08)
Criada proposta técnica revisável para integração de login, recuperação, sessão e MFA exclusivamente com o Supabase DEV/Preview confirmado pelo solicitante. Separados os itens tecnicamente preparáveis dos gates institucionais D00-04/14/15/16/24. Nenhuma implementação de Auth, conta, alteração remota ou deployment foi executada; produção permanece intocada. `git diff --check` passou nos três arquivos alterados.

## Auditoria 772 — corrigir estado atual do runtime local (2026-12-08)
Rechecagem `wsl --list --verbose` confirmou `kali-linux` como `Stopped`. Corrigida no checklist a afirmação obsoleta de que a stack local era alcançável sob demanda; smoke Auth/REST e contagem vazia de usuários de 2026-11-27 foram explicitamente marcados como históricos. Nenhum serviço foi iniciado, nenhum banco remoto foi acessado e nenhum usuário foi criado.

## Auditoria 773 — reforçar rastreabilidade e limites de segurança 01C (2026-12-08)
Revisão estática da tela de login, Proxy e factories confirmou que ainda não há login Auth nem refresh de sessão; a factory SSR permanece sem callsites. Proposta 01C ganhou baseline factual, mapeamento TC047/048/472/474, validação de identidade no servidor e fronteira explícita para credenciais administrativas. Documentação oficial Supabase foi conferida; nenhum código, teste, conta ou ambiente remoto foi alterado.

## Auditoria 774 — revalidar o Preview Vercel e Supabase DEV (2026-12-08)
Supabase `ephujmowttoqckmlizpm` reportou `ACTIVE_HEALTHY`. O deployment Vercel mais recente `dpl_7CXo6XjuEGBBTcR7C9pKxeADcxni` segue READY com `target=null`; `/`, `/api/health` e `/api/ready` responderam 200, Auth alcançável. O Preview segue login visual, sem autenticação. A resposta pública `/` veio do cache (idade ~48,8h); duas respostas tinham nonces diferentes e consistentes entre HTML/CSP, sem dado autenticado. Production continua com único deployment CANCELED. Consulta do domínio pelo conector não mapeou um deployment e não foi tratada como teste HTTP. Nenhuma configuração ou dado remoto foi alterado.
## Auditoria 775 — diagnosticar falha atual de execução do WSL (2026-12-08)
Tentativa não destrutiva iniciou Kali de `Stopped` para `Running`, mas execução no ambiente falhou: `docker ps` retornou `Wsl/Service/ERROR_NETNAME_DELETED` e `supabase --version` retornou `Wsl/Service/E_UNEXPECTED`. `WslService`, `vmcompute` e HNS estão `Running`, enquanto `LxssManager` está `Stopped`. Consulta de estado de recursos opcionais do Windows exigiu elevação; não foi feita. O runtime do banco permanece indisponível para pgTAP. Nenhum serviço foi reiniciado ou alterado, nenhum dado remoto consultado e nenhuma configuração Windows modificada.

## Auditoria 776 — aprovação DEV da proposta e plano 01C (2026-12-08)
O solicitante aprovou a implementação técnica 01C em DEV/Preview com contas sintéticas, mantendo Production intocada. A proposta foi atualizada para refletir essa autorização limitada, e o plano detalhado foi criado em `docs/superpowers/plans/2026-12-08-sigs-auth-01c-dev.md`. Os gates D00-04/14/15/16/24 continuam bloqueando usuários reais, bootstrap operacional, permissões e MFA institucional. O plano aguarda revisão; nenhum código, conta, Auth config, migration, deployment ou Production foi alterado.

## Auditoria 777 — reconciliar resumos com estado WSL e Preview de 2026-12-08
Encontrados resumos ainda descrevendo Kali como `Stopped` e mantendo 2026-12-06 como última consulta, apesar da rechecagem mais recente registrada em 2026-12-08. O checklist agora reflete que Kali aparece `Running`, mas Docker e Supabase CLI falham; resultados pgTAP de 04/12 permanecem históricos. Estado do Supabase DEV/Preview e smoke HTTP 200 também ficaram datados de 08/12. `git diff --check` passou; nenhuma execução de teste, operação remota ou alteração de código foi feita.

## Auditoria 778 — atualizar estado WSL após nova consulta read-only (2026-12-08)
Após a reconciliação, uma nova leitura de `wsl --status`, `wsl --version`, `wsl --list --verbose`, serviços e logs mostrou que Kali voltou a `Stopped`; o cliente WSL e a versão 2 continuam disponíveis. Os logs consultáveis não mostram evento de erro WSL identificado. Atualizados README, checklist, Etapa 00 e Parte 01 para refletir a consulta mais recente, preservando como histórica a tentativa anterior que iniciou e falhou ao acessar Docker/CLI. Nenhum serviço foi iniciado, reiniciado ou alterado.

## Auditoria 779 — fechar lacunas técnicas do plano 01C (2026-12-08)
Revisão do plano encontrou três pontos sem critério explícito: sessão revogada ainda válida no JWT, escopo de logout e abuso/429 na recuperação. Plano e proposta agora exigem verificação `getUser()` em página protegida, logout `scope: local`, igualdade da resposta inclusive em throttling, limites DEV da Supabase e controle durável antes de Production. Registrada também a premissa server-only para cookies `HttpOnly`; um client Auth no navegador exige rever essa decisão. Fontes oficiais atuais da Supabase foram consultadas. Nenhum código, Auth, conta, configuração ou deployment foi alterado; o plano revisado aguarda aprovação do usuário.

## Auditoria 780 — proteger callback PKCE contra exposição em logs Vercel (2026-12-08)
Revisão da documentação oficial Vercel encontrou Search Params nos detalhes de Runtime Logs, podendo tornar visível o código PKCE do callback a leitores de logs. Plano/proposta agora exigem troca server-side, redirect 303 imediato a URL limpa, resposta `private, no-store`, `Referrer-Policy: no-referrer`, nenhum HTML/log de URL, e validação de acesso/retenção dos logs antes de Production. O código continua vinculado ao verifier PKCE, mas será tratado como sensível. Nenhum código ou serviço remoto alterado; revisão do plano atualizada.

## Auditoria 781 — impedir emails de recuperação não autorizados em DEV
O plano inicial deixava ambíguo se a verificação remota chamaria recuperação para uma conta sintética sem caixa de teste aprovada. Agora nenhuma chamada remota com potencial de envio ocorre até haver caixa controlada, destinatário aprovado e SMTP confirmado; não enumeração e throttling são verificados por Auth mocks até lá. Registro atualizado em checklist e proposta. Nenhum email, conta ou serviço remoto alterado.

## Auditoria 782 — revisão estática da superfície web existente
Revistos `src/proxy.ts`, `src/lib/security/csp.ts`, `src/app/api/ready/route.ts` e `next.config.ts`. Não foi encontrado defeito concreto nesse recorte: alvo não classificado fecha a origem Supabase na CSP; readiness usa chave publicável, timeout, bloqueio de redirect e respostas genéricas; não há autenticação conectada. Escopo parcial, sem testes e não equivale a auditoria global; login ainda é visual. Nenhum arquivo de aplicação ou serviço remoto foi alterado.

## Auditoria 783 — revalidar Vercel Preview e Production (2026-12-08)
Vercel confirmou projeto `amigosolidariosofc` `live=false`; deployment mais recente `dpl_7CXo6XjuEGBBTcR7C9pKxeADcxni` segue READY (`target=null`). Fetch autenticado do Preview `/api/ready` retornou 200, configuração Supabase válida e Auth DEV alcançável; não comprova login ou Postgres. O único deployment `target=production` é `dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x`, CANCELED. GET direto a `amigosolidariosofc.vercel.app` retornou 404. Nenhuma configuração ou deployment alterado.

## Auditoria 784 — reconciliar autorização sintética e gate formal D00-24
A revisão das decisões confirmou que D00-24 ainda descrevia integração Auth/Preview como bloqueada antes de qualquer implementação, apesar da autorização explícita do solicitante em 2026-12-08 para Auth técnico DEV/Preview com conta sintética sem privilégios. Corrigidos o registro e a Etapa 00: esse escopo limitado pode seguir após a revisão do plano; homologação de usuários reais, dados de negócio, operações institucionais e Production continua pendente. Nenhuma configuração remota foi alterada.

## Auditoria 785 — confirmar estado atual do GitHub/CI
Consulta read-only ao repositório `dinheirodegraca013-spec/AMIGOSOLIDARIOS` retornou `size=0`, `default_branch=main` e busca de branches vazia. CI remoto ainda não pode executar por falta de refs/workflow publicado. Nenhuma branch, arquivo ou commit foi criado; atualização registrada no checklist.

## Auditoria 786 — conferir hierarquia RBAC registrada contra as decisões do solicitante
Revisão estática de `ESCOPO_BASELINE.md`, `MATRIZ_RBAC.md`, `MAPA_RBAC_RECURSOS_ACOES.md` e D00-15/16 confirmou `DIRECTOR` e `COUNCIL_MEMBER` como papéis distintos no mesmo nível; vereador não herda permissões da Direção. Hierarquia não concede herança automática; gerência e perfis clínicos recebem somente ações explícitas, e medicina/enfermagem têm registros separados por profissão/vínculo. A matriz segue proposta, sem homologação ou autorização ativa em runtime. Nenhum código, grant ou migration foi alterado.

## Auditoria 787 — revalidar advisories de dependências
`npm audit --audit-level=low` consultou o manifesto/lockfile atual e retornou 0 vulnerabilidades conhecidas pelo registry. Nenhum pacote foi atualizado. A verificação não cobre segurança de runtime, configuração/Auth nem advisories não publicados.

## Auditoria 788 — separar falha do serviço WSL da falha específica do Kali
O comando `wsl --system --exec /bin/true` teve exit code 0; a inicialização mínima do Kali mantém `Wsl/Service/E_UNEXPECTED` e o debug shell retorna `Wsl/DebugShell/ERROR_FILE_NOT_FOUND`. A chave de registro confirma WSL2 e VHDX presente (23.234.347.008 bytes), mas não comprova integridade. Diagnóstico aponta falha específica à distro/caminho de inicialização, ainda sem causa conclusiva. Nenhum mount, reparo ou alteração de Windows foi realizado; pgTAP segue sem revalidação.

## Auditoria 789 — excluir overrides locais óbvios do WSL
Consulta redigida confirmou que `%USERPROFILE%\.wslconfig` não existe; não há overrides personalizados de kernel, kernel modules ou system distro por esse caminho. Isso elimina apenas essa hipótese específica e não comprova a integridade do Kali. Nenhuma configuração foi criada/alterada; diagnóstico avançado continua pendente.

## Auditoria 790 — confirmar ausência de runtime local alternativo
Consulta read-only não encontrou Docker Desktop nos caminhos/entradas padrão, nem comandos/serviços Docker, Podman, nerdctl, containerd, PostgreSQL ou pgTAP no Windows. Nenhum software foi instalado. A validação de banco exige recuperar o Kali ou disponibilizar um runtime/container engine local aprovado; o Supabase DEV remoto permanece intocado.

## Auditoria 791 — fechar base SSR Auth da 01C (Task 1)
Implementadas a renovação SSR por requisição, a gravação response-aware para Route Handlers e a política de cookies HttpOnly/host-only/SameSite=Lax. 20/20 testes focados e Biome passaram; revisão independente aprovou após correção da exceção de getClaims(). Sem teste de sessão real no Preview nesta etapa; tarefas 2–5 e validação remota ainda pendentes. Nenhuma conta, variável ou configuração remota foi alterada.

## Auditoria 792 — fechar login/logout e workspace sem papel (01C Task 2)
Fluxo same-origin de login/logout, respostas genéricas sem tokens, sessão SSR e workspace protegido com getUser() implementados. 67/67 testes iniciais; após correções da revisão, 38/38 focados, typecheck e Biome passaram; build completo sob limite temporário de workers lista /workspace. Revisão independente aprovou 3 achados Critical/Important corrigidos. Auth real e cache/Host da Vercel Preview ainda não verificados; Tasks 3–5 pendentes. Sem alteração remota ou Production.

## Auditoria 793 — implementar e revisar recuperação de senha (01C Task 3)
Os endpoints de solicitação, callback PKCE e atualização de senha foram implementados com resposta genérica, cookie HttpOnly de recuperação e consumo atômico `active → claimed`. A migration cria schema/tabela privados, RLS por usuário/sessão e RPCs `SECURITY INVOKER`; um helper sem retorno de dados apaga apenas grants vencidos. Revisão independente não encontrou falha crítica. 39/39 testes de aplicação focados, typecheck e Biome passaram; a suíte pgTAP tem 27 verificações, mas ainda não foi executada porque não há stack Supabase local nem Docker. A migration não foi aplicada ao projeto DEV; email e Production permanecem intocados. Próximo passo: executar teste SQL rollback-only num runtime disponível, corrigir qualquer falha, re-revisar e só então considerar aplicar a migration DEV. Até lá Task 3 segue aberta e Task 4 não inicia.

## Auditoria 794 — validar e aplicar recovery grants em DEV (01C Task 3)
Corrigido o teste de reabertura após o executor SQL apontar uma expressão CTE inválida; a tentativa agora roda como `authenticated` e o proprietário confirma o estado `claimed`. `finish(true)` garante exceção se qualquer asserção pgTAP falhar. A transação rollback-only passou (28/28, sem erro); o projeto `ephujmowttoqckmlizpm` permaneceu sem tabelas/migrations novas após rollback. Revisão independente final aprovou. A migration `sigs_recovery_grants` foi então aplicada ao Supabase DEV: tabela privada RLS-enabled, 0 linhas; 3 RPCs públicos invoker e 1 helper privado definer, com EXECUTE somente para authenticated; Advisor de segurança retornou `lints: []`. Sem email, dados sintéticos ou Production. Task 3 concluída; próximo passo sequencial é Task 4 TOTP.

## Auditoria 795 — implementar e revisar TOTP local (01C Task 4)
Falhas pós-verificação com refresh/AAL incertos agora encaminham a novo login e nunca enviam cookies não confirmados; UI limpa o material TOTP e oferece login. Limites retornam 429 e indisponibilidade 503 com mensagem genérica. RED 15 esperadas; 64/64 testes focados, suíte 272/272, typecheck e Biome passaram. Revisão independente confirmou ambos os achados corrigidos e não encontrou regressão. O smoke em Preview/DEV, incluindo leitura da notificação de segurança antes de qualquer enrollment real, permanece pendente. Production e contas reais intocadas.

## Auditoria 796 — validar config redirect e estado Vercel (01C Task 5)
Os testes existentes de redirect cobrem local, host Preview canônico, desvios e Production fail-closed. O Preview READY atual passa `/api/ready` (200, `no-store`, Auth alcançável, CSP), porém a raiz ainda é a prévia visual antiga e `/mfa`/enrollment retornam 404. A sessão de navegador não abriu o painel Auth DEV; notificação `mfa_factor_enrolled` não verificada. Não há branch remota codex/sigs-foundation-preview e a pasta local não está linkada ao Vercel CLI; pelo escopo vigente sem commit/push/branch change, não é possível publicar este worktree via Git. O único deployment Production listado está CANCELED. Nenhuma mudança remota. Task 5 segue bloqueada na atualização do Preview e na leitura do ajuste Auth; nenhum teste real de Auth/TOTP foi feito.

## Auditoria 797 — restringir Auth à conta sintética aprovada (01C Task 5, passo 2a)
Criado `SIGS_DEV_AUTH_TEST_USER_ID` server-only, validado como UUID e fail-closed se ausente/malformado. Login só entrega cookies ao UUID configurado; workspace e enrollment/challenge TOTP conferem o mesmo usuário. Revisão independente encontrou cookies staged repassados após erro/exception Auth; testes RED reproduziram os dois casos e o handler passou a descartar cookies não confirmados. Verificação final: sign-in 20/20, suíte 294/294, typecheck, Biome focado e `git diff --check` passaram. Sem conta criada, email, alteração remota ou Production. Restam provisionamento sintético suportado, publicação autorizada no Preview, leitura do setting MFA antes de TOTP real e smoke DEV/Preview.

## Auditoria 797 — hardening de recovery grants (01C Task 6)
Migration aditiva aplicada somente ao Supabase DEV após ensaio rollback-only 18/18 e revisão independente. A migration bloqueia writers, elimina expirados antes da deduplicação, preserva o `claimed` válido de maior expiração, impõe UNIQUE(user_id, session_id), limita pruning ao usuário autenticado e torna emissão idempotente sem estender expiração. PgTAP pós-aplicação: limites 14/14, ensaio dedupe 4/4 e regressão anterior 28/28; expectation antiga corrigida para preservar expirados de outros usuários. RLS ativo, 0 grants, RPC issue invoker, cleanup definer restrito e sem EXECUTE para anon; migration registrada. Production intocada.

## Auditoria 798 — configuração de allowlist no Vercel Preview (01C Task 5)
Consulta somente leitura ao projeto `amigosolidariosofc` não encontrou `SIGS_DEV_AUTH_TEST_USER_ID` em nenhum target. Isso é fail-closed e esperado até haver conta sintética provisionada pelo fluxo suportado do Dashboard; depois, configurar Preview apenas. O login do Dashboard abriu OAuth GitHub e aguarda o usuário concluir a autenticação interativa no Edge. Nenhum valor de ambiente, conta, email ou deployment foi alterado; Production intocada.

## Auditoria 799 — impedir acúmulo de fatores TOTP abandonados (01C Task 4)
Revisão local identificou que repetir enrollment após abandonar o QR criava outros fatores `unverified`, sem remover os anteriores; também não havia bloqueio se cleanup falhasse. Testes RED confirmaram os dois casos. Implementado cleanup sequencial apenas de fatores TOTP não verificados do usuário sintético antes de novo enrollment; qualquer erro ou resposta inconsistente aborta. Fatores verificados são preservados (Supabase exige AAL2 para removê-los) e fatores de outros tipos não são tocados. Testes cobrem múltiplos pendentes, ordem e preservação de phone; GREEN: MFA 26/26. Timeout da varredura global subiu de 5s para 15s após uma execução exceder 5s sob 25 workers; a suíte completa passou 297/297, além de typecheck, Biome focado e `git diff --check`. Nenhuma mudança remota/Production.

## Auditoria 800 — exigir AAL2 antes de abrir workspace com MFA ativa
Teste de fluxo revelou que autenticação por senha chegava ao workspace mesmo quando Supabase retornava `currentLevel=aal1` e `nextLevel=aal2`, tornando possível pular o desafio. Workspace agora consulta `getAuthenticatorAssuranceLevel()`, redireciona esse caso para `/mfa` e nega com retorno a login se a consulta falhar ou vier incompleta/desconhecida. Testes também confirmam que contas sem step-up requerido continuam no workspace. GREEN: suíte 301/301, typecheck, `npm run build` (rotas `/mfa` e `/workspace` geradas), Biome focado e `git diff --check`. Supabase define `aal1 → aal2` quando há etapa adicional pendente ([guia MFA](https://supabase.com/docs/guides/auth/auth-mfa)). Sem configuração ou deploy remoto; Production intocada.

## Auditoria 801 — limitar corpos de requisição dos endpoints Auth
Os quatro endpoints (`sign-in`, `recover`, `update-password`, `mfa/challenge`) faziam parse JSON sem teto comum. Adicionado `readAuthJson()` com limite byte a byte de 32 KiB, checagem antecipada de Content-Length, cancelamento do stream em excesso e decodificação UTF-8 fatal; tamanho excedido retorna 413 e conteúdo inválido 400, sem chamar Auth. RED antes da implementação; testes validam streaming/cancelamento e que sign-in excedido não alcança Supabase. GREEN: 53/53 focados, 307/307 suíte, build, Biome e diff check. Nenhuma alteração remota/Production.

## Auditoria 802 — limitar fragmentação vazia do parser Auth
Revisão do novo parser achou que um stream podia emitir fragmentos vazios ilimitados: o limite por bytes era insuficiente e uma lista de chunks poderia crescer sem carregar dados. Antes da correção, teste RED confirmou que todos os fragmentos eram consumidos sem cancelamento. O parser passou a gravar em buffer byte fixo e rejeitar/cancelar após 32 fragmentos vazios consecutivos; streams alternados continuam limitados pelo teto de bytes. GREEN: parser 6/6, suite completa 308/308, build, typecheck, Biome focado e `git diff --check`. Nenhuma operação remota ou Production.

## Auditoria 803 — lint global e higiene de mudanças staged
Após as correções, `npm run lint` examinou 64 arquivos e retornou exit 0; 14 mensagens foram apenas sugestões informativas de estilo. `git diff --cached --check` também passou. O worktree já continha mudanças staged/unstaged de tarefas anteriores e foi preservado; nenhuma alteração foi commitada/publicada.

## Auditoria 804 — concluir logout local diante de falha de revogação
Auth-js remove a sessão deste dispositivo antes de solicitar a revogação do refresh token; se a chamada de revogação falha, o endpoint devolvia 503 embora também removesse o cookie local. A UI tratava todo 503 como logout falho e deixava a pessoa no workspace. Agora o endpoint informa `localSignedOut` apenas quando detecta o cookie de sessão Supabase expirado; a UI volta ao login com mensagem genérica de revogação não confirmada. Sem cookie removido, permanece no workspace com erro. Testes RED/GREEN da rota, botão e aviso do login. Suíte 312/312, build, lint (65 arquivos; 14 infos, 0 erros), typecheck e staged/unstaged diff checks passaram. Nenhuma mudança remota.

## Auditoria 805 — limpar sessão OTP nos resultados terminais de recuperação
O fluxo de recuperação limpava seu próprio marker, mas em falha/uncertainty após claim deixava a sessão Auth gerada pelo link. Isso podia manter o navegador autenticado mesmo exigindo outro link para repetir a troca. Agora, depois de confirmar que usuário e `session_id` correspondem ao marker, claim consumido/erro e atualização de senha rejeitada/incerta disparam `signOut({scope:"local"})`; o caminho de sucesso usa o mesmo helper. Sessões divergentes não são encerradas. Teste RED/GREEN, incluindo cookie local removido mesmo quando a revogação remota falha. Verificação: focused 9/9, full suite 313/313, build, typecheck, lint (14 infos, 0 erros), diff checks. Sem mudanças Supabase remotas ou Production.

### Fix round 1 — correções após revisão independente
Atualizados os testes com expiry deliberadamente distinto do default de `now()` e fixture de rehearsal contendo claim vencido, claim válido de expiração curta, claim válido de expiração longa e active duplicado. Migration agora adquire `SHARE ROW EXCLUSIVE` antes do cleanup/dedupe e mantém o lock até criar o índice unique; apaga expirados antes de ranquear, prefere claimed válido e o claimed de maior expiração. RED/GREEN pgTAP segue pendente por indisponibilidade local; nenhuma operação remota ou aplicação de migration foi feita. `git diff --check` refeito após mudanças.

## Auditoria 807 — Preview ainda não executa a autenticação local
Rechecagem read-only do deployment READY confirma `/api/ready` 200 (Supabase configurado/Auth alcançável) e página de login 200, mas GET em `/api/auth/sign-in`, `/api/auth/recover`, `/api/auth/mfa/enroll` e `/api/auth/update-password` retorna 404. Portanto as rotas Auth implementadas no worktree ainda não estão no Preview; readiness do provedor não equivale a login funcional. Nenhuma credencial foi enviada ou alteração remota feita. Publicação do Preview segue pendente de sincronizar a branch/repositório e configurar a conta sintética/allowlist; Production permanece fora do escopo.

## Auditoria 808 — alinhar as migrations Auth ao histórico DEV
O histórico do Supabase DEV registra as versões `20261209002056_sigs_recovery_grants` e `20261209071345_sigs_auth_recovery_grant_limits`, mas os dois arquivos locais tinham timestamps divergentes. Leitura do catálogo confirmou o estado esperado: tabela privada com RLS, índice UNIQUE, zero registros e funções issue/claim/consume invoker com cleanup definer limitado a `auth.uid()`; advisor de segurança retornou zero lints. Arquivos renomeados para coincidir com as versões aplicadas; plano 01C atualizado. Não reapliquei SQL. A sincronização completa de migrations ainda exige `supabase migration list` local/remote quando a stack WSL estiver disponível. Teste documental 41/41 e diff checks passaram.

## Auditoria 809 — corrigir instalação Linux e publicar Auth no target staging
O primeiro deploy direto de Preview falhou em `npm ci` por omissão de `@emnapi/runtime@1.11.3` no lockfile (dependência opcional exigida pelo fallback WASM). O lockfile/package manifest foram ajustados e a validação Linux dry-run passou. Vercel deployment `dpl_6BvWSG7aRt6222TWhPADrT67d9cH` está READY em `staging`; build remoto instalou 108 pacotes, reportou 0 vulnerabilidades e compilou o Next.js. Fetch autenticado confirmou login em `/` e readiness `/api/ready` 200, com Supabase/Auth alcançável; GET nas rotas POST-only retornou 405 esperado e confirmou os paths `/api/auth/sign-in` e `/api/auth/recover` ativos. Testes locais: 313/313, lint 0 erros (14 sugestões), typecheck, audit 0 vulnerabilidades e build passaram. Ainda sem login end-to-end: conta sintética e allowlist ausentes até autenticação/configuração manual no Supabase Dashboard. Production não foi alterada.

## Auditoria 810 — reconciliar staging, variáveis e gates pendentes
Consulta atual ao projeto Vercel `amigosolidariosofc`: deployment `dpl_6BvWSG7aRt6222TWhPADrT67d9cH` READY com target `staging`; nenhum custom environment configurado; projeto continua `live=false`; a única deployment com target `production` é `dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x`, CANCELED. Lista de variáveis devolvida sem decriptação contém somente URL/host/chave publicável do Supabase DEV para Preview. Ausentes o UUID `SIGS_DEV_AUTH_TEST_USER_ID` e as três variáveis opt-in de recuperação. Fetch autenticado: `/` e `/api/ready` 200; GET para rotas POST-only reconhece os paths e devolve 405, o que não valida POST nem sessão. Mantido Step 5 parcial e Step 6 concluído no plano; nenhum dado/variável/deployment Production alterado.

## Auditoria 811 — conferir domínio principal e origem GitHub
O fetch Vercel autenticado para `https://amigosolidariosofc.vercel.app/` retornou 404 na etapa de lookup do deployment. O projeto lista o hostname específico da deployment `staging`, mantém `live=false` e não tem Production READY; não associei domínio nem promovi deployment. GitHub API confirma `dinheirodegraca013-spec/AMIGOSOLIDARIOS` público e vazio (`size=0`); `git ls-remote --heads origin` não encontrou refs. Os arquivos e commits atuais permanecem somente no worktree; não publiquei código nesse repositório público.

## Auditoria 812 — impedir cache de páginas privadas Auth sem sessão
Revisão do Preview observou que respostas sem sessão das páginas `/workspace`, `/mfa` e `/update-password` não recebiam `Cache-Control` explícito. O teste primeiro falhou nas três rotas; o Proxy agora define `private, no-store` para essas páginas mesmo sem sessão. Testes Proxy 15/15 e suíte completa 316/316 passaram. Nenhuma alteração remota; login end-to-end permanece sem conta sintética.

## Auditoria 813 — revalidar guards de sessão e dependências Auth
Páginas e rotas de workspace, MFA e recovery foram revisadas contra o allowlist de usuário sintético, claims/session, AAL2 e recovery grant separado. Nenhuma falha concreta reproduzível neste passe. npm audit --audit-level=low retornou 0 vulnerabilidades; git diff --check e git diff --cached --check passaram. Homologação end-to-end continua pendente de conta sintética no DEV.

## Auditoria 814 — corrigir quatro avisos de performance RLS em Auth DEV
O Advisor Supabase apontou quatro policies RLS da tabela privada de recovery com auth.uid()/auth.jwt() avaliados por linha. Após confirmar expressões e escrever teste de regressão rollback-only, apliquei uma migration no Supabase DEV que envolve as funções em SELECT initPlan e preserva os predicados existentes. O teste novo passou 2/2; os testes existentes de grants 28/28, limites 14/14 e dedupe 4/4 também passaram. A migration local foi renomeada para corresponder à versão remota 20261209084738. Advisor security, performance e health retornou checks completos sem issues. Production intocada.

## Auditoria 815 — validação visual local de login e recuperação
Executado Chromium/Playwright em desktop 1440×900 e mobile 390×844; a página retornou HTTP 200 e os screenshots mostraram o formulário renderizado. Fluxo browser confirmou validação de e-mail inválido sem POST ao Auth e troca para recuperação/retorno ao login sem erros de console. Um aviso de hidratação foi visto na primeira sessão dev, não foi reproduzido em duas execuções seguintes e não tem causa confirmada; manter como observação sem declarar falha. Login real, sessão, MFA e e-mail continuam não exercitados.

## Auditoria 816 — runtime local das rotas privadas sem sessão
Chromium local sem cookies confirmou `/workspace` e `/update-password` redirecionando com 307 para `/`, com Cache-Control no-store; o browser chegou à tela de login. `/mfa` mostrou apenas a tela genérica, também no-store. Dev server sem erro. Isso não substitui testes com sessão Auth nem validação no Preview; nenhum deployment ocorreu.


## Auditoria 817 — implantar a correção de cache Auth somente em staging
O upload direto do worktree ao projeto Vercel `amigosolidariosofc` teve dois erros de empacotamento/caminho antes do deployment READY; o alias antigo continuou disponível nas checagens. A causa foi corrigida enviando os arquivos sob a raiz `.`. Deployment `dpl_E8NieimrcQijdUui6uMQocN9VcQi` está READY, target `staging`; `/` e `/api/ready` respondem 200 e readiness confirmou Supabase/Auth acessível. Seis endpoints Auth POST-only retornam 405 no GET com rotas mapeadas. As rotas privadas retornam `private, no-store`; sem sessão, workspace/update-password têm digest de redirect 307 para `/` e MFA mostra tela genérica. GET smoke não valida POST, login ou MFA. Vercel `live=false`, SSO ativo; Production e GitHub intocados.

## Auditoria 818 — atualizar o estado corrente da Parte 01
Checklist, plano 01C, backlog e Parte 01 reconciliados com o deployment `dpl_E8NieimrcQijdUui6uMQocN9VcQi` em `staging` e o Supabase DEV ativo. Registros históricos anteriores permanecem datados; Task 5 continua parcial sem conta sintética/allowlist. Nenhuma alteração funcional ou remota nesta reconciliação.

## Auditoria 819 — revisão estática dos handlers Auth e configuração remota
Handlers de sign-in/recovery/callback/MFA/logout, cookies e checagem same-origin foram lidos após a publicação em staging. Não encontrei defeito concreto reproduzível no recorte; não alterei código e não executei teste E2E. Supabase DEV está ACTIVE_HEALTHY e os três advisors atuais retornaram zero lints. Vercel Preview contém só variáveis públicas do Supabase DEV; falta a conta sintética, o UUID de allowlist e o opt-in de recuperação. A próxima verificação Auth exige conta criada pelo fluxo suportado do Dashboard; o usuário informou que não abrirá o Dashboard agora, então mantive essa dependência sem criar usuário, credencial ou segredo. Production/GitHub intocados.

## Auditoria 820 — defaults de privilégios no Supabase DEV fora da baseline local
Consulta read-only a `pg_default_acl` encontrou privilégios padrão de acesso de `anon`, `authenticated` e `service_role` para tabelas, funções e sequências criadas por `postgres` no schema `public`. Também há entradas de defaults para `supabase_admin`; não alterei papel gerenciado. A consulta de tabelas/views públicas de aplicação retornou zero linhas, portanto não há exposição atual comprovada. As migrations locais `20261126092644_secure_public_function_default_privileges` e `20261126103753_secure_public_table_sequence_default_privileges` não estão no histórico remoto. Os advisors sem lints não substituem inspeção do catálogo. O adendo aprovado da 01C permite apenas as migrations privadas de recovery, então não apliquei hardening fora do escopo; próxima decisão técnica é aprovar/ampliar o escopo DEV para revisar e, se apropriado, aplicar as duas migrations locais de defaults do role `postgres`, mantendo `supabase_admin` e Production intactos.

## Auditoria 821 — integridade da matriz depois da atualização de status
O teste `npm test -- src/lib/quality/requirements.test.ts` passou 41/41 após atualizar checklist, plano e estado da Parte 01; `git diff --check` passou nos documentos. Nenhum código/serviço foi alterado por esta validação.

## Auditoria 822 — corrigir resumo SSR/Auth supersedido
`PARTE_01_M01.md` dizia que o Proxy aplicava apenas CSP e que `createSupabaseServerComponentClient` não tinha callsite real, apesar da implementação 01C. O resumo agora descreve refresh pelo Proxy, cookies/headers propagados e callsite limitado a workspace; `PLANO_DE_TESTES.md` esclarece que TC472 ainda aguarda homologação E2E de sessão real nos contextos RSC/Action/Handler. Rastreabilidade 41/41 e `git diff --check` passaram. Sem código, schema ou serviço alterados.

## Auditoria 823 — corrigir resumos de estado supersedidos
README, arquitetura e backlog mestre agora apontam para a deployment staging `dpl_E8NieimrcQijdUui6uMQocN9VcQi`, distinguem o código 01C implementado da homologação E2E ainda pendente, registram 01B local e o achado read-only de default ACL no Supabase DEV. Rastreabilidade 41/41 e diff-check passaram. Nenhum código, serviço ou Production foi alterado.

## Auditoria 824 — conferir grants efetivos do recovery store
O catálogo do Supabase DEV confirma `private` sem USAGE para `anon`/`service_role`, RLS ativa, policies apenas para `authenticated`, grants limitados de tabela/coluna e ACL dos RPCs com EXECUTE para `authenticated`/owner, sem `anon`, `PUBLIC` ou `service_role`. Há zero recovery grants. Uma consulta de metadados falhou com SQLSTATE 42703 ao buscar `column_name` na view de grants de tabela; a query foi corrigida usando `role_column_grants`, sem mutação. A configuração foi preservada; sem Production.

## Auditoria 825 — regressões Auth e advisories de dependências
A suíte local focada em `src/lib/auth`, handlers Auth, MFA, workspace, update-password e callback passou 158/158 em 16 arquivos. `npm audit --audit-level=low` encontrou zero vulnerabilidades. Nenhuma dependência/runtime foi alterado; os testes não cobrem sessão/Auth real no staging.

## Auditoria 826 — cobertura atual dos checks Supabase
`get_issues` no projeto DEV retornou checks completos de security/performance/health, sem issues. A inspeção direta anterior de `pg_default_acl` continua sendo um achado separado que o Advisor não reportou; nenhum schema/configuração foi alterado.

## Auditoria 827 — ACL das funções públicas atuais
Inventário read-only de `pg_proc`/ACL no DEV encontrou somente `sigs_recovery_issue`, `sigs_recovery_claim` e `sigs_recovery_consume`; todas são `SECURITY INVOKER` e somente `authenticated` possui EXECUTE. Não há função pública atual disponível a `anon`, `service_role` ou `PUBLIC`. O achado 820 permanece sobre concessões padrão futuras. Nenhuma alteração remota.

## Auditoria 828 — serviços DEV/staging
Rechecagem read-only: Supabase DEV `ephujmowttoqckmlizpm` está `ACTIVE_HEALTHY`; Vercel `amigosolidariosofc` mantém deployment `dpl_E8NieimrcQijdUui6uMQocN9VcQi` READY em `staging`, projeto `live=false` e SSO ativo. Nenhum deployment Production READY. Nenhuma alteração remota.

## Auditoria 829 — handlers de autenticação
Revisão estática de login, recuperação, callback, enrollment/desafio TOTP e logout. Neste recorte, não foi reproduzido defeito concreto: as rotas exigem identidade sintética permitida quando aplicável, respostas são genéricas e o fluxo de recovery vincula usuário, sessão e grant. A revisão não valida sessão real, rotação de cookies do provedor ou MFA no Preview; conta sintética/allowlist ainda faltam. Nenhuma alteração de código ou serviço.

## Auditoria 830 — erros do runtime em Auth
O agregador Vercel não encontrou runtime errors nas rotas Auth no período de 24 h solicitado. A leitura de logs detalhados falhou para 24 h porque o plano Hobby retém janela menor; a repetição em 30 min aceitou a consulta e não encontrou eventos `error`/`fatal`. Não tratar ausência de registros como prova de sucesso funcional. Sem alteração de deployment/serviço.

## Auditoria 831 — estado e autorização da baseline
`ESCOPO_BASELINE.md` ainda dizia que nenhuma implementação estava autorizada, embora o solicitante tenha aprovado a implementação técnica 01C somente em Supabase DEV/Vercel Preview com conta sintética. Também apontava o deployment de 06/12 como atual. Corrigido para separar esse escopo limitado da homologação institucional, uso de dados reais e Produção, e para registrar o staging atual. Sem mudança de runtime/serviço.

## Auditoria 832 — pgTAP local 01B/ACL
Após a distribuição Kali WSL iniciar, a stack local voltou saudável. `supabase test db` em `01b_organization_units.test.sql` e `database/public_default_privileges.test.sql` passou 74/74 sem resetar dados. Consulta read-only confirmou 1 organização e zero unidades, vínculos e usuários Auth; migration list mostra seis migrations aplicadas e as três migrations de recovery 01C ainda pendentes localmente. Nenhuma escrita no Supabase remoto.

## Auditoria 833 — transaction boundary e grants intencionais de recovery
`supabase migration up` local revelou que a migration `20261209071345` usa `LOCK TABLE` sem transação explícita; a execução parava no primeiro comando. Adicionados `BEGIN/COMMIT` ao arquivo dessa migration para manter o lock ativo durante cleanup e criação do índice. Com isso, as três migrations locais restantes foram aplicadas (9/9). A suíte completa expôs que `public_default_privileges.test.sql` proibia também as três RPCs recovery autorizadas a `authenticated`; a asserção agora isenta somente essas três assinaturas exatas, cujos grants continuam verificados em teste separado. Resultado final: focal 21/21 e seis suites pgTAP 122/122; dados/grants continuam vazios e nenhum banco remoto foi acessado.

## Auditoria 834 — vulnerabilidades de dependências
`npm audit --audit-level=low` terminou com zero vulnerabilidades no lockfile atual. Nenhum pacote foi alterado.

## Auditoria 835 — conferência remota de DEV e staging
Em 2026-12-09, a API da Vercel confirmou `amigosolidariosofc` com deployment staging `dpl_E8NieimrcQijdUui6uMQocN9VcQi` em READY; o deployment marcado como Production (`dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x`) está CANCELED. Supabase `ephujmowttoqckmlizpm` está `ACTIVE_HEALTHY`; os checks de segurança, desempenho e saúde foram concluídos sem issues listadas. Essa leitura não comprova login real, nem publica/ativa Production. Nenhum serviço foi alterado.

## Auditoria 836 — causa do bloqueio de login no Preview
Vercel confirmou apenas três variáveis no ambiente Preview: URL/chave publishable do DEV e allowlist do host. Não existe autorização da conta sintética nem configuração de recuperação. Consulta read-only ao Supabase DEV encontrou `ACTIVE_HEALTHY`, zero usuários em `auth.users` e nenhum issue nos checks do Advisor. A CLI local não reconhece `supabase auth`; nenhuma ferramenta Supabase conectada permite provisionar usuários Auth. Não criar linha diretamente em `auth.users`; o teste real permanece bloqueado até provisionamento por fluxo administrativo suportado. Nenhuma escrita remota.

## Auditoria 837 — smoke HTTP atual do Preview
No deployment staging `dpl_E8NieimrcQijdUui6uMQocN9VcQi`, GET `/` respondeu 200 e serviu a tela de login; GET `/api/ready` respondeu 200 com configuração Supabase válida e Auth alcançável. Isso confirma disponibilidade da página e conectividade de Auth, não autenticação, recuperação ou MFA de uma conta. Respostas incluem `no-store` na prontidão e headers de segurança. Nenhum formulário foi enviado e nenhum serviço foi alterado.

## Auditoria 838 — permissões padrão ainda abertas no Supabase DEV
Consulta read-only encontrou zero tabelas, views ou sequências de negócio em `public`. Os defaults de `postgres` e `supabase_admin` concedem privilégios a papéis Data API em objetos futuros; esses papéis não podem criar objetos no schema. A documentação oficial do Supabase recomenda restringir os defaults do papel `postgres` em projetos existentes: https://supabase.com/docs/guides/api/securing-your-api. As migrations locais `20261126092644` e `20261126103753` implementam esse hardening para `postgres`, foram cobertas por pgTAP, mas não constam no histórico remoto. Os defaults de `supabase_admin` são gerenciados pela plataforma e não podem ser alterados por migration comum; eles valem apenas para objetos que esse papel cria, normalmente extensões em `public`. As extensões do projeto estão atualmente em `extensions`, `vault` e `pg_catalog`; portanto não há exposição atual comprovada por esse risco. As migrations locais restringem os defaults de objetos criados por `postgres`. D00-24/820 limita a autorização remota atual a Auth/recovery, portanto nada foi alterado. Antes de criar tabelas de negócio, aplicar o hardening de `postgres` após autorização e verificar que migrations rodam com esse papel.

## Auditoria 839 — origem do deployment e publicação GitHub
Consulta read-only confirmou que `dinheirodegraca013-spec/AMIGOSOLIDARIOS` continua público, tamanho 0 e sem branches. O último staging READY da Vercel não tem `branch` nem `commitSha`, então não há evidência de que foi construído a partir do GitHub. A cópia local está na branch `codex/sigs-foundation-preview` com 56 caminhos modificados/staged/unstaged; nada foi commitado ou enviado nesta auditoria para não publicar alterações misturadas nem acionar CI/Deploy sem revisão. Próximo gate: revisar o conjunto e autorizar a publicação controlada numa branch de desenvolvimento.

## Auditoria 840 — revisão estática da pipeline local
Revisão de `.github/workflows/ci.yml` e dos scripts de segurança: permissões explícitas `contents: read`, actions fixadas por SHA, checkout sem credenciais persistentes, Gitleaks com imagem fixada, rede desabilitada e workspace read-only, e Supabase iniciado em stack local isolada. Os jobs de build não publicam deployment. Nenhum defeito reproduzível nesta leitura; o workflow não foi executado no GitHub, pois o repositório remoto continua sem branches. Nenhuma alteração na pipeline nesta revisão.

## Auditoria 841 — validação local do aplicativo após revisão
No worktree atual: `npm test` passou 316/316 em 27 arquivos; `npm run lint` saiu 0 com 14 diagnósticos `info` de estilo; `npm run typecheck` e `npm run build` passaram. Nenhum arquivo de código mudou nesta verificação. Isso não valida autenticação real, runtime no Preview ou Production.

## Auditoria 842 — revisão da autenticação 01C e cadastro no Supabase DEV
Revisão estática direcionada de login, proxy SSR, callback, recuperação, MFA, logout e entrada não encontrou defeito concreto neste recorte. O Supabase DEV permite iniciar cadastro por e-mail, embora o app e a configuração local não ofereçam cadastro público; ainda não há usuário Auth. A alteração hospedada exige acesso administrativo Auth que não está conectado nesta sessão. Nenhum teste ou serviço remoto foi alterado; Production permanece intacta.

## Auditoria 843 — revisar as tentativas recentes de build no staging Vercel
Os dois deployments `dpl_92R7dVgoeN9J2BHCLqMfXifyTAXQ` e `dpl_EaUSzWYDWEdq28NwZ1VRQJMtP7Wo` falharam durante `npm ci` porque o pacote enviado não incluía `package-lock.json`. O envio seguinte, `dpl_E8NieimrcQijdUui6uMQocN9VcQi`, instalou 109 pacotes, reportou zero vulnerabilidades e concluiu `npm run build` em staging READY. O build remoto não executou a suíte `npm test`; Production não foi publicada.

## Auditoria 844 — impedir prontidão quando cadastro público estiver aberto
O novo teste reproduziu o falso estado “ready” quando Auth permite novos cadastros: RED recebeu 200. `/api/ready` agora consulta `/auth/v1/settings` e exige `disable_signup=true`; quando cadastro está aberto, a configuração é ilegível ou a consulta falha, responde 503 sem expor detalhes remotos. RED→GREEN: rota 8/8; suíte 317/317; lint exit 0 (14 sugestões `info`), typecheck/build passaram e `git diff --check` passou. README, checklist e plano 01C atualizados. A deployment Vercel atual não inclui este código; não houve mudança remota.

## Auditoria 845 — publicar e validar a proteção de prontidão no Preview
Revalidado projeto e ambiente: Vercel `amigosolidariosofc`, `live=false`, sem deployment Production READY. Criei Preview `dpl_GdhDcPn9UfzB6ASb7PE99j76LNMS` com os 42 arquivos de runtime existentes mais a nova rota de prontidão; sem `.env`, segredos ou `node_modules`. Build ficou READY. Busca autenticada no deployment: `/` 200; `/api/ready` 503 com `supabaseAuth=reachable` e `publicSignupPolicy=enabled`, confirmando a configuração real DEV e o fail-closed. Nenhum formulário de login foi enviado; GitHub, Supabase e Production não foram alterados. Checklist, README e plano 01C reconciliados.

## Auditoria 846 — conferir o redirecionamento sem sessão no Preview
Consulta autenticada da Vercel em `/workspace` e `/update-password` retornou HTML de shell técnico com `NEXT_REDIRECT` para `/`; o helper automatizado segue redirecionamentos e não permitiu confirmar a tela final. As páginas usam `connection()` e o build as classifica como dinâmicas. Logs de runtime consultados não apresentaram registros. A navegação visual não foi validada: o navegador do computador não está acessível nesta sessão. Portanto, não classificar como defeito nem como aprovado; manter pendente até smoke test visual com navegador disponível. Nenhuma alteração no código ou nos serviços remotos.

## Auditoria 847 — revisão estática parcial dos endpoints de Auth
Leitura de `sign-in`, `sign-out`, recuperação, atualização de senha, handlers MFA e helpers HTTP/session: os fluxos inspecionados mantêm origem same-origin, limites de corpo JSON, resposta sem tokens, allowlist sintética, verificação de identidade no servidor e recusa por padrão. Não foi confirmado um defeito novo nesta revisão parcial. Isso não prova segurança nem substitui testes dinâmicos: não executei testes, não enviei requests e não validei sessão real/MFA no Preview. Próximo gate segue sendo conta sintética provisionada por meio suportado e smoke test DEV/Preview; Production não foi acessada nem alterada.

## Auditoria 848 — revalidar Preview e Supabase DEV
Leitura autenticada confirmou Supabase `ephujmowttoqckmlizpm` `ACTIVE_HEALTHY`; advisors de segurança/saúde retornaram zero achados (checks `complete`). Vercel Preview `dpl_GdhDcPn9UfzB6ASb7PE99j76LNMS` segue `READY`, projeto `live=false`, SSO habilitado. Fetch autenticado: `/` 200, `/api/health` 200/no-store e `/api/ready` 503/no-store com `supabaseConfiguration=valid`, `supabaseAuth=reachable`, `publicSignupPolicy=enabled`. Isso confirma que a aplicação bloqueia prontidão enquanto signup público está ligado; não alterei Auth/configuração. Checklist atualizado. Nenhum login, recuperação de senha ou MFA real foi tentado; Production não foi acessada nem alterada.

## Auditoria 849 — nonce CSP e comportamento de cache no Preview
Três fetches da home retornaram nonces CSP diferentes, cada um igual ao nonce no HTML. Duas fetches sem sessão de `/workspace` também tiveram nonce correspondente e `Cache-Control: private, no-store`, mas `x-vercel-cache: HIT`. O repo habilita `cacheComponents` e as páginas chamam `connection()` antes de ler sessão; a documentação Next explica que conteúdo após `connection()` é runtime, enquanto a Vercel documenta que `private`/`no-store` impede cache CDN. A resposta automatizada sem cookies não identifica qual camada produziu o `HIT` nem inclui conteúdo autenticado, portanto não prova vazamento nem confirma isolamento. Manter verificação autenticada pendente até smoke test com conta sintética. Referências: [Next.js connection](https://nextjs.org/docs/app/api-reference/functions/connection), [Vercel cache-control](https://vercel.com/docs/caching/cache-control-headers), [Vercel response headers](https://vercel.com/docs/headers/response-headers). Nenhum código ou configuração remota foi alterado.

## Auditoria 850 — logs não esclarecem o cache
Consulta read-only de logs de runtime do deployment atual, filtrada por `/workspace` e `/api/ready` e por requisições recentes, não retornou registros. Isso não prova que a rota não foi executada (a ferramenta não garante logs de cada request), nem permite identificar a camada que declarou `HIT`. O comportamento do cache autenticado continua sem prova; nenhuma alteração feita.

## Auditoria 851 — artefato local aponta para cache do shell parcial
O `prerender-manifest.json` local classifica `/workspace` e `/update-password` como `PARTIALLY_STATIC`, com `response=empty` e `compute=blocking`; os arquivos `.next/server/app/workspace.html` e `update-password.html` têm 0 bytes. **Inferência:** o `x-vercel-cache: HIT` observado pode corresponder ao shell vazio, enquanto a parte que lê a sessão é executada por requisição. O artefato confirma somente o build local, não substitui prova do artefato hospedado nem smoke test com conta sintética. Sem evidência de cache de conteúdo autenticado, sem correção de runtime aplicada. `git diff --check` passou após registro.

## Auditoria 852 — método GET nas rotas Auth do Preview
No deployment `dpl_GdhDcPn9UfzB6ASb7PE99j76LNMS`, chamadas somente GET para os seis endpoints POST de autenticação retornaram 405, corpo vazio, sem `Set-Cookie`, com `x-matched-path` para cada rota. Isso confirma mapeamento e recusa de método, não a segurança/funcionamento dos POSTs. Sem tentativa de login, recuperação ou MFA; nenhuma alteração remota.

## Auditoria 853 — rota visual MFA acessível antes do login
Fetch read-only no Preview `/mfa` retornou 200, `private, no-store`, título e botão “Configurar ou confirmar”, sem emitir cookie. A página cliente só apresenta o aviso para entrar após chamar o endpoint; o teste existente em `src/app/api/auth/mfa/enroll/route.test.ts` cobre 401 e ausência de material de enrollment quando não há sessão. Conclusão: não há bypass de autenticação demonstrado, mas a jornada permite abrir uma tela/ação que falhará para visitante. Registrar como lacuna de UX: exigir sessão antes de mostrar o fluxo MFA. Não alterei código nesta revisão.

## Auditoria 854 — corrigir e publicar a proteção da tela MFA no Preview
`src/app/mfa/page.tsx` agora valida a sessão no servidor; testes locais focados 35/35, suíte 320/320, typecheck, build e lint passaram. A Vercel publicou o código atual no deployment `dpl_75yQbcmHzkQDTrouYYMhy3bWJZHp` (target `staging`, READY; build de produção concluído em 35 s), sem enviar ao GitHub, alterar domínio ou tocar em Production. Fetch anônimo de `/mfa` e `/workspace` não mostra o formulário MFA e inclui sinal Next de redirecionamento para `/`; o fetch automatizado não comprova navegação visual. `/api/ready` segue 503 porque o cadastro público permanece habilitado no Supabase DEV. Conta sintética, login/Auth/MFA real e isolamento de cache autenticado continuam sem validação.

## Auditoria 855 — reconciliar o checklist com o Supabase DEV atual
Leituras MCP confirmaram o projeto DEV `ephujmowttoqckmlizpm` como `ACTIVE_HEALTHY`, sem tabelas no schema `public`; a tabela `private.sigs_auth_recovery_grants` existe com RLS ligada e 0 linhas. O Supabase registra 4 migrations, enquanto o repositório tem 9; a migration `parte_01b_institution_units` não consta no histórico hospedado. O check hospedado `/api/ready` confirma `publicSignupPolicy=enabled`, e o Supabase reporta os checks de segurança, performance e saúde como completos, sem issues listados. Esta sessão não dispõe de ferramenta Supabase Auth-config write, CLI nem token de Management API, e o acesso local ao navegador está indisponível; por isso não alterei configurações nem apliquei migrations. A configuração Auth tem endpoint oficial de atualização que requer escopo `auth:write` (ou permissões finas `auth_config_write` e `project_admin_write`): https://supabase.com/docs/reference/api/v1-update-auth-service-config. Cadastro público, aplicação da migration institucional e conta sintética seguem pendentes; nenhuma configuração de Production foi alterada.

## Auditoria 856 — reauditar vulnerabilidades conhecidas das dependências
`npm audit --json` concluiu com exit 0: 187 dependências no grafo e zero vulnerabilidades reportadas (info, low, moderate, high, critical). Nenhum pacote ou lockfile foi alterado. O resultado cobre vulnerabilidades conhecidas no registro npm consultado; não substitui revisão de código, configuração ou autenticação real.

## Auditoria 857 — confirmar acesso não autenticado ao Preview
`curl` sem sessão para o alias de staging retornou 302 para o SSO da Vercel, sem revelar a aplicação. A ferramenta Vercel autenticada obteve `/` 200 e `/api/ready` 503 (`supabaseAuth=reachable`, `publicSignupPolicy=enabled`). Não foram enviados formulários ou credenciais SIGS; o login continua sem teste. Nenhuma configuração remota foi alterada.

## Auditoria 858 — reexecutar testes locais de Auth
`npm test -- src/lib/auth src/app/api/auth src/app/auth src/app/mfa src/app/workspace src/app/update-password`: 17 arquivos, 167/167 testes passaram. Confirma os casos cobertos no repositório; não valida conta real, e-mail, sessão visual no Preview ou Production. Nenhum código ou serviço remoto foi alterado.

## Auditoria 859 — verificar o ciclo de vida de contas Auth ligadas a unidades
Revisão estática da FK em `20261127020718_parte_01b_institution_units.sql`: `user_unit_assignments.auth_user_id` usa `ON DELETE RESTRICT`, então apagar uma identidade Auth com vínculos existentes é bloqueado até tratar as referências. Isso preserva a referência, mas retenção, anonimização ou desligamento precisa ser decidido em D00-03/D00-15 antes de usar contas reais. Não alterei schema; runtime e exclusão real não foram testados.

## Auditoria 860 — executar a suíte completa após atualização dos documentos
`npm test`: 28 arquivos, 326/326 testes passaram. Inclui verificações automatizadas dos documentos de governança atualizados. Nenhum código ou serviço remoto foi alterado nesta execução.

## Auditoria 861 — não oferecer login indisponível no Preview sem conta sintética
A página server-side agora calcula apenas flags booleanas de configuração: UUID allowlist para login e `readRecoveryConfig()` para recuperação. O `LoginForm` avisa quando a conta de teste não foi configurada, desativa os envios correspondentes e mantém as rotas no servidor como autoridade. RED/GREEN da regressão focal; suíte completa 327/327, teste focal de tela 11/11, Auth 167/167, typecheck/build passaram; lint exit 0 com 15 avisos informativos existentes. Nenhum segredo foi enviado ao cliente e nenhum serviço remoto foi alterado. A alteração local ainda precisa ser publicada no Preview e confirmada visualmente.


## Auditoria 862 — corrigir a origem dos POSTs Auth pelo alias estável
Vercel documenta `VERCEL_URL` como o domínio gerado do deployment ([System environment variables](https://vercel.com/docs/environment-variables/system-environment-variables)); a aplicação também está exposta pelo alias estável `amigosolidariosofc-dinheirodegraca013-specs-projects.vercel.app`. A validação anterior aceitava apenas `VERCEL_URL`, bloqueando POSTs legítimos feitos pelo alias. Teste RED reproduziu o bloqueio; a allowlist agora aceita o domínio gerado e o alias estável exato, e rejeita um host parecido. `npm test`: 28 arquivos, 329/329; `npm run lint`: 0 erros/15 infos; typecheck e build passaram. A deployment `dpl_FKDRf5diFLERmJfno2aouPtKP1NH` está READY em `staging`; ambos os endereços retornaram HTTP 200 com o aviso de conta ausente, e os UIDs dos dois arquivos modificados conferem com SHA1 local. O primeiro retry falhou por não definir a raiz `src`; o segundo compilou com `rootDirectory: src`. Nenhum POST/Auth/email foi enviado, nenhum dado/configuração Supabase foi alterado, e Production/GitHub ficaram intocados. Login real, recuperação, MFA e cache autenticado permanecem pendentes.

## Auditoria 863 — observar cache nas rotas privadas do Preview
**Rechecagem anônima de cache/headers — 2026-12-09:** no deployment `dpl_FKDRf5diFLERmJfno2aouPtKP1NH`, duas requisições a `/` retornaram 200; cada resposta tinha nonce CSP próprio e as 13 ocorrências HTML conferiam com o nonce daquela resposta. GET nas seis rotas de Auth retornou 405, corpo vazio e sem `Set-Cookie`; isso confirma mapeamento e rejeição a GET, não valida POST. `/workspace` e `/mfa` sem sessão retornaram 200, `Cache-Control: private, no-store`, `x-nextjs-prerender: 1`, `x-vercel-cache: HIT` e digest Next de redirect para `/`; nenhum conteúdo de workspace nem formulário MFA apareceu. A documentação local do Next 16 explica que, com Cache Components, o shell vazio pode sair antes da checagem request-time e preservar status 200 ([status codes](https://nextjs.org/docs/app/api-reference/file-conventions/loading#status-codes), [auth com Cache Components](https://nextjs.org/docs/app/guides/authentication-with-cache-components)). **Inferência:** o HIT pode ser do shell estático, sem conteúdo privado. Não comprova isolamento de sessão autenticada; manter verificação E2E aberta até existir conta sintética. Nenhum POST, email, conta ou mudança remota foi criado.

## Auditoria 864 — confirmar shell vazio e fonte do Preview
**Confirmação do shell PPR no artefato local e no Preview — 2026-12-09:** o manifesto do build classifica /workspace e /mfa como PARTIALLY_STATIC, com resposta vazia, computação bloqueante e HTML de 0 bytes. O deployment dpl_FKDRf5diFLERmJfno2aouPtKP1NH tem UIDs SHA1 iguais aos arquivos locais next.config.ts, proxy.ts, workspace/page.tsx e mfa/page.tsx. Isso confirma que o HIT observado corresponde ao shell vazio do Next; a autenticação é verificada na parte bloqueante. Continua pendente testar a parte dinâmica com uma sessão sintética válida.

## Revisão complementar do callback de recuperação — 2026-12-09
**Rechecagem do callback de recuperação — 2026-12-09:** o código atual exige que o usuário retornado seja o UUID sintético aprovado, que o e-mail corresponda ao destinatário configurado e que sub do token corresponda à identidade. O teste específico "different Supabase user even with the approved email" cobre a divergência e confirma que nenhum grant é emitido. npm test -- src/app/auth/callback/route.test.ts: 1 arquivo, 22/22 testes passou. O achado antigo de ausência dessa checagem não se aplica ao código atual; não houve alteração de código nem acesso remoto.

## Auditoria 865 — privilégios padrão do Supabase DEV
Auditoria read-only de pg_default_acl no projeto DEV ephujmowttoqckmlizpm: para objetos futuros de postgres em public, anon/authenticated recebem grants de todas as operações em tabelas, SELECT/UPDATE/USAGE em sequências e EXECUTE em funções. public não contém tabela institucional, então isso não demonstra exposição atual; RLS ainda controla linhas. O risco é de privilégio excessivo caso novas migrations criem objetos sem RLS/policies adequadas. As migrations locais 20261126092644_secure_public_function_default_privileges e 20261126103753_secure_public_table_sequence_default_privileges não aparecem no histórico remoto (quatro migrations DEV, nove arquivos locais). A suíte pgTAP local public_default_privileges.test.sql cobre os objetos futuros; não executei pgTAP nem alterei o DEV neste turno. Manter 01B hospedada bloqueada até aplicar e validar o hardening aprovado.

## Auditoria 866 — limite da validação de interface
A revisão distingue agora teste automatizado de código e jornada em navegador: a suíte Vitest 332/332, build e smoke HTTP passaram, mas não houve validação visual, navegação por teclado, leitor de tela ou sessão real. A ferramenta de navegador local informou indisponibilidade e Playwright não está instalado; falta também conta sintética no Supabase DEV. Nenhuma ação de login, envio de credenciais ou alteração remota ocorreu. Não aprovar TC472 nem homologação da autenticação com base nos testes locais.

## Auditoria 867 — tentativa de revalidar pgTAP local
O Supabase CLI no Windows retornou `LocalDbRunningError`, e `start` não iniciou porque o ambiente Windows não alcança Docker/Podman. Isso não provava que a stack WSL estivesse parada: Docker no Kali responde (`28.5.2+dfsg4`), embora Node.js e Supabase CLI não estivessem instalados ali. Não alterei a stack, as migrations ou o banco remoto. Na Auditoria 868, encontrei a stack ativa no WSL e reexecutei pgTAP com sucesso.

## Auditoria 868 — pgTAP revalidado na stack WSL existente
A etiqueta Docker confirmou a stack `AMIGOSOLIDARIOS` ativa no Kali WSL. Usando contêiner Node temporário com mount do Docker socket e do diretório de estado correto, `npx --yes supabase@3.5.0 migration list --local` confirmou 9/9 migrations aplicadas e `npx --yes supabase@3.5.0 test db` passou seis arquivos/122 testes. Nenhuma instalação permanente, migration ou mudança no Supabase remoto. Esta evidência supersede a conclusão de bloqueio da Auditoria 867.

## Auditoria 869 — advisors locais de segurança e desempenho
`npx --yes supabase@3.5.0 db advisors --type all --level info --fail-on none` no stack local retornou quatro achados INFO, sem WARN/ERROR: RLS sem policies em `organizations`, `units` e `user_unit_assignments`, e índice `user_unit_assignments_unit_id_idx` sem uso estatístico. As tabelas permanecem inacessíveis aos papéis API por desenho fail-closed enquanto RBAC/policies aguardam homologação. O índice foi mantido: o banco ainda não tem workload representativo e o índice também pode apoiar verificações da FK `unit_id`; não remover com base só no contador de uso. Resultado limitado ao banco local; nenhum schema ou serviço remoto alterado. Referências: [RLS enabled, no policy](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy), [unused index](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index).

## Auditoria 870 — lint dos schemas locais
`npx --yes supabase@3.5.0 db lint --schema public,private --level warning --fail-on none` retornou `No schema errors found` para `public` e `private`. Execução somente leitura na stack local; não altera nem homologa o Supabase DEV hospedado.

## Revisão estática complementar das rotas Auth — 2026-12-09
Escopo: handlers de login, recuperação/atualização de senha, callback, MFA e workspace; helpers de parsing HTTP, recuperação e TOTP. Controles observados: login restrito ao UUID sintético aprovado; POSTs Auth limitados a origem/host do próprio aplicativo; leitura streaming de JSON limitada a 32 KiB; respostas sem cache; callback confere usuário/e-mail e sessão; grant de recuperação de uso único; TOTP verifica usuário sintético, sessão e AAL2. Nenhuma falha reproduzível identificada nesta revisão estática; nenhum código ou sistema remoto alterado. Isso não substitui testes reais de sessão/MFA, ainda pendentes por falta da conta sintética no Supabase DEV.

## Melhoria do feedback de autenticação — 2026-12-09
Um HTTP 2xx isolado era tratado pela tela como login bem-sucedido, sem validar `{ ok: true }`. Embora o workspace revalidasse a sessão no servidor, isso podia causar navegação enganosa com resposta malformada ou `{ ok: false }`. Teste regressivo reproduziu; a tela agora exige resultado explícito verdadeiro e falha de forma genérica. Sem mudança no controle de autorização. Suíte 334/334, lint, typecheck, build e diff check passaram. Publicado somente no staging; produção não alterada.

## Classificação de erros do provedor de login — 2026-12-09
Falhas Auth de transporte/status 0 ou 5xx eram apresentadas como 401, confundindo indisponibilidade com credencial. Agora retornam 503 genérico; status 429 continua indistinguível de credenciais inválidas (401) para não revelar limitação por conta. Testes RED/GREEN cobrem status 0, 500, 503, 429 e equivalência entre conta desconhecida e senha incorreta. Sem detalhes do provedor ou cookies na resposta. Rota 25/25, suíte 339/339, lint, typecheck e build passaram. Implantado somente em staging; sem teste de credenciais reais e sem alteração em Production.

## Pesquisa de gestão do cadastro Supabase DEV — 2026-12-09
A checagem do staging continua reportando cadastro público habilitado. A documentação oficial confirma que o campo `disable_signup` pode ser alterado pela Management API Auth Config, exigindo escopo administrativo de escrita. A sessão não tem CLI, token Management API ou ferramenta conectada de escrita; a configuração local não se aplica ao hosted DEV. Não usei `config push`, pois há issue oficial recente sobre alteração colateral do provedor de e-mail. Sem mudança no serviço. Procedimento/aceite: `docs/PESQUISA_SUPABASE_AUTH_CONFIG.md`.

## Bloqueio de geolocalização do dispositivo — 2026-12-09
A revisão de código não encontrou `navigator.geolocation`; a única permissão era `geolocation=(self)`. Alterada para `geolocation=()` por minimização, mantendo câmera e microfone bloqueados. O smoke HTTP foi atualizado e verifica política tanto na página quanto em `/api/ready`; falhou contra o build anterior e passou após a correção. Build, suíte 339/339, lint e typecheck passaram. Deployment staging `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` READY; as duas rotas servem `camera=(), geolocation=(), microphone=()`. Nenhum deployment Production ou uso de localização foi realizado.

## Revalidação read-only das permissões padrão — 2026-12-09
No Supabase DEV, o histórico remoto contém quatro migrations e ainda não inclui as duas migrations locais que restringem defaults de objetos criados por `postgres`. O catálogo confirma zero tabelas de negócio em `public`; a única tabela da aplicação está em `private`. Mesmo assim, `pg_default_acl` mostra grants amplos para os papéis da API em futuras tabelas, sequências e funções públicas criadas por `postgres`, além do default global `EXECUTE` para `PUBLIC` em funções. Os RPCs de recovery atuais foram explicitamente revogados de `PUBLIC`, `anon` e `service_role`; leitura efetiva confirmou execução somente por `authenticated`. Severidade: risco preventivo antes de criar tabelas públicas, sem evidência de exposição atual de tabela institucional. A correção local já está versionada nas migrations `20261126092644` e `20261126103753`; aplicação e verificação no DEV seguem pendentes, sem execução remota nesta revisão. Os defaults de `supabase_admin` são geridos pelo Supabase e só se aplicam a objetos criados por esse papel ([documentação Supabase](https://supabase.com/kb/troubleshooting/cant-change-the-default-privileges-of-supabase_admin-in-the-public-schema)); não tentei alterá-los.

## Revalidação de isolamento do fluxo de recuperação — 2026-12-09
Metadados e privilégios no Supabase DEV confirmam RLS habilitada, tabela de recovery vazia, sem acesso para `anon`/`service_role` e acesso `authenticated` limitado a usuário e `session_id` pelas policies. Os privilégios de escrita são por coluna: inserir só `user_id`/`session_id` e atualizar só `status`. O helper `sigs_recovery_prune_expired()` é SECURITY DEFINER com `search_path=''`, exige usuário autenticado e não é executável por `anon`, `service_role` ou `PUBLIC`; RPCs de negócio/recovery são SECURITY INVOKER e só `authenticated` os executa. Nenhuma linha de usuário foi lida; não rodei testes nem alterei banco remoto.

## Retenção de grants temporários de recuperação — 2026-12-09
Os grants expiram após 10 minutos, mas expiração não apaga a linha. A rotina atual limpa somente grants expirados do próprio usuário quando ele solicita outro grant; não há agendamento global configurado no projeto DEV (`pg_cron`/`pg_net` não instalados e nenhuma rotina de cron no repositório). O identificador de usuário e o ID de sessão podem, portanto, ficar persistidos após a validade quando a recuperação é abandonada. A tabela remota está vazia hoje; nenhuma linha atual foi afetada. D00-03 deixa prazo de retenção e descarte sem decisão institucional. Pendência de minimização para fechar antes da Produção; não bloqueia o teste técnico de login com conta sintética. Não implementei expurgo automático porque isso apagaria registros e o prazo precisa de decisão do controlador. Nenhum teste ou DDL executado.

## Revalidação local de Auth e Preview — 2026-12-09

O worktree atual passou em testes (339/339), lint (69 arquivos), typecheck e build. A Vercel confirmou Preview READY; `/` responde 200 e `/api/ready` retorna 503 porque `publicSignupPolicy=enabled`. A tela de login está desativada sem identidade sintética aprovada. A validação local não substitui sessão/MFA reais. Nenhuma mudança no Supabase, GitHub ou Production.

## Dependências e segredos antes de publicar — 2026-12-09

`npm audit --audit-level=low` retornou zero vulnerabilidades. Gitleaks e Docker não estão disponíveis neste host; uma busca limitada por padrões de credenciais encontrou somente URLs fictícias nos testes de rejeição de configuração. `.env.local` está ignorado e fora do Git. Como essa busca não cobre todos os formatos de segredo, a publicação no repositório público continua condicionada a um scan completo de segredos.

### Atualização — Gitleaks concluído

Gitleaks 8.30.1 foi baixado para pasta temporária e validado com SHA-256 antes da execução. A primeira varredura encontrou quatro falsos positivos em fixtures sintéticas; as linhas receberam comentários `gitleaks:allow` e a lista de fingerprints dependente de número de linha foi removida. Nova varredura dos arquivos rastreados e não ignorados: 2,48 MB, zero vazamentos. `.env.local` está ignorado e não rastreado. Testes 339/339, lint e sintaxe do script shell passaram. Nenhum push foi feito.

### Atualização — banco local

O Supabase CLI executou seis arquivos pgTAP contra a stack local (`127.0.0.1:26170`): 122/122 testes passaram. A execução foi explicitamente local; não houve uso do DEV hospedado nem acesso a dados reais.

### Tentativa de E2E Auth local — bloqueada

A ferramenta automática recusou a tentativa de provisionar uma identidade sintética no Auth local antes de iniciar qualquer comando. Não contornei o bloqueio. Verifiquei que a porta 3000 continuou sem listener; nenhum processo Next foi iniciado e nenhuma conta foi criada. Login/logout com sessão real permanecem pendentes.

### Revisão estática adicional do fluxo Auth — 2026-12-09

Revisei os handlers de recuperação e troca de senha, callback de recuperação, validações HTTP e endpoints TOTP. Nesta leitura não identifiquei falha concreta: recuperação fica indisponível sem configuração aprovada, o envio é restrito ao destinatário configurado, o callback valida a identidade sintética e os grants, e as respostas privadas recebem `no-store`. A revisão é estática, não independente e não demonstra login, MFA, envio de e-mail ou isolamento de cache em execução. Esses testes continuam pendentes da conta e da configuração DEV/Preview.

### Revisão estática da tela de login — 2026-12-09

O código desabilita os campos, o envio e a recuperação quando a identidade/configuração aprovada está ausente; mostra a orientação em região `role=status`, não oferece cadastro público e envia credenciais apenas por POST same-origin sem atributos `name` no formulário. A leitura do componente não revelou falha concreta. Esta checagem não é validação visual no navegador nem teste de leitor de tela.

### Smoke HTTP do Preview — 2026-12-09

Fetch autenticado do deployment staging retornou HTTP 200 em `/`, com título esperado, aviso da conta de teste, campos e botões de entrada/recuperação desativados e nonce CSP presente. `/api/ready` retornou 503 porque `publicSignupPolicy=enabled`, embora configuração, Auth e REST estejam alcançáveis. Isto verifica a resposta HTTP/HTML; não é navegação visual, login real ou validação de sessão.

### Salvaguarda de acesso na matriz — 2026-12-09

As 250 linhas de `PermissionAndRLS` contêm orientação de negar por padrão e permanecem pendentes de Etapa 00. Isso é revisão textual da matriz, não validação de policies, isolamento multiunidade ou concessão de acesso. Testes reais de autorização continuam necessários antes de homologar módulos.

### Ciclo de vida de vínculo entre funcionário e unidade — 2026-12-09

A migration local 01B registra apenas `auth_user_id`, `unit_id` e `assigned_at` em `user_unit_assignments`; não define vigência, encerramento nem autoria de revogação. A tabela tem RLS ativada, sem policies nem privilégios para os papéis de API. A ausência de CRUD está coerente com os gates abertos; antes de liberar acesso, a instituição precisa decidir como expiração/revogação funcionam e como preservar histórico. Nenhuma alteração no banco foi feita.

### Regra de não condicionamento político dos benefícios — 2026-12-09

Na revisão das referências da matriz, associei RN045 como candidata a Q076–Q084, que cobrem solicitação, entrega, recebimento, autorização e critérios de benefícios. Isso melhora a rastreabilidade da proibição de condicionar benefícios a apoio político; as referências continuam pendentes de homologação e não autorizam perfilamento nem automação de elegibilidade.

### Busca textual por perguntas eleitorais — 2026-12-09

Uma busca textual nas 250 perguntas e campos candidatos não encontrou pergunta sobre voto, partido, campanha ou preferência política. As ocorrências relacionadas no texto de regras estão associadas a salvaguardas, incluindo RN045/RN046 em Q118 e Q125 para separar origem financeira de apoio político/dados eleitorais. Busca lexical não substitui revisão semântica ou jurídica; nenhuma função eleitoral foi habilitada.

### Revisão estática de refresh de sessão e cookies — 2026-12-09

Revisei `src/proxy.ts`, `src/lib/supabase/proxy.ts` e `src/lib/supabase/server.ts`: o Proxy atualiza claims por request, encaminha cookies novos ao Server Component, marca rotas privadas como `private, no-store`, e cookies Supabase ficam `HttpOnly`, `SameSite=Lax`, `Path=/`, sem domínio fixo e `Secure` fora do HTTP local. Não encontrei falha concreta nesta leitura. Não substitui teste com sessão válida nem verificação de isolamento de cache autenticado; esses itens seguem pendentes.

### Cruzamento da hierarquia organizacional com a matriz RBAC — 2026-12-09

A matriz documenta 20 linhas de perfil: 19 perfis-base e `COUNCIL_MEMBER` como candidato. O texto mantém `DIRECTOR` e `COUNCIL_MEMBER` no mesmo nível organizacional e declara que cargos não herdam permissões; perfis clínicos `DOCTOR` e `NURSE` são separados e sem acesso gerencial implícito. Isto confirma consistência documental, não homologa concessões nem comprova comportamento de RLS. Checklist atualizado para explicitar que cada função precisa de aprovação de acesso própria.

### Revisão estática do workflow de CI — 2026-12-09

O workflow declara somente permissão `contents: read`, desativa persistência de credenciais do checkout e fixa as actions por SHA. A fonte inclui testes, lint, typecheck, auditoria de dependências, builds Preview/Production, smoke HTTP, scan Gitleaks com imagem fixada e pgTAP em Supabase local. O repositório GitHub continua vazio, portanto nenhuma execução hospedada desta CI foi confirmada; o checklist agora registra essa pendência. Revisão do YAML/script apenas; não executei o workflow nem fiz push.

### Rechecagem read-only de Supabase e Vercel — 2026-12-09

O Supabase DEV está `ACTIVE_HEALTHY`, não tem tabelas no schema `public`, e o Advisor de segurança não reportou itens nesta consulta. Esse resultado não verifica permissões padrão para tabelas/funções futuras; o achado documentado de `pg_default_acl` permanece aberto. Os cinco deployments mais recentes listados na Vercel estão `READY` em `staging`; o deployment com alvo `production` segue `CANCELED`. Sem alterações remotas ou testes nesta rechecagem.

### Achado aberto: permissões padrão do Supabase DEV — 2026-12-09

Consulta read-only a `pg_default_acl` encontrou defaults amplos para `anon`, `authenticated` e `service_role` em tabelas/sequências/funções públicas criadas por `postgres` e `supabase_admin`. Não há objetos de negócio em `public`. As migrations locais restringem defaults de `postgres`, mas não estão aplicadas no DEV; o estado de `supabase_admin` é administrado pela plataforma. O Advisor sem alertas não substitui esta consulta. Manter bloqueada a criação de tabelas públicas até que a remediação seja autorizada e validada.

### Correção de contradição no plano 01C — 2026-12-09

A instrução global do plano afirmava que pgTAP local não podia rodar, enquanto a verificação final registrava WSL saudável e 122/122 em 2026-12-09. Alinhei a instrução ao estado evidenciado e deixei explícito que qualquer alteração SQL exige nova verificação, e indisponibilidade posterior deve ser registrada como bloqueio atual. Consulta Vercel confirmou `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` READY em `staging`; não executei testes nem alterei serviços.

### Ajuste de rótulos de snapshot Vercel — 2026-12-09

As referências ao Preview `dpl_75yQbcmHzkQDTrouYYMhy3bWJZHp` no plano 01C ainda o descreviam como “mais recente”. Após consulta atual da API, ajustei o texto para identificá-lo como snapshot anterior; `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` permanece o deployment READY mais recente observado. Nenhum deployment foi alterado.

### Limite de privilégios para defaults de supabase_admin — 2026-12-09

A consulta read-only executada como `postgres` confirmou que a sessão não tem associação (`MEMBER=false`) nem pode usar privilégios (`USAGE=false`) do papel `supabase_admin`. Portanto, o controle aplicável ao app é restringir defaults do proprietário de migrações `postgres` e verificar que os objetos de negócio sejam criados por ele; defaults geridos de `supabase_admin` não podem ser alterados por esta sessão. Checklist ajustado para refletir o caminho verificável. Nenhuma escrita remota ou teste.

### Comparação atual de migrations local/DEV — 2026-12-09

A API de migrations retornou 4 versões no Supabase DEV, enquanto o repositório local contém 9. As 5 ausentes são duas migrations de default ACL e três migrations 01B de organização/unidades, proteção da raiz e validação de nomes. Aplicá-las juntas no DEV excederia a escolha atual de manter 01B local; o checklist agora separa hardening e schema de negócio e registra o gate remoto. Nenhuma migration foi aplicada.

### Rechecagem HTTP dos endereços Vercel — 2026-12-09

O domínio público continua vinculado e verificado, mas o GET retorna 404; o Preview protegido retorna 302 para a camada de acesso da equipe. A API confirma que o projeto segue `live=false`, com deployment READY somente em `staging` e sem Production ativa. O checklist já distingue esses estados; nenhuma alteração foi feita.

### Salvaguarda candidata para indicadores por funcionário — 2026-12-09

Na revisão semântica das perguntas Q004, Q028 e Q029, explicitei no README da matriz que finalidade, acesso nominal, correção de autoria e distinção entre atendimento social/clínico precisam de decisão institucional (D00-03/D00-15). Contagens não representam automaticamente avaliação de desempenho ou motivo disciplinar. Os requisitos continuam candidatos; nenhuma implementação ou aprovação foi alegada.

### Inclusão de Q071 no gate de autoria de funcionário — 2026-12-09

A revisão de Q071 confirmou contagem por professor, com co-docência/substituição ainda dependentes de regra explícita. Acrescentei Q071 à salvaguarda já definida para Q004/Q028/Q029 sobre finalidade, acesso a nomes e uso de contagens de funcionários. As perguntas permanecem candidatas e não aprovadas; nenhuma alteração funcional ou teste.

### Rastrear as salvaguardas de benefícios à D00-07 — 2026-12-09

A revisão documental de Q076–Q090 confirmou controles candidatos para critérios de elegibilidade, entrega/estoque, privacidade e RN045. Acrescentei ao README da matriz ligações para D00-07 e para o detalhamento M20 sobre segregação, revisão/recurso e não condicionamento político. Não há homologação nem decisão automática liberada.

### Revisão de estoque e métricas por profissional — 2026-12-09

Q091–Q103 distingue movimentos, reservas, ajustes, transferências, perdas e consumo; não surgiu nova correção necessária. Q106 mede atendimentos por profissional, então foi incluída no gate existente sobre propósito/acesso nominal e contra avaliação individual baseada só em contagens. As perguntas continuam candidatas, sem implementação ou homologação.

### Separar entrega familiar de impacto — 2026-12-09

Q078 mede famílias com benefício entregue; Q131 depende de resultado social validado; Q145 mede mudança individual de qualidade de vida. Acrescentei ao README da matriz essa distinção para evitar apresentar entrega como impacto ou atribuir benefício a todos os familiares. As perguntas seguem candidatas/TODO.

### Revisão documental de Home Care Q151–Q175 — 2026-12-09

A matriz separa visita logística de sessão clínica, agenda de execução, planejamento de capacidade de atendimento realizado e custo da visita do custo da sessão. Também restringe endereço à tarefa vigente, protege grupos pequenos, evita inferir atraso ou interrupção sem evento registrado e exige método aprovado para indicadores financeiros. Não houve correção necessária nesta rodada; as perguntas seguem candidatas, pendentes de decisão na Etapa 00, sem testes ou homologação.

### Salvaguarda para métricas de motoristas — Q176, Q177 e Q200 — 2026-12-09

A revisão documental de Motoristas/Frota encontrou proteção de privacidade na matriz, mas o gate geral de métricas identificáveis de funcionários não incluía viagem por motorista, jornada nem uso de veículo associado a uma pessoa. Incluí os IDs no README e explicitei a necessidade de regra para viagens compartilhadas, validação institucional de jornada/pausas e vedação de ranking individual por uso do veículo. Requisitos seguem candidatos, sem testes ou homologação.

### Indicadores operacionais de equipes externas — Q206–Q208 e Q210–Q212 — 2026-12-09

Na revisão de eficiência externa, a matriz já separava logística, atendimento clínico, custos e impacto; Q206–Q208 e Q210–Q212 também exigem decisões de comparabilidade e finalidade para impedir uso de capacidade, tempo, gargalos ou pontualidade como julgamento isolado de pessoas/equipes. Ampliei o gate no README da matriz com essas salvaguardas. As perguntas continuam candidatas, sem autorização de acesso, testes ou homologação.

### Propostas adicionais Q216–Q230 — 2026-12-09

Revisadas proveniência, permissões e critérios de aceite das propostas de qualidade, segurança e continuidade. Todas permanecem identificadas como propostas sem texto-fonte e sem homologação. Os critérios já distinguem possível duplicidade de duplicidade confirmada, protegem contatos e segredos, limitam logs, preservam correções/merges auditáveis e exigem evidência de backup e exercício de restauração. Nenhuma alteração ou teste necessário nesta rodada.

### Propostas adicionais Q231–Q250 — 2026-12-09

Revisadas proveniência, permissões e critérios de aceite das propostas de continuidade, qualidade, capacidade e estratégia. Todas seguem marcadas como propostas, sem aprovação. A matriz já exige evidência causal para atribuir impacto de indisponibilidade, não finge haver modo offline, separa reaberturas de novos pedidos, vagas perdidas de reaproveitadas, correlação de gargalo/impacto e anonimato de confidencialidade na Ouvidoria (D00-22). Também não trata cobertura de dados como qualidade completa nem indicadores como decisão automática de expansão. Sem alterações funcionais, testes ou homologação.

### Leitura estática do Auth 01C local — 2026-12-09

Revisei rotas de login/recuperação/callback/MFA/atualização de senha/logout, guards de sessão e validação de origem. Não encontrei defeito confirmado nesta leitura. O workspace continua limitado a uma conta sintética e sem permissões institucionais. A revisão não substitui auditoria independente, testes, E2E ou homologação; faltam conta e caixa de e-mail controladas, autorização de configuração e validação real do fluxo. Nenhuma alteração remota foi feita.

### Rechecagem local dos três achados históricos do Auth 01C — 2026-12-09

A revisão atual confirmou no código/migration local os controles de conta sintética e alvo DEV/Preview, grants recovery vinculados a `sub`/`session_id` com limpeza limitada aos próprios grants expirados, e MFA em falha ambígua encerrado com reautenticação sem repassar cookies não confirmados. Há regressões correspondentes no repositório, mas não foram reexecutadas. Isto não é revisão independente nem validação em Preview; configuração, conta e fluxo real seguem pendentes.

### Rastreio seguro de configuração local — 2026-12-09

`.env.local` existe no workspace, é ignorado e não está rastreado pelo Git. `.env.example` é rastreado; a regra ignora `.env*` e libera só esse exemplo. Campos de chaves/conexões e credenciais de recuperação no exemplo estão vazios. A verificação não leu valores de `.env.local` e não substitui uma varredura Gitleaks; nenhum código foi alterado.

### Estado do GitHub e branch local — 2026-12-09

Confirmei que `origin` aponta para `dinheirodegraca013-spec/AMIGOSOLIDARIOS` e a branch local é `codex/sigs-foundation-preview`, com alterações locais sem envio. O repositório público tem tamanho 0; a pesquisa não encontrou branch `main` e não retornou PRs. Nenhum commit ou push foi feito; o checklist continua correto ao dizer que o código não foi enviado.

### Verificação da Preview staging — 2026-12-09

Deploy atual `dpl_EGqciCjuadSLmkcNCJ7WZFLp2WgF` está READY em `staging`; `live=false`, SSO habilitado e o único deployment Production continua cancelado. A página inicial respondeu 200 com aviso de conta sintética ausente e 13 nonces HTML consistentes com CSP; `/api/health` respondeu 200; `/api/ready` respondeu 503 com Auth/REST alcançáveis e signup público habilitado. Sem sessão, `/workspace` e `/mfa` retornaram shell com sinal de redirect do Next para `/`, `private, no-store`, `x-nextjs-prerender=1`, `x-vercel-cache=HIT`, sem conteúdo protegido ou `Set-Cookie`; os 10 nonces HTML de cada resposta corresponderam à CSP. A evidência confirma somente o caminho anônimo e o shell pré-renderizado, não o cache com sessão autenticada. Links de compartilhamento temporário criados para leitura foram revogados. Nenhuma configuração Production, banco ou GitHub foi alterada.

### Diagnóstico de prontidão atualizado — 2026-12-09

Deployment `dpl_3VBtLEByGZjdJDw7NcUibd6KxpU4` está READY em `staging`, com SSO. `/api/ready` informa Auth e REST alcançáveis, cadastro público habilitado e allowlist da conta sintética não configurada. O endpoint não revela o UUID. Isso não comprova existência de usuário Auth, login, MFA nem isolamento de cache com sessão autenticada; esses testes permanecem pendentes.

### Verificação da conta sintética e do escopo da variável — 2026-12-11
Consulta somente leitura no Supabase DEV confirmou 1 usuário Auth, com email confirmado e sem bloqueio, criado nas últimas 24 horas. Não foram lidos nem registrados email, senha ou ID no relatório. O identificador está armazenado como variável sensível em Preview somente. A implantação ativa antecede a variável; login/MFA runtime ainda não foram verificados. Cadastro público e URLs de retorno no DEV continuam pendentes.

### Verificação do novo Preview com allowlist — 2026-12-11
O deployment `dpl_J1vN9Fhx1sWs666tCo8gV2LcJ2nh` confirma allowlist configurada e CSP nonce na página inicial; rotas privadas sem sessão retornam `private, no-store` e sinal de redirect Next. A prontidão continua 503 por signup público habilitado. Fetch HTTP anônimo não valida navegação do browser, sessão autenticada, MFA, recovery nem cache após login. Nenhum POST Auth, Production ou banco foi alterado.

### Revisão direcionada de Auth e dependências — 2026-12-11
Inspecionados handlers e helpers de sign-in, logout, MFA TOTP, recovery e política de senha; nenhum defeito explorável foi confirmado nesta rodada. Suíte 341/341, lint, typecheck e `npm audit --audit-level=moderate` (0 avisos de vulnerabilidade) passaram. Ainda não há evidência E2E autenticada; a configuração Supabase Auth permanece aberta. CLI no WSL não está autenticada; não contornei a ausência de credencial via SQL nem modifiquei o projeto remoto.

`supabase config push --help` confirmou suporte a configuração remota Auth, mas requer acesso autenticado. O arquivo local configura Site URL loopback e redirects adicionais vazios; enviar esse arquivo integral ao DEV não é seguro. O procedimento futuro precisa preparar uma configuração Preview específica, revisar `supabase config diff --remote <ref>` e só então executar push autenticado no DEV.

### Releitura do fluxo de login — 2026-12-11
O componente não envia senha por formulário nativo; usa POST same-origin, limpa o campo após a tentativa e não exibe detalhes do provedor. Estados de indisponibilidade são anunciados; navegação entre telas move o foco; controles são desativados quando a configuração falta. Revisão estática e teste focado (13/13) não encontraram falha confirmada. A interação real continua pendente de browser/conta autorizada.

### Sessões no Proxy — 2026-12-11
O Proxy só inicializa o cliente de Auth quando encontra o cookie de sessão padrão do projeto, inclusive nome de chunk `.0`, `.1` etc. Sem cookie, não há identidade de sessão a validar e a rota pública preserva CSP; páginas privadas ainda recebem `private, no-store` independente de sessão. Testes cobrem requisição anônima, sessão base, cookie em chunks e erro de Auth com cookie expirado. 343/343 testes, lint, typecheck e build passaram. Sem mudança de política de autorização ou configuração remota.

### Revalidação de dependências e arquivos de ambiente — 2026-12-11
`npm audit --audit-level=low` encontrou 0 vulnerabilidades. `git ls-files` mostrou somente `.env.example` rastreado; `.env.local` está ignorado. Na primeira tentativa, o Gitleaks local ficou bloqueado por não encontrar Docker no Windows; o CI não foi executado remotamente. O complemento abaixo registra a varredura via Docker na WSL e corrige esse status. Nenhum segredo foi exibido; nenhum serviço ou ambiente remoto foi alterado.

### Complemento da varredura Gitleaks — 2026-12-11
Gitleaks 8.30.1 foi executado via Docker na WSL com a imagem fixada por digest. A árvore atual, limitada a arquivos rastreados e não ignorados, teve 0 achados. No histórico local (`--all --diff-merges=first-parent`), os dois alertas `generic-api-key` do commit `00bb3e05db311e51078fbe15216e490b9de1c54b` foram classificados como fixtures sintéticas: chave de teste falsa marcada no teste Auth e UUID de teste pgTAP. A varredura inicial da árvore completa também sinalizou `.env.local` e `.next`, ambos ignorados e fora do pacote de código; os valores foram mantidos ocultos. CI remoto e commits não alcançáveis localmente não foram verificados.

### Estado remoto atual de Preview e Supabase DEV — 2026-12-11
Consulta somente leitura: Vercel `amigosolidariosofc` continua `live=false`; deployment `dpl_HV7BTKrN3h9CuSzWRzdQTnGRTP2x` READY com SSO. `/api/ready` respondeu 503/no-store porque `publicSignupPolicy=enabled`; Auth/REST estão alcançáveis e a allowlist de teste está configurada. Supabase DEV `ACTIVE_HEALTHY`; Advisor de segurança aponta proteção contra senhas vazadas desativada. Sem teste autenticado ou alteração remota.

### Revisão estática de recuperação de senha — 2026-12-11
Leitura das rotas e helpers confirmou restrição ao destinatário sintético configurado, callback de origem aprovada, validação PKCE/OTP, identidade assinada e grant temporário de uso controlado antes de atualizar senha. Não identifiquei defeito explorável confirmado; nenhuma edição foi feita. Não há evidência ponta a ponta de login, envio/uso do email, recuperação ou MFA. Revisão estática limitada; não declarar homologado.

### Acesso às tabelas institucionais 01B — 2026-12-11
Migration local de instituição/unidades habilita RLS e revoga privilégios para `PUBLIC`, `anon`, `authenticated` e `service_role`, sem policies de leitura/gravação. Os testes pgTAP existentes afirmam essa negação. É uma postura segura por padrão, mas os módulos permanecem sem acesso funcional; abrir policies exige matriz aprovada de ações, papéis e vínculos de unidade. Nada foi aplicado ao Supabase remoto e os testes não foram executados nesta revisão.

### ACLs padrão do Supabase DEV — 2026-12-11
Inspeção read-only atual confirmou que o DEV não contém relações permanentes em `public`; três RPCs de recuperação são as únicas funções públicas executáveis via Data API, limitadas a `authenticated`. Defaults de tabelas, sequências e funções ainda concedem privilégios Data API para novos objetos `public` criados por `postgres` e `supabase_admin`. A documentação oficial explica que grants controlam acesso ao objeto e RLS controla linhas, e que projetos existentes podem conservar grants padrão em objetos novos: [Securing your API](https://supabase.com/docs/guides/api/securing-your-api). As migrations locais revogam defaults de `postgres`; não revogam defaults gerenciados de `supabase_admin`. Como a autorização atual D00-24 cobre apenas Auth técnico/conta sintética e D00-23 mantém 01B local, nenhuma alteração remota foi feita. Hardening do DEV requer autorização de escopo separada antes de criar tabelas de negócio.

### RLS e grants de recuperação no Supabase DEV — 2026-12-11
Catálogo remoto: RLS ativa na tabela privada de recovery grants, acesso direto da tabela só por `authenticated`; policies vinculam usuário e `session_id` próprios e restringem as transições permitidas. A função privada de pruning exige `auth.uid()`, tem `search_path` vazio e apaga somente expirados do usuário autenticado. As RPCs `issue`, `claim` e `consume` são `SECURITY INVOKER`, executáveis apenas por `authenticated`; os corpos conferem com as migrations aplicadas. Revisão read-only sem E2E, sem mutação remota e sem alegar homologação completa.

### pgTAP de ACL padrão local — 2026-12-11
O teste `public_default_privileges.test.sql` passou 21/21 na stack Supabase local. Ele verifica que objetos públicos de prova não recebem privilégios Data API indevidos e mantêm RLS; o teste rodou em transação com rollback. Isso valida as migrations locais, mas não altera nem corrige a ACL padrão observada no Supabase hospedado.

### pgTAP de unidade institucional local — 2026-12-11
`01b_organization_units.test.sql` passou 53/53 na stack local. A estrutura confirma a raiz institucional única, guardas contra remoção/truncamento, validações de unidade e vínculos; RLS fica sem policies e os papéis da API não acessam tabelas. A etapa ainda não tem acesso funcional; aguarda matriz RBAC homologada. Sem alteração no DEV hospedado.

### Suíte de banco completa — 2026-12-11
`supabase test db` na stack local passou 122/122 assertions em 6 arquivos. Inclui testes de unidade, defaults, recovery grants, deduplicação e RLS. É evidência do schema local; não certifica o remoto, a autenticação em navegador ou a produção.

### Smoke HTTP local da tela de login — 2026-12-11
Servidor Next local foi encerrado após a checagem: `/` 200 com campos email/senha e labels; CSP, `nosniff` e `no-store` presentes; `/api/health` 200. Nenhum navegador real estava acessível (Playwright ausente, CUA local indisponível), então não se afirma validade visual, navegação real ou autenticação. Nenhuma credencial foi usada.

### Revisão de segurança focada — login e sessão — 2026-12-11
Escopo: validação de origem/host e `Sec-Fetch-Site`, leitura limitada de JSON, allowlist da conta sintética, tratamento de erros, cookies/cache do Proxy e gate `getUser()`/AAL do workspace. A leitura dos cinco pontos de entrada não encontrou falha de código confirmada. Testes focados `sign-in/route`, `auth/http`, `proxy` e `workspace`: 4 arquivos, 60/60 PASS; `npm audit --audit-level=low`: 0 vulnerabilidades. Evidência cobre testes locais e dependências declaradas; não cobre login Auth real, sessão, MFA ou isolamento de cache com sessão autenticada. Nenhuma alteração de código, banco ou configuração remota.

### Risco condicional de crescimento de recovery grants — Supabase DEV — 2026-12-11
Auth DEV ainda permite signup (`disable_signup=false`). Catálogo remoto confirmou que `authenticated` pode executar `public.sigs_recovery_issue()` e `anon` não; a RPC grava apenas a própria identidade/sessão, mas os grants expirados são limpos apenas quando o mesmo usuário voltar a chamar a função. Assim, usuários criados diretamente pelo Auth podem gerar linhas próprias fora da UI e deixar linhas expiradas, com possível crescimento de armazenamento. Não há acesso cruzado ou escalada de privilégio confirmados. Tratar como risco de disponibilidade, restrito ao DEV, até fechar signup; antes de ampliar usuários, definir quota e estratégia de limpeza com testes. Apenas leitura; nenhuma escrita remota.

### Validação automática de rastreabilidade Q→TC — 2026-12-11
O validador documental agora exige referência por requisito, confere se cada `TC-Qxxx` reservado corresponde ao ID Q da mesma linha e se cada `TCnnn` referenciado está detalhado no plano. Testes regressivos passaram RED/GREEN; suíte 364/364, lint e TypeScript passaram. A checagem estrutural não homologa os requisitos nem transforma placeholders em testes escritos.

Build complementar: `npm run build` passou em Next.js 16.4.6; compilou, verificou TypeScript e gerou 16 páginas. Nenhum ambiente externo ou estado de homologação foi alterado.

### Revisão estática de redirecionamentos e callback de Auth — 2026-12-11

Escopo: `src/lib/auth/redirects.ts`, callback `/auth/callback`, POST `/api/auth/sign-in`, validação HTTP e helpers do fluxo de recuperação. A origem do redirect é limitada ao ambiente; `next` aceita somente `/update-password`; parâmetros duplicados, desconhecidos ou externos são rejeitados. O callback exige cookie de intenção HMAC, confere sessão e identidade sintética autorizada, cria grant temporário e redireciona para URL limpa sem corpo. O login verifica `Origin`, `Host` e `Sec-Fetch-Site`, limita o corpo JSON e não expõe a resposta detalhada do provedor. **Nenhuma falha confirmada nos arquivos revisados.** Revisão somente estática: não cobre sessão real, navegação completa, leitor de tela ou Production. Nenhum teste ou mudança remota foi executado nesta auditoria.

### Revisão estática da troca de senha e recovery grant — 2026-12-11

Escopo: `/api/auth/update-password`, assinatura do cookie de recovery e migrations da tabela/RPC de grant. A operação confere identidade, `session_id`, usuário aprovado e email esperado; reivindica o grant antes da troca, e grants reivindicados não podem ser reivindicados novamente. Falha ou resposta incerta após a reivindicação encerra o fluxo; remoção do grant é limpeza, não a barreira contra reuso. Policies restringem registros ao próprio usuário/sessão autenticados e funções revogam execução anônima. **Nenhuma falha confirmada nessa leitura estática.** A execução recente de pgTAP documentada (122/122 em 11/12) é evidência separada, não foi repetida; sessões e recuperação reais não foram testadas nesta revisão.

### Rate limiting dos endpoints Auth via Vercel — 2026-12-11

`src/lib/supabase/server.ts` usa a chave publishable nos clientes server-side e não encaminha o IP original. A documentação atual da Supabase lista limite de 15 solicitações/minuto (burst 30) para criar/verificar challenge MFA e esclarece que frameworks server-side são limitados pelo IP do servidor, salvo uso explícito de IP forwarding, que exige secret API key e ativação de configuração. Isso pode concentrar ou compartilhar quota entre usuários; o efeito exato depende do caminho de rede e não foi medido. Antes de autenticação de produção, definir limite durável por identidade/IP ou adotar o encaminhamento confiável com chave somente server-side, validar plano/configuração e testar sob tráfego controlado. Sem alteração de código/configuração Auth. Fontes oficiais: [rate limits](https://supabase.com/docs/guides/auth/rate-limits) e [IP forwarding](https://supabase.com/docs/guides/auth/rate-limits/ip-forwarding).

### Gate de MFA nas rotas privadas — 2026-12-11

Revisão estática de `/workspace`, `/mfa`, `/api/auth/mfa/enroll` e `/api/auth/mfa/challenge`: com TOTP disponível, sessão `aal1` é encaminhada ao desafio, e o workspace exige nível permitido; a resposta de sucesso do challenge só propaga cookies após confirmar `aal2`, mesmo usuário e mesma sessão. Rotas de MFA exigem HTTPS e validação same-origin. Nenhuma falha confirmada neste fluxo. Limitado a usuário sintético e inspeção de código; não valida sessão real, navegação completa ou comportamento do Auth hospedado. Rate limiting server-side continua pendente no item acima. Sem mudanças.

### Rechecagem estática de login e sessão — 2026-12-11, 22h08 BRT

Escopo: `src/app/api/auth/sign-in/route.ts`, `src/lib/auth/http.ts`, `src/proxy.ts`, `src/lib/supabase/server.ts` e `src/app/workspace/page.tsx`. A leitura confirmou origem/host exatos e rejeição de `Sec-Fetch-Site: cross-site`, corpo JSON limitado a 32 KiB, erros sem detalhes do provedor, cópia de cookies da sessão, `private, no-store` nas respostas Auth e validação de usuário/AAL no workspace. **Nenhuma falha nova confirmada neste escopo.** Não foram executados testes nesta revisão nem usada sessão real. Limites de chamada por IP seguem pendentes (backlog 1273); logout, MFA e cache autenticado continuam sem validação E2E.

### Auditoria do catálogo 01B local — 2026-12-11, 22h14 BRT

O catálogo real do Supabase local confirma três tabelas esperadas (`organizations`, `units`, `user_unit_assignments`), RLS ligada, zero policies e nenhum grant de CRUD para `anon`, `authenticated` ou `service_role`. A CLI confirmou 10/10 migrations aplicadas localmente. **Achado médio funcional, sem exposição atual:** `user_unit_assignments` tem somente `assigned_at` e chave `(auth_user_id, unit_id)`, portanto não representa encerramento nem múltiplos períodos históricos para o mesmo vínculo. A limitação e a correção candidata já dependem da homologação D00-15; detalhamento e regressão proposta constam no backlog 1275. Consultas somente leitura via Docker ao banco local; a tentativa inicial de dump foi interrompida ao iniciar pull de imagem, sem alteração no banco. Nenhum teste executado; Supabase hospedado e Production intocados.

### Ciclo de vida do vínculo 01B — 2026-12-12

Após aprovação técnica do solicitante para desenvolvimento local, migrations `20261212013300`, `20261212020000` e `20261212021000` acrescentam períodos históricos e validam autoria no banco. O início e o ator vêm do servidor/`auth.uid()`; somente unidades ativas aceitam novos vínculos; inativação fecha os períodos vigentes de forma transacional; encerramento não pode ser reaberto nem ter autoria reescrita; reativação exige nova atribuição. Os helpers `SECURITY DEFINER` ficam em `private` (não incluído em `api.schemas`), têm `search_path` vazio e não concedem EXECUTE a PUBLIC ou papéis API. O teste 01B passou 72/72, incluindo ausência de ator e índices das FKs, e `supabase test db` local passou 141/141 (6 arquivos); advisors locais não retornaram WARN/ERROR; segurança mostrou três INFO esperados para RLS sem policy. Performance marcou `user_unit_assignments_ended_by_idx` como sem uso observado na base vazia; o índice permanece para apoiar a checagem da FK RESTRICT em exclusões de identidades e será reavaliado com carga real. Migration list: 13/13; após rollback, 1 organização e zero unidades, vínculos e Auth users; RLS ativa, sem policies/grants API. **Limite:** a aprovação de desenvolvimento não é homologação institucional D00-15/16; acesso funcional, fixtures duráveis, testes completos de RBAC e qualquer aplicação remota seguem bloqueados. Supabase DEV hospedado e Production não foram alterados.

**Revalidação local de 2026-12-13:** o harness `scripts/e2e/01b-assignment-inactivation-race.sh` passou nas duas ordens reais de lock contra Supabase local `127.0.0.1:26170`; criação primeiro foi encerrada com autoria e inativação primeiro rejeitou a criação aguardando. O script terminou com código 0 e confirmou cleanup sem resíduos. Revisões independentes do harness e da migration não encontraram falhas. Uma assertion pgTAP adicional confirmou que, após inativação sem ator ser recusada, o vínculo permanece vigente e a unidade ativa; `supabase test db` passou 77/77 na 01B e 149/149 total, com rollback. As contagens anteriores são snapshots históricos. Nenhum banco hospedado foi acessado. A revisão read-only da trigger encontrou que a identidade do ator só é exigida quando há vínculo vigente a encerrar; sem vínculo, DML por caller sem JWT pode alterar o status, embora a API siga sem grants/policies positivas. D00-15 não define se essa mudança ainda exige ator e evento da 01F/TC058. Nenhuma migration foi alterada; a decisão foi registrada em D00-15 e permanece pendente. O TC448 permanece TODO até completar outros cenários e gates institucionais.


### Checagem visual do Preview — 2026-12-12

**BLOCKED:** a ferramenta CUA confirmou que nenhum navegador local está disponível nesta sessão. A checagem visual não ocorreu; não há evidência de layout, teclado ou leitor de tela. O smoke HTTP da página (200), /api/health (200) e /api/ready (503) é evidência de runtime separada. Próxima ação: repetir com navegador habilitado.

### Separação de copy por ambiente — 2026-12-12

Auditoria independente localizou quatro rótulos de teste ainda renderizados em Production. O teste de UI falhou antes da correção e passou após a renderização condicional por `productionEnvironment`; a UI Production não deve mencionar conta sintética, enquanto DEV/Preview deve identificá-la como teste. Cobertura local: 19/19 teste do formulário e 378/378 suíte total. Não foi possível acessar Production (não publicada); confirmação do ramo de Production é por teste. Preview atualizado, sem alias/target e sem mudança de configuração/Auth.
### Exposição de detalhes no endpoint de prontidão — 2026-12-12

O endpoint readiness expunha etapas de configuração (signup, allowlist, Auth e REST) em todas as respostas. Agora Production retorna apenas `status` e `service`, enquanto DEV/Preview conserva detalhes para depuração. O teste em Production simulado confirma 503 genérico quando o projeto aprovado não está configurado; Production real não existe e não foi testada. Preview protegido continua retornando diagnósticos; smoke 503 por signup DEV ativo. Rate limiting e custo de chamadas upstream permanecem gate de segurança antes de Production.

### Revisão independente de Auth e migrations — 2026-12-12

Revisões estáticas read-only não encontraram falha nova confirmada nas rotas de Auth nem nas migrations de RLS/vínculos/recovery. O limite durável para tentativas Auth e a aprovação do bootstrap do primeiro `SUPER_ADMIN` continuam pendentes. Esta revisão não substitui teste de sessão real, revisão institucional ou verificação do Supabase hospedado.

### Navegação para configuração de MFA — 2026-12-12

A tela autenticada agora oferece link para `/mfa` somente quando o usuário sintético autorizado está em `aal1/aal1`; a rota continua validando a sessão antes de renderizar ações MFA. Testes e build locais passaram. Não foi criada sessão real nem publicado novo Preview.

Atualização após publicação: a correção foi enviada ao ambiente Vercel `staging` (`dpl_6p4tkkb1wYdpycVZy9fbxhJDEwC6`, READY). O smoke de `/` e `/api/health` passou; readiness continua 503 pelo signup aberto no DEV. A rota autenticada `/workspace` não foi testada com sessão real.

### Draft local da trilha de auditoria 01F — 2026-12-13

Migration `20261213080000_sigs_security_audit_draft.sql` aplicada apenas à stack Supabase local. A tabela privada registra o mínimo de ator Auth (NULL se não autenticado), código formatado, alvo tipado, instante do banco e resultado; campos de autoria/tempo/ID não aceitam override e eventos são imutáveis. RLS/FORCE RLS sem policies e nenhum privilégio para PUBLIC ou papéis API. Revisão independente encontrou e corrigiu uma tentativa de forjar ator em contexto sem sessão; pgTAP completo passou **268/268 em 13 arquivos**, incluindo 21 assertions do draft 01H. O draft não tem escritores, leitores ou uso operacional; lista de eventos, finalidade, retenção, acesso e homologação permanecem pendentes (D00-03/14/15/16/18). TC058 continua TODO. Nenhum ambiente hospedado foi alterado.
