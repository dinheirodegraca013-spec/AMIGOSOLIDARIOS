## Adendo SIGS 2.2 — escopo recebido e propostas aguardando homologação

**Origem:** formulários F01–F08 enviados pela equipe Amigos Solidários em 03/12/2026. A equipe informou os campos de cadastro/atendimento; o cadastro único deve ser pesquisado antes de criar nova identidade e reutilizar apenas dados permitidos para a finalidade do serviço.

**Entrega documental pendente:** atualizar baseline, PRD/SRS, catálogo, dicionário, RBAC/RLS candidata, rastreabilidade e casos de aceite com os oito formulários. Formulários abrangem equipe institucional (F01), profissional designada (F02), currículo (F03), Psicologia/Fisioterapia presenciais (F04/F05), Psicologia/Fisioterapia Home Care (F06/F07) e equipamentos (F08). Integração respeita Partes 02–05 e mantém identidade única central.

**Propostas sem homologação:** M36 Empregabilidade, M37 Equipamentos, campos complementares, Q251–Q280 e RN081–RN100. Incluir no planejamento mantendo 18 marcos; M36 fica no marco 13 e M37 no marco 09, sujeitos à aprovação D00-25–29. Não iniciar os dois módulos completos antes de homologar seus requisitos.

**Gates:** D00-03/04/06/14/15/16/18 e D00-25–29; não coletar RG/CPF/Cartão SUS/dados clínicos, anexar/compartilhar currículo, usar indicação para elegibilidade/prioridade, ativar atendimento, conceder papéis ou liberar Production sem aprovação correspondente. Os critérios candidatos foram adicionados ao Plano de Testes; os casos permanecem TODO até implementação e evidência.

**Status:** documentação do escopo em atualização; implementação completa F01–F08 não confirmada; M36/M37 ainda não homologados; não há aceite institucional.

### Perguntas gerenciais propostas Q251–Q280

Todas aguardam fórmula, fonte, janela temporal, deduplicação, escopo de acesso e homologação (D00-02/29); não calcular ou exibir enquanto esses itens estiverem abertos.

| ID | Pergunta proposta |
|---|---|
| Q251 | Quantas pessoas solicitaram atendimento institucional (F01)? |
| Q252 | Quantas aguardam atendimento institucional? |
| Q253 | Quais assuntos administrativos são mais recorrentes? |
| Q254 | Quantos atendimentos institucionais foram realizados? |
| Q255 | Quantas solicitações institucionais foram resolvidas? |
| Q256 | Quantas pessoas solicitaram atendimento profissional (F02)? |
| Q257 | Quantas aguardam atendimento com profissional designada? |
| Q258 | Quantas foram atendidas? |
| Q259 | Quantas foram encaminhadas para outros serviços? |
| Q260 | Quantas precisam de retorno? |
| Q261 | Quantos currículos foram cadastrados? |
| Q262 | Quantas pessoas procuram oportunidades de emprego? |
| Q263 | Quais áreas profissionais são mais procuradas? |
| Q264 | Quantos currículos foram encaminhados? |
| Q265 | Quantas oportunidades foram identificadas? |
| Q266 | Quantas entrevistas foram realizadas? |
| Q267 | Quantas pessoas conseguiram emprego? |
| Q268 | Quantas ainda aguardam oportunidades? |
| Q269 | Quantos currículos precisam de atualização? |
| Q270 | Qual é a taxa de encaminhamento para oportunidades? |
| Q271 | Quantos equipamentos hospitalares foram solicitados? |
| Q272 | Quais equipamentos são mais procurados? |
| Q273 | Quantos equipamentos estão disponíveis? |
| Q274 | Quantos estão emprestados, se aplicável? |
| Q275 | Quantos foram doados? |
| Q276 | Quantos aguardam devolução? |
| Q277 | Quantos precisam de manutenção? |
| Q278 | Quantos beneficiários aguardam equipamentos? |
| Q279 | Qual é o tempo médio de espera por equipamento? |
| Q280 | Quais equipamentos precisam ser adquiridos? |

### Regras de negócio propostas RN081–RN100

Regras propostas pelo solicitante, ainda não homologadas; D00-25–29 e os gates de privacidade, clínicos e acesso continuam aplicáveis.

| ID | Regra proposta |
|---|---|
| RN081 | Cada serviço possuirá formulário específico e versionado. |
| RN082 | Dados existentes deverão ser reaproveitados. |
| RN083 | A data de registro será gerada automaticamente. |
| RN084 | A origem da solicitação será registrada separadamente da origem cadastral. |
| RN085 | Uma pessoa poderá possuir múltiplas solicitações simultâneas. |
| RN086 | Campos obrigatórios dependerão do serviço solicitado. |
| RN087 | Campos clínicos serão exibidos somente para perfis autorizados. |
| RN088 | O profissional designado deverá possuir vínculo funcional ativo. |
| RN089 | Alterações de profissional preservarão o histórico. |
| RN090 | Solicitações de atendimento institucional possuirão protocolo próprio. |
| RN091 | Currículos serão armazenados em ambiente privado. |
| RN092 | Encaminhamentos profissionais possuirão finalidade autorizada. |
| RN093 | Contratação somente será contabilizada mediante confirmação. |
| RN094 | Equipamentos reutilizáveis possuirão identificadores individuais. |
| RN095 | Equipamentos indisponíveis não poderão ser reservados. |
| RN096 | Empréstimos possuirão responsável e registro de entrega. |
| RN097 | Devoluções deverão registrar as condições do equipamento. |
| RN098 | Equipamentos que necessitem de higienização ou manutenção não estarão disponíveis. |
| RN099 | A indicação não será critério de preferência política ou concessão de benefícios. |
| RN100 | Alterações nos formulários deverão preservar registros históricos. |

## Auditoria 1356 — validar logout por Server Action e proteger segredo enviado (2026-12-13)

O solicitante pediu guardar a senha enviada e atribuir `SUPER_ADMIN` à conta indicada. A senha não foi persistida em arquivos, documentação, Notion ou memória, nem usada em testes; por ter sido compartilhada na conversa, deve ser trocada antes do uso real. O estado anterior registra conta Auth confirmada em DEV, sem papel; não houve promoção nem escrita remota nesta auditoria. A conexão disponível não oferece gestão Auth Admin, e D00-14/15/16/24 ainda exigem autoridade/homologação, identidade verificada, bootstrap auditável e MFA. Localmente, o logout foi migrado para Server Action com cliente de cookies próprio e erros não ocultados. Revisão independente encontrou que a Action dizia `local-only` sem confirmar remoção do cookie; RED reproduziu e a correção agora falha de forma genérica sem redirecionar, com teste de UI/API. Também há testes de gravação/propagação de falha/cabeçalhos em Action/Handler e rota MFA sem cookies quando a persistência falha. `npm test` 421/421 + regressão Node 1/1, lint (78 arquivos), build, typecheck e `npm run test:e2e:local-auth` passaram; limpeza da conta sintética/Mailpit 200. **Snapshot superado:** depois desta auditoria, a Auditoria 1357 e o checklist atual registraram login/Auth em navegador sob CSP, logout pela Server Action e refresh no Route Handler. TC472 segue TODO pela falha de gravação em runtime e pela homologação Preview/Production e gates institucionais. Nenhum serviço remoto foi alterado.

## Auditoria 1355 — restringir origin do runner Auth E2E (2026-12-13)

O runner usava `SIGS_LOCAL_E2E_ORIGIN` para bind e requests sem validar host/protocolo; uma origem externa chegava à tentativa de abertura da porta. RED comprovado no estágio `port-check`. Corrigido para aceitar exclusivamente `http://127.0.0.1:3000`, sem credenciais, path, query ou fragmento. Regressão rejeita sete origins inseguros antes de bind. `npm test` 414/414 + Node 1/1, lint 76 arquivos, typecheck e E2E Auth local completo passaram. Nenhum segredo foi salvo ou serviço remoto alterado. TC472 teve evidência parcial nesta auditoria: refresh real Proxy→RSC respondeu 200 com Set-Cookie, token renovado e Cache-Control `no-store`. **Snapshot superado pela Auditoria 1357 e pelo checklist atual:** browser/Auth sob CSP, logout por Server Action e refresh por Route Handler foram validados; continuam pendentes falha de gravação em runtime, homologações Preview/Production e gates institucionais.

## Auditoria 1354 — validar Auth e TOTP ponta a ponta na stack local (2026-12-12)

Ativei `enroll_enabled` e `verify_enabled` somente em `supabase/config.jsonc`, para testes técnicos locais; isso não define a obrigação de MFA por função nem altera DEV hospedado/Production. Criei conta descartável pela Auth Admin API local e exercitei a aplicação real: login 200, enrollment TOTP 200, geração/verificação do código 200 com promoção interna a AAL2, logout 200 e exclusão da conta 200. O runner `npm run test:e2e:local-auth` (`scripts/e2e/local-auth-mfa.mjs`) não imprime credenciais, mantém a chave administrativa fora do processo Next e exige Supabase local em loopback/porta reservada; servidor da aplicação foi encerrado após o teste. Stack voltou ao modo sob demanda. Validação final: suíte 403/403, lint 71 arquivos, typecheck, build e pgTAP 144/144 em 7 arquivos PASS. Nenhum usuário real, Supabase hospedado, GitHub, Vercel ou Production foi alterado.

## Auditoria 1353 — permitir TOTP local apenas por loopback (2026-12-12)

As rotas de enrollment e challenge MFA exigiam HTTPS, mas o servidor local aprovado usa `http://127.0.0.1:3000`; isso impedia testar o fluxo TOTP local. As rotas agora permitem HTTP somente quando o alvo é `development`, a origem normalizada é loopback e o cabeçalho Host é exatamente `127.0.0.1:3000`. A validação de Origin/Host continua obrigatória; HTTP por IP remoto e em Preview/Production é rejeitado antes de chamar Auth. Testes RED/GREEN; 24/24 testes focados e suíte 403/403, lint (70 arquivos), typecheck e build passaram. Revisão independente sem bypass encontrado. Nenhuma credencial foi reutilizada nesta alteração, nenhum Auth real foi chamado e nenhum ambiente remoto foi alterado.

## Auditoria 1352 — exigir correspondência completa dos casos candidatos (2026-12-12)

Uma regressão removeu o caso detalhado `TC-Q019` e ajustou os totais declarados do plano para 214 candidatos, 738 IDs e 670 TODO; o validador não apontou a referência da matriz sem caso detalhado. Agora Q001–Q215 exigem exatamente um `TC-Qnnn` correspondente, presente e detalhado no plano; Q216–Q250 exigem zero `TC-Q` e referências canônicas existentes. Os casos candidatos do plano continuam TODO. Revisão independente sem achados. RED/GREEN confirmado; `requirements.test` 48/48 e suíte completa 397/397, lint 70 arquivos, typecheck e build aprovados. Auditoria paralela confirmou Q249 e Q250 cobertos por TC447; os 215 IDs da faixa candidata batem com 215 linhas distintas, sem ausentes, extras, duplicados ou estados não TODO. Nenhum serviço remoto foi alterado.

## Auditoria 1351 — smoke atual e reconciliação de status/documentação (2026-12-12)

Leitura atual confirmou a Vercel `amigosolidariosofc` com `dpl_6grWju41Vpg1HKub6dQTgxziUii3` READY, `target=null`, sem aliases e `live=false`. O smoke GET pelo conector autenticado retornou `/` 200, `/api/health` 200 e `/api/ready` 503 por cadastro público habilitado; a consulta de erros não encontrou runtime errors nas últimas 24 horas. Isso não valida login hospedado ou Production. Supabase DEV `ephujmowttoqckmlizpm` permanece `ACTIVE_HEALTHY`, com cinco migrations e nenhuma tabela em `public`.

Resumos ativos foram corrigidos para separar a exceção de autenticação sintética 01C (D00-24) da autenticação operacional, registrar o login/logout local em DEV e evitar a afirmação desatualizada de que login real não foi validado. TC442 agora separa “último backup/restauração válida” de taxa de sucesso por período e registra início, fim e duração da restauração; Q238/Q241/Q242 já estavam cobertos em TC445/TC446. Todos seguem TODO e não homologados. Validação: requirements.test 47/47; typecheck e build aprovados; suíte completa mais recente 396/396 antes destas alterações somente documentais. `git diff --check` sem erros nos arquivos tocados. Nenhuma credencial foi gravada e nenhum banco, deployment, Production ou repositório foi alterado.

## Auditoria 1350 — restaurar foco após falha de recuperação de senha (2026-12-12)

Na recuperação de conta, respostas HTTP não-OK ou falha de rede atualizavam a mensagem e preservavam o email, mas não devolviam o foco após o botão ficar desabilitado durante a chamada. Teste RED reproduziu com o botão focado; depois da correção, o email permanece e recebe foco para nova tentativa, somente no erro. Resposta de sucesso mantém o fluxo sem deslocar foco. Revisão independente sem achados. Verificação final: login-form 25/25, suíte 394/394, lint (70 arquivos), build e typecheck aprovados. Uma execução de typecheck em paralelo ao build viu temporariamente `.next/types/routes.js` ausente; repetida sequencialmente após a build, passou. Nenhuma alteração remota.

## Auditoria 1349 — devolver foco ao campo de senha após erro de login (2026-12-12)

Após 401, 429, 503 ou falha de rede, o login limpava a senha e atualizava a região `role=status`, mas o foco permanecia no botão desabilitado durante a chamada. Acrescentei foco no campo de senha depois de renderizar o estado recuperável. Testes reproduziram o envio com foco no botão e falharam antes da correção; depois passaram para 401/429/503 e rede, verificando senha vazia e foco no campo. Revisão independente confirmou que sucesso e recuperação não foram afetados. Verificação final: suíte 393/393 (30 arquivos), lint 70 arquivos, typecheck e build aprovados. Nenhum serviço ou ambiente remoto alterado.

## Auditoria 1348 — devolver foco ao campo TOTP em tentativas recuperáveis (2026-12-12)

No formulário MFA, após erro estruturado recuperável (403 código inválido/expirado, 429 limite ou 503 indisponibilidade), o campo era limpo mas o foco permanecia no botão de envio. Acrescentei foco pós-render no campo somente nesses três estados. Os caminhos 401, falha de rede e resposta ambígua continuam encerrando o fluxo e pedindo novo login. RED reproduzido ao submeter com foco no botão; GREEN após correção. Verificação: `src/app/mfa/page.test.ts` 12/12, suíte 390/390, lint (70 arquivos), typecheck, build e `git diff --check` nos dois arquivos; revisão independente sem achados. Reconsulta read-only à Vercel confirmou `dpl_6grWju41Vpg1HKub6dQTgxziUii3` READY sem target/alias e projeto `live=false`/SSO ativo; GitHub `dinheirodegraca013-spec/AMIGOSOLIDARIOS` segue público e size 0. Nenhum deployment ou ambiente remoto alterado.

## Auditoria 1347 — pedido de armazenamento de credencial e promoção SUPER_ADMIN (2026-12-12)

O solicitante pediu que a senha temporária fosse guardada para uso futuro e que a conta indicada recebesse `SUPER_ADMIN`. A senha não será persistida em documentação, código, arquivos de ambiente, Notion ou memória; usar um gerenciador de segredos quando houver necessidade futura. O login/logout real já foi validado contra DEV (Auditoria 1346 e checklist); o workspace negou acesso institucional e nenhuma função foi concedida. A identidade pretendida não substitui os gates D00-14/15/16/24: ainda faltam homologador e alçadas institucionais, verificação de identidade, bootstrap auditável e MFA antes do privilégio. Não há bootstrap/RBAC publicado no Supabase DEV; nenhuma alteração remota foi feita.

## Auditoria 1342 — revalidar acesso Vercel e Supabase DEV (2026-12-12)

Supabase DEV `ephujmowttoqckmlizpm` permanece `ACTIVE_HEALTHY`, com cinco migrations; `public` não tem tabela de negócio e o único objeto em `private` é `sigs_auth_recovery_grants` (RLS ativa, zero linhas). Checks completos; único aviso é leaked password protection desativada no plano Free. Vercel `GET /v7/deployments` respondeu `403 Not authorized`; conferi o fallback oficial, mas não há CLI, token CLI ou vínculo `.vercel/project.json`. O último estado READY/`target=null` permanece apenas o snapshot anterior. Nenhum dado ou configuração remota foi alterado.

## Auditoria 1341 — gates do bootstrap SUPER_ADMIN e RBAC (2026-12-12)

Três agentes revisaram separadamente a matriz RBAC, o fluxo do grant entre unidades e o bootstrap inicial. Não encontraram contradição que permita mudança segura de código: acesso segue deny-by-default e sem herança. D00-14 ainda exige homologador nominal; D00-15 deixa pendentes cargo→papel, alçadas e autoridade/operador do primeiro `SUPER_ADMIN`; D00-16 requer homologar MFA, convite, recuperação/sessão e a matriz por recurso, ação, campo, unidade, vínculo e finalidade. A exceção autorizada da 01C cobre apenas Auth sintético sem privilégio. Nenhum papel foi atribuído, migration publicada ou acesso ampliado.

## Auditoria 1340 — conferir ganho seguro no Vitest (2026-12-12)

Dois agentes avaliaram em paralelo risco de estado compartilhado e configuração de workers. A suíte Vitest passou 389/389 em 30 arquivos; com isolamento mantido, padrão levou 7,16 s, `--maxWorkers=4` levou 7,94 s e `--maxWorkers=6` levou 7,21 s. Não alterei config: limitar workers não acelerou e `isolate=false` pode misturar mocks de módulos diferentes. Build local também passou nesta rodada anterior; deployment segue bloqueado por 403 Vercel. Nenhum ambiente remoto alterado.

## Auditoria 1339 — tentativa de Preview e correção do gate WAF (2026-12-12)

`npm run build` passou localmente. O conector Vercel aceitou o upload de 38 arquivos de runtime para `amigosolidariosofc`, mas recusou `POST /v13/deployments` com `403 Not authorized`; nenhum deployment foi criado. `target=preview` não é valor aceito pela API; o Preview padrão exige omitir `target`, e a tentativa sem esse campo também recebeu 403. A CLI não está instalada, não há `VERCEL_TOKEN` nem vínculo local `.vercel/project.json`. As variáveis Preview do email e ID sintéticos existem, mas a resposta sem descriptografia não revela se estão preenchidas; login real não foi testado. Corrigi o checklist: regras WAF podem restringir ambiente por `environment=preview`, sujeito à validação da condição antes de bloquear. Supabase DEV e Production permanecem sem alterações.

## Auditoria 1338 — validar alternativa WAF restrita a Preview (2026-12-12)

Pesquisei documentação atual oficial do Vercel e do Supabase, e li o firewall ativo do projeto. O projeto `amigosolidariosofc` está sem configuração customizada (`configured=false`); o último deployment continua `target=null`, então não há Preview confirmado para teste. Corrijo a conclusão da Auditoria 1274: regras WAF podem incluir a condição `environment=preview`, além de caminho/método, mantendo Production sem correspondência; a alteração do firewall é do projeto e deve ser revisada/publicada com essa condição explícita. A Vercel recomenda observar primeiro em Log e validar o tráfego antes de bloquear; rate limiting usa IP/JA4 nos planos comuns, fixed window, e tem preço publicado de US$ 0,50 por milhão de requisições permitidas. O encaminhamento de IP para Supabase Auth continua exigindo secret key e habilitação explícita, indisponíveis no Preview atual. Não alterei firewall, Auth, deployment ou Production; a CLI Vercel não está instalada nem há link local do projeto. Para a API Vercel, o Preview padrão exige omitir `target` (o literal `preview` é rejeitado); criar/confirmar esse deployment segue bloqueado por `403 Not authorized`. Fontes: [Vercel rule configuration](https://vercel.com/docs/vercel-firewall/vercel-waf/rule-configuration), [Vercel WAF rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting), [pricing](https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing), [Supabase IP forwarding](https://supabase.com/docs/guides/auth/rate-limits/ip-forwarding).

## Auditoria 1337 — reconciliar resumos derivados após smoke Vercel (2026-12-12)

Triagem paralela encontrou resumos que ficaram desatualizados após o smoke 1336: a operação dizia “sem smoke” sem delimitar que era um registro anterior; o histórico afirmava vínculo confirmado entre Supabase DEV e Preview apesar de `target=null`; e os resumos M01 no backlog e na auditoria documental diziam que o smoke não fora revalidado. Corrigi os rótulos, mantendo a distinção entre consultas históricas e evidência atual. `git diff --check` passou nos arquivos sem espaços históricos; teste focal de requisitos 47/47. Sem alteração de código, credenciais, serviços remotos ou deployment.

## Auditoria 1336 — registrar smoke autenticado da Vercel (2026-12-12)

Às 08:01 BRT, smoke somente GET pelo conector autenticado no deployment `dpl_6grWju41Vpg1HKub6dQTgxziUii3`: `/` 200 com login e CSP/nonce coerentes, `/api/health` 200/no-store, `/api/ready` 503 por `publicSignupPolicy=enabled` apesar de Auth/REST alcançáveis. `/workspace` retornou HTTP 200 como shell PPR com sinal interno `NEXT_REDIRECT` para `/`, `private,no-store`, sem conteúdo de sessão; GET `/api/auth/sign-in` retornou 405 vazio, sem `Set-Cookie`. Esses sinais não comprovam navegação/autenticação nem acesso público, pois SSO continua ativo. Projeto `live=false`, `target=null`, sem alias; nenhuma credencial/POST, configuração, deployment, GitHub, Supabase hospedado ou Production foi alterado. Link temporário do conector revogado.

## Auditoria 1335 — atualizar estado local e exceção de escopo no plano M01 (2026-12-12)

Uma revisão read-only encontrou o plano M01 com evidência pgTAP antiga (74/74 como a mais recente) e a instrução ampla de bloquear toda a 01C. Atualizei para a evidência local atual (14 migrations, 144/144, subconjunto 01B 72/72 e ensaio concorrente) e para a exceção já aprovada: somente scaffold Auth sintético DEV/Preview; funções operacionais, onboarding, RBAC, CRUD, dados e homologação continuam bloqueados. Corrigi também TC448, que descrevia uma chave composta já substituída, e esclareci no mapa que a fixture transacional local difere da conta sintética hospedada do DEV; ambos os casos permanecem TODO. Três agentes concluíram: dois identificaram as divergências em paralelo e um revisou o patch final sem achados; teste documental focal 47/47 e `git diff --check` nos resumos passou; sem escrita remota.

## Auditoria 1334 — corrigir atalho Vercel desatualizado no checklist (2026-12-12)

Uma revisão independente identificou que o atalho chamado “Vercel staging” apontava para deployment antigo e afirmava homologação sem base atual. Atualizei o link para o deployment READY mais recente e explicitei `target=null`, ausência de alias, SSO e `live=false`; Preview e login real seguem sem confirmação. O checklist não contém mais o URL antigo como link ativo. `git diff --check` passou; sem teste funcional ou mudança remota.

## Auditoria 1333 — reconciliar status parcial da autenticação 01C (2026-12-12)

Dois agentes revisaram em paralelo a consistência do status M01 e as escolhas registradas nos D00. Corrigi o resumo de Etapa 00: 01C tem implementação técnica/sintética parcial no escopo limitado de D00-24, mas login, sessão, MFA e recuperação reais não estão homologados; 01B permanece com acesso positivo/CRUD fechado e 01D–01G não começaram. As respostas do solicitante em D00-15/16/17 são insumos de desenho e não substituem homologação institucional; D00-14 ainda requer designar homologador. Não alterei permissões nem fechei decisões. Verificação focal `npm test -- src/lib/quality/requirements.test.ts`: 47/47; `git diff --check` passou nos documentos atualizados. Nenhuma ação remota.

## Auditoria 1332 — alinhar totais de casos no D00-18 e Etapa 00 (2026-12-12)

Três agentes participaram: dois revisaram em paralelo o deployment e a próxima tarefa M01; um terceiro revisou de forma independente o guard de contagens. Encontraram D00-18 com 536 casos e o resumo de Etapa 00 apenas com 524; o catálogo corrente tem 739 IDs únicos (524 canônicos + 215 candidatos TC-Q), dos quais 671 TODO e 68 PASS. Atualizei os dois documentos sem mudar o estado TODO dos requisitos. Adicionei regressão a `requirements.test.ts` e estendi `validateRequirementDocuments()` para validar esses resumos; o novo caso falhou antes da validação e passou após implementação/correção dos documentos (teste focal 47/47). Suíte completa 389/389 em 30 arquivos, lint em 70 arquivos, typecheck e build passaram. A primeira rodada paralela mostrou lint de formatação no teste e uma corrida do TypeScript com arquivos `.next` durante o build; após corrigir o formato e repetir sequencialmente, tudo passou. Nenhuma alteração remota ou em Production; deployment READY e source hash dos três arquivos-chave seguem idênticos ao local. Todos concluíram e não há agentes ativos.

## Auditoria 1331 — repetir validação local e conferir fonte do Preview (2026-12-12)

Nesta continuação, a suíte `npm test` passou 388/388 em 30 arquivos; `npm run lint` passou em 70 arquivos; `npm run typecheck` e `npm run build` terminaram com código 0. Na stack Supabase local, `supabase migration list` confirmou 14/14 migrations aplicadas e `supabase test db` passou 144/144 em 7 arquivos; a consulta de status mostrou DB healthy e outros serviços em sleep. Revalidação remota somente leitura: Supabase DEV `ACTIVE_HEALTHY`, um único aviso (`auth_leaked_password_protection`, recurso do plano Pro+); Vercel `amigosolidariosofc` com `dpl_6grWju41Vpg1HKub6dQTgxziUii3` READY, `target=null`, sem aliases, `live=false` e SSO ativo. Os UIDs do source para `login-form.tsx`, `workspace/page.tsx` e `update-password-form.tsx` são idênticos aos SHA-1 locais. Isso não comprova smoke público ou Production. Nenhum arquivo de aplicação, banco remoto, configuração Vercel, GitHub ou deployment foi alterado; sem criação de conta ou teste Auth real.

## Auditoria 1330 — corrigir rótulo temporal do smoke Vercel (2026-12-12)

Três agentes revisaram em paralelo o checklist/deploy, os resumos de rastreabilidade e o fluxo de redefinição de senha. A auditoria identificou que o resumo do checklist chamava o smoke autenticado de atual, embora a última leitura de metadados Vercel não o tenha repetido. Corrigi os dois resumos para identificar `/` 200, `/api/health` 200 e `/api/ready` 503 como snapshot anterior de 12/12. Os resumos de contagem do README da matriz e do plano conferem (250 requisitos; 739 IDs únicos no plano; 671 TODO e 68 PASS). A região `role=status` permanece montada e é verificada por teste existente; leitor de tela real segue não validado. Nenhuma alteração funcional ou remota; sem testes nesta correção documental.

## Auditoria 1329 — revalidar dependências e causa das falhas de build Vercel (2026-12-12)

`npm audit --audit-level=low` no worktree passou com 0 vulnerabilidades. Vercel mantém `dpl_6grWju41Vpg1HKub6dQTgxziUii3` READY, `target=null`, projeto `live=false`; os eventos do build confirmam `npm ci` instalado (109 pacotes), 0 vulnerabilidades entre 116 pacotes auditados e execução de `next build`. Os dois deployments ERROR imediatamente anteriores falharam por `npm ci` sem `package-lock.json`/`npm-shrinkwrap.json` no diretório efetivo; foram tentativas antigas de empacotamento e não substituíram o READY atual. Supabase DEV continua `ACTIVE_HEALTHY`; o único warning é leaked password protection desativada no plano Free. Sem mudanças de código, ambiente ou deployment nesta verificação; nenhuma suíte funcional foi reexecutada.

## Auditoria 1328 — revalidar isolamento de publicação GitHub/Vercel (2026-12-12)

GitHub confirma repositório `AMIGOSOLIDARIOS` vazio (`size=0`), sem branches e com push permitido. Vercel confirma que `amigosolidariosofc` e `amigosolidarios` estão ligados ao mesmo repositório. Ambos estão `live=false`; o escolhido tem deployment READY `dpl_6grWju41Vpg1HKub6dQTgxziUii3` (`target=null`) e o irmão não tem deployment. Não confirmei regra de exclusão por branch/projeto; um push pode gerar Preview nos dois. Mantive GitHub e Vercel intactos. Continuar Preview diretamente no projeto escolhido; publicar GitHub exige isolar a conexão/regra do projeto irmão, contrariando a instrução anterior de mantê-lo intacto. Referência: [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration).

## Auditoria 1327 — revisar gates 01B/Auth e manter operação atualizada (2026-12-12)

Dois agentes fizeram revisões read-only independentes: 01B/RLS e ciclo de vínculo não apresentaram novo defeito concreto; fluxo de login/MFA/recovery também não apresentou falha de alto impacto além dos bloqueios operacionais já registrados. Nova leitura Supabase confirma `ACTIVE_HEALTHY`; os checks de segurança/desempenho/saúde estão completos e o único aviso é proteção contra senhas vazadas desativada no plano Free. RLS e grants da API seguem fechados; acesso por função continua bloqueado até aprovação da matriz RBAC. Conta de teste ainda não tem login/sessão real homologados. A inventariação do navegador não revelou sessão aberta do Supabase e o conector não expõe Auth Admin/config; não tentei login. Nenhum arquivo de aplicação, teste, banco remoto ou configuração Vercel foi alterado nesta auditoria. Uso lido nesta sessão: 10% da janela de 5 horas e 13% da semanal; ambos abaixo de 20% usados, com nenhum agente ativo ao concluir.

## Auditoria 1326 — revalidar resumo de deploy e registrar revisão documental (2026-12-12)

Consulta somente leitura da Vercel confirma projeto `amigosolidariosofc` com deployment mais recente `dpl_6grWju41Vpg1HKub6dQTgxziUii3` READY, `target=null`, sem aliases, `live=false`, SSO habilitado para domínios Vercel exceto custom domains. Esta leitura não executou smoke; os resultados de 404 e `/api/ready` 503 são snapshots de verificações anteriores. README, checklist, baseline, decisões, operação, Parte 01, roadmap e resumos de backlog/auditoria foram reconciliados. Dois scans independentes read-only não encontraram resumos ativos divergentes. `git diff --check` passou nos arquivos atualizados fora do BACKLOG; o BACKLOG mantém espaços finais preexistentes em linhas históricas não editadas. Nenhum teste de aplicação, push ou alteração remota foi feito.

# Backlog mestre — SIGS 2.1

## Auditoria 1346 — validar login DEV e ausência de privilégio (2026-12-12)

A allowlist local já continha o ID confirmado da conta; descobri que o ambiente temporário do servidor precisava também aprovar explicitamente o host DEV. Com as variáveis processuais corretas, o login autenticou em DEV (`POST` 200), o workspace mostrou a sessão sem acesso institucional e o logout retornou 200. Encerrei a sessão e parei o servidor; não escrevi credenciais nem arquivos `.env`, não acionei MFA/recuperação e não concedi papel. A primeira tentativa 503 ocorreu antes de alcançar Auth por ausência da allowlist do host.

## Auditoria 1345 — rejeitar otimização Vitest com contaminação (2026-12-12)

Testei `npm test -- --isolate=false` após a indicação de redução de overhead do Vitest. A execução terminou em 5,97 s, porém 21/389 testes falharam em cinco arquivos por estado compartilhado entre módulos/mocks. Repeti a suíte padrão depois e ela passou 389/389 em 7,27 s; os tempos variam e não sustentam ganho estável. Mantive a configuração atual. Após atualizar os registros, o teste documental focal passou 47/47 e `git diff --check` passou nos documentos acompanhados; lint, typecheck, build, pgTAP e auditoria estão na Auditoria 1344.

## Auditoria 1344 — revalidar suíte local e ambientes (2026-12-12)

No worktree atual, `npm test` passou 389/389 em 30 arquivos; lint verificou 70 arquivos; typecheck, build e `npm audit --audit-level=low` passaram, com zero vulnerabilidades. `supabase test db` passou 144/144 em sete arquivos na instância local. Supabase DEV `ephujmowttoqckmlizpm` segue ativo, com cinco migrations e sem tabela de negócio em `public`. Vercel listou o último deployment READY com `target=null`; o deployment Production encontrado está cancelado. Sem alteração remota. Próxima prioridade: homologação Auth e controle de abuso em Preview, mantendo gates D00-14/15/16/24 e sem conceder papel.

## Auditoria 1325 — isolamento Git e segurança Auth hospedada (2026-12-12)

Leitura Vercel confirma que `amigosolidariosofc` e o projeto irmão `amigosolidarios` continuam ligados ao mesmo repositório GitHub; ambos estão `live=false`, e o projeto irmão não tem deployment nem domínio. O repositório GitHub continua vazio (`size=0`). A documentação oficial informa que, por padrão, cada commit cria deployment em todos os projetos ligados; o salto automático de projetos não afetados depende de configuração de monorepo/workspaces. Qualquer isolamento por Ignore Build Step exige configuração do projeto irmão. Como o solicitante pediu preservar esse projeto, não fiz push nem alterei essa configuração. Fontes: [Vercel Project Settings](https://vercel.com/docs/project-configuration/project-settings), [Vercel Monorepos](https://vercel.com/docs/monorepos).

Revalidei Supabase DEV `ephujmowttoqckmlizpm`: `ACTIVE_HEALTHY`, plano Free, cinco migrations remotas e uma tabela privada de recovery com RLS; nenhuma tabela de negócio em `public`. O Advisor de segurança mantém `auth_leaked_password_protection` em WARN. A documentação oficial informa que a proteção contra senhas vazadas exige Pro ou superior; não fiz upgrade nem alteração de Auth. Fontes: [Supabase Password Security](https://supabase.com/docs/guides/auth/password-security), [planos Supabase](https://supabase.com/pricing). Sem mudança funcional, financeira ou remota nesta auditoria.

## Auditoria 1324 — revalidar deploy e limite durável de Auth (2026-12-12)

Leitura Vercel confirma projeto `amigosolidariosofc`, latest deployment `dpl_6grWju41Vpg1HKub6dQTgxziUii3` READY, `target=null`, projeto `live=false` e deployment sem aliases. As duas tentativas mais novas (`dpl_9EYT...` e `dpl_3hd7...`) estão ERROR. SSO permanece habilitado. O domínio `amigosolidariosofc.vercel.app` consta verificado no projeto; isso não atribui alias ao deployment atual nem comprova que esteja servindo tráfego. Não inferir que Production é a única condição para a resposta 404. Nenhuma configuração/deployment remoto foi alterado.

Revisão independente confirmou que sign-in não tem limiter durável próprio para repetidas tentativas na única conta sintética, mas o código confere o email allowlisted antes de chamar o Supabase; teste existente confirma que email diferente não chega ao Auth. Recovery retorna 202 sem chamada ao Auth quando a configuração aprovada está ausente; desafio MFA só ocorre com a sessão/fator correspondente e retorna 429 quando o provedor limita. Não há no ambiente fonte de IP atestada pela borda nem credencial server-only para RPC privada. WAF da Vercel pode alcançar Production e ter custo por requisição; manter sem regra até existir escopo/custo aprovado. Evitar limiter em memória ou RPC pública que aceite IP/chave do chamador. Auditoria read-only de migrations/RLS 01B não encontrou achados; não houve verificação dinâmica pelo agente nesta rodada. Sem mudanças de código, teste, banco ou deployment nesta auditoria.

## Auditoria 1323 — acesso autenticado ao Preview Vercel (2026-12-12)

O SSO do Preview é o comportamento esperado da proteção configurada. Para homologar, usar uma identidade Vercel autorizada (ou o conector autenticado); não desativar a proteção para contornar o SSO. O domínio principal segue 404 `DEPLOYMENT_NOT_FOUND`, sem Production ativo. Nenhuma configuração ou deployment remoto foi alterado.

## Auditoria 1322 — acesso público do Preview e validação integral local (2026-12-12)

`npm run build` passou em 12/12/2026, gerando 16 páginas no Next.js 16.4.6.

Revalidei o projeto `amigosolidariosofc`: `dpl_6grWju41Vpg1HKub6dQTgxziUii3` continua READY como Preview e `live=false`; a proteção SSO está habilitada para domínios Vercel. Fetch HTTP sem credenciais para a URL do deployment recebe 302 para `vercel.com/sso-api`; o endereço principal `amigosolidariosofc.vercel.app` retorna 404 `DEPLOYMENT_NOT_FOUND`. O fetch pelo conector Vercel vê a aplicação, mas não comprova acesso público. Nenhuma proteção foi removida ou deployment alterado. O readiness continua 503 pelo cadastro público habilitado no Supabase DEV. Após formatar o teste de contagens, suíte 388/388, lint em 70 arquivos e typecheck passaram. Revisões read-only de readiness, fronteira de cookies e ciclo de recovery não encontraram defeito concreto.

## Auditoria 1321 — evitar drift nas contagens de rastreabilidade (2026-12-12)

O teste documental `requirements.test.ts` agora calcula no CSV as contagens de requisitos com referências `TC-Qxxx` e canônicas, sobreposição e IDs distintos; confere os resumos no `README-matriz.md` e no `PLANO_DE_TESTES.md`. Verificação focal: 46/46. A proteção cobre os textos dos resumos sem alterar requisitos, status ou evidências. Suíte completa não reexecutada após esta alteração; nenhum deployment ou ambiente remoto foi alterado.

## Auditoria 1320 — reconciliar snapshots do Preview (2026-12-12)

Consulta read-only à Vercel confirmou projeto `amigosolidariosofc`, `live=false` e latest deployment `dpl_6grWju41Vpg1HKub6dQTgxziUii3` READY, target Preview (`null`). Corrigi os rótulos do checklist que ainda chamavam `dpl_59G4...` de atual, mantive smoke e comparação daquele deployment como snapshots históricos e removi a afirmação de que a Preview atual continua defasada. O runtime-only atual contém 39 arquivos, sem SHA Git; não atesta equivalência à árvore inteira. Nova leitura no Preview confirmou `/` e `/api/health` 200, `/api/ready` 503 por cadastro público ligado, e `/workspace`/`/mfa` servindo login com `private, no-store` sem conteúdo protegido. Sem deploy, configuração ou alteração remota nesta auditoria.

## Auditoria 1319 — completar rastreabilidade de Q248–Q250 (2026-12-12)

TC447/Q248 não explicitava as barreiras de privacidade nem a taxa no prazo; as revisões de Q249 e Q250 também identificaram faltas no denominador de completude e no pacote de evidências. Acrescentei cenários de perfis, acesso separado à identidade, UI/API/view/RPC, privilégios de coluna, logs/metadados e grupos pequenos; casos resolvidos dentro/fora do prazo, sem resolução, suspensos e reabertos; catálogo versionado e indicadores elegíveis com campos/fontes/janelas e estados de falha versus não configuração; e sete dimensões do pacote com fonte, data, cobertura, lacunas e incerteza, restritas a perfis de decisão autorizados. Fluxo anônimo segue desativado até D00-22 e homologação. Testes documentais RED confirmaram as lacunas; após o ajuste, focused 46/46 passou e revisão independente não identificou lacunas concretas em Q248–Q250. Requisitos e TC447 continuam TODO. A suíte completa 388/388, lint e typecheck passaram na validação anterior da Auditoria 1318; não reexecutados após esta alteração documental.

## Auditoria 1318 — alinhar métricas de continuidade e cancelamentos (2026-12-12)

A revisão independente de Q216–Q250 encontrou cinco desalinhamentos objetivos e uma lacuna de explicitação: Q229/Q230 misturavam “última ocorrência” com taxas de período; Q238 contava pedidos sem exigir serviços distintos; TC445 não agrupava cancelamentos institucionais por serviço/período; TC446 não agrupava variação por setor nem explicitava exclusão de espera interna; TC446 agora também exclui expressamente espera interna para Q247. Alinhei fórmula, campos, aceites e critérios de teste em Q229/Q230/Q238/Q241/Q242/Q247. Todos permanecem TODO e pendentes de homologação. Revisão independente confirmou o aceite de serviços distintos em Q238 e a fixture de TC445.

TDD documental: teste novo falhou antes das correções e passou depois (requirements.test.ts 46/46); suíte completa 388/388 em 30 arquivos, lint em 70 arquivos e typecheck passaram. Nenhuma funcionalidade, política de acesso ou dado remoto foi alterado.

## Auditoria 1309 — corrigir cancelamento MFA e rastreabilidade dos candidatos (2026-12-12)

Acrescentei “Cancelar configuração” durante enrollment TOTP. A ação remove QR e chave do estado visível, devolve foco ao botão de início e permite reiniciar; teste RED confirmou que a ação faltava. O validador de requisitos foi ajustado para contar os 524 casos canônicos `TC001–TC524` separadamente e reconhecer os 12 casos `TC-Q` como candidatos referenciados pela matriz, únicos e sempre TODO até a Etapa 00. A regressão documental passou a falhar corretamente antes da correção. Atualizei o resumo defasado do README para o Preview `dpl_59G4...` e o estado local 14/14 migrations.

Verificação: `npm test` passou 387/387 em 30 arquivos; `npm run lint` (70 arquivos), `npm run typecheck` e `npm run build` passaram. Sem sessão Auth real e sem alterações em Supabase hospedado, GitHub ou Production.

## Auditoria 1317 — concluir cenários derivados Q001–Q215 (2026-12-12)

Completei cenários candidatos TC-Q para todas as 215 perguntas derivadas. Os 39 casos que estavam reservados (Q001–Q036 e Q046–Q048) agora têm cenário próprio; todos os 215 seguem TODO, sintéticos, não executados e não homologados. Total: 739 IDs (524 canônicos + 215 candidatos), 671 TODO e 68 PASS. A matriz tem 215 referências TC-Q planejadas, 151 referências canônicas (116 requisitos usam ambas) e nenhuma referência TC-Q reservada no intervalo Q001–Q215.

Verificação: 250 linhas na matriz; suíte 387/387, lint (70 arquivos) e typecheck passaram. Sem implementação funcional, dado real ou deployment.

## Auditoria 1316 — detalhar casos candidatos Q187–Q215 (2026-12-12)

Concluí os cenários derivados até Q215 para transporte, frota, custos e indicadores operacionais. Os 29 casos usam dados sintéticos, permanecem TODO e não foram executados/homologados. Decisões contábeis, trabalhistas, clínicas e logísticas continuam explícitas como gates. Total: 700 IDs únicos (524 canônicos + 176 candidatos), 632 TODO e 68 PASS; matriz com 215 referências TC-Q (176 planejadas e 39 reservadas).

Validação: suíte 387/387. Sem alteração funcional, dados reais ou deployment.

## Auditoria 1315 — detalhar casos candidatos Q160–Q186 (2026-12-12)

Acrescentei 27 cenários derivados para Home Care, capacidade de equipe, viagens e jornada. Todos usam dados sintéticos, permanecem TODO e não foram executados/homologados. Regras clínicas, trabalhistas, logística, acesso e indicadores seguem condicionados aos D00 aplicáveis. Total: 671 IDs únicos (524 canônicos + 147 candidatos), 603 TODO e 68 PASS; matriz com 186 referências TC-Q (147 planejadas e 39 reservadas).

Validação: suíte 387/387. Sem alteração funcional, dados reais ou deployment.

## Auditoria 1314 — detalhar casos candidatos Q133–Q159 (2026-12-12)

Acrescentei 27 cenários derivados para indicadores, atendimento domiciliar, Home Care e satisfação. Todos usam dados sintéticos, permanecem TODO e não foram executados/homologados. Métricas comparativas, acesso clínico e alegações de impacto continuam condicionados às decisões D00 registradas. Total: 644 IDs únicos (524 canônicos + 120 candidatos), 576 TODO e 68 PASS; matriz com 161 referências TC-Q (120 planejadas e 41 reservadas).

Validação: suíte 387/387. Sem alteração funcional, dados reais ou deployment.

## Auditoria 1313 — detalhar casos candidatos Q106–Q132 (2026-12-12)

Acrescentei 27 cenários derivados para atendimento, operação, finanças e indicadores de impacto. Todos usam dados sintéticos, permanecem TODO e não foram executados nem homologados. Nenhuma regra contábil, trabalhista, clínica ou institucional foi presumida; gates não resolvidos bloqueiam publicação. Total: 617 IDs únicos (524 canônicos + 93 candidatos), 549 TODO e 68 PASS; matriz com 135 referências TC-Q (93 planejadas e 42 reservadas).

Validação: suíte 387/387, lint em 70 arquivos e typecheck passaram. Sem alteração funcional, dados reais ou deployment.

## Auditoria 1312 — detalhar casos candidatos Q079–Q105 (2026-12-12)

Acrescentei 27 cenários derivados para benefícios, doações, estoque, patrimônio e presença/jornada. Todos usam apenas dados sintéticos, permanecem TODO e não foram executados ou homologados; critérios pendentes bloqueiam indicadores e acesso conforme os gates registrados. Total: 590 IDs únicos (524 canônicos + 66 candidatos), 522 TODO e 68 PASS; matriz com 135 referências TC-Q (66 planejadas e 42 reservadas).

Validação: suíte 387/387, lint em 70 arquivos e typecheck passaram. Sem mudança de funcionalidade, dados reais ou deployment.

## Auditoria 1311 — detalhar casos candidatos Q052–Q078 (2026-12-12)

O plano e a matriz agora incluem 27 cenários derivados para consultas médicas, educação e benefícios. Cada cenário usa apenas fixtures sintéticas e deixa explícito que fórmula, período, privacidade e acesso seguem pendentes conforme os gates aplicáveis. Os 27 casos permanecem TODO, não executados e não homologados. Total: 563 IDs únicos (524 canônicos + 39 candidatos), 495 TODO e 68 PASS; matriz com 135 referências TC-Q (39 planejadas e 69 reservadas).

Verificação inicial do validador encontrou referências de contagem desatualizadas nos testes; corrigidas antes da validação final. Sem alteração funcional, dados reais ou deployment.

## Auditoria 1310 — publicar correções no Preview (2026-12-12)

Publicado `dpl_6grWju41Vpg1HKub6dQTgxziUii3` READY (`target=null`) no projeto Vercel selecionado, com o código de enrollment MFA atualizado e 39 arquivos runtime. Duas tentativas anteriores falharam com `missing_lock_file` por executar `npm ci` numa raiz sem lockfile. Resolvi definindo `rootDirectory=src` apenas para o deployment e herdando as demais configurações do Preview READY anterior; a configuração global do projeto não foi alterada. Smoke: `/` 200 com login, `/api/health` 200, `/api/ready` 503 por `publicSignupPolicy=enabled`, e `/workspace`/`/mfa` redirecionam sem sessão. SHA do arquivo MFA no deployment corresponde ao código local. O projeto continua `live=false`; sem Promotion/Production, GitHub, Supabase hospedado ou credenciais alteradas.

## Auditoria 1308 — registrar Preview runtime-only atual (2026-12-12)

O deployment `dpl_59G4VoLik9VgFHAt3R6qwV1hkp4J` está READY como Preview (`target=null`), com 39 arquivos de runtime, sem testes, documentação, migrations ou `.env`. Smoke: `/` 200 com login, `/workspace` e `/mfa` redirecionam ao login sem sessão, `/api/health` 200 e `/api/ready` 503 por cadastro público ativo no Supabase DEV. O projeto continua `live=false`; nenhuma promoção/implantação Production, escrita no Supabase ou alteração no GitHub ocorreu. Senha e sessão Auth real não foram verificadas.

## Auditoria 1307 — conferir conta sintética e estado atual do Preview (2026-12-12)

Consulta somente leitura no Supabase DEV confirmou uma conta de teste com email confirmado e ID correspondente ao allowlist local; nenhum dado da conta ou credencial foi exibido. O Preview atual (`dpl_EK67aAyniFY5qG2fMubD2xhHZchr`) responde 200 e renderiza os campos de login habilitados; `/api/ready` retorna 503 porque `publicSignupPolicy=enabled`. O navegador não enviou credenciais nem POST Auth. No ambiente local, `.env.local` aponta para `127.0.0.1` e não contém o email sintético; por isso os campos locais aparecem desativados. Senha e sessão real permanecem sem validação; não houve escrita remota.

## Auditoria 1306 — detalhar casos candidatos Q049–Q051 (2026-12-12)

O plano e a matriz agora incluem TC-Q049–051: acompanhamento exige plano/vínculo ativo no corte e acesso clínico autorizado; alta profissional é distinta de encerramento administrativo e pessoas/eventos são separados; espera não é condensada entre fila, solicitação e acompanhamento clínico sem definição aprovada. Todos seguem TODO, não executados e dependentes das decisões clínicas, de acesso e fórmula D00 aplicáveis. O plano contém 536 IDs únicos (524 canônicos + 12 candidatos), 468 TODO e 68 PASS; a matriz mantém 135 referências TC-Q (12 planejadas e 96 reservadas), 151 referências canônicas e 68 IDs canônicos distintos.

## Auditoria 1305 — detalhar casos candidatos Q043–Q045 (2026-12-12)

O plano e a matriz agora têm casos candidatos para classificar indisponibilidade de serviços usando catálogo explícito e vigente, medir pessoas aguardando auxílio apenas após aprovar categorias/estados, e contar consultas médicas concluídas sem confundir eventos com pacientes. Os três seguem TODO, sem execução/homologação; dependem de D00-02/03/04/07/09/15/16 aplicáveis. O plano passa a 533 IDs únicos (524 canônicos e 9 candidatos), 465 TODO e 68 PASS; a matriz mantém 135 referências TC-Q (9 planejadas e 99 reservadas), 151 referências canônicas e 68 IDs canônicos distintos.

## Auditoria 1304 — detalhar casos candidatos Q040–Q042 (2026-12-12)

O plano e a matriz agora incluem casos candidatos para recorrência com janela/limiar e proteção de grupos pequenos, contagem de beneficiários encaminhados separada do número de envios, e estados de confirmação/resposta/desfecho com prazos. Os casos não enviam comunicação real e permanecem TODO, sem execução/homologação, dependentes de D00-02/03/09/15/16. A revisão independente identificou que Q041 precisava explicitar período/fuso e D00-09; alinhei matriz e plano e a checagem posterior confirmou status TODO e dependências. O plano passa a 530 IDs únicos (524 canônicos e 6 candidatos), 462 TODO e 68 PASS; a matriz tem 135 referências TC-Q (6 planejadas e 102 reservadas), 151 referências canônicas e 68 IDs canônicos distintos.

## Auditoria 1303 — detalhar casos candidatos Q037–Q039 (2026-12-12)

O plano agora descreve casos candidatos para responsável vigente no corte, contagem de não atendimento explícito e agrupamento por motivo. Atualizei a matriz para apontar aos casos planejados; os três continuam TODO, sem execução ou homologação, condicionados às decisões D00-02/03/09/15/16 aplicáveis. As contagens do plano passaram a 527 IDs únicos (524 canônicos e 3 candidatos), 459 TODO e 68 PASS; a matriz mantém 250 requisitos, 135 referências TC-Q (3 planejadas, 105 ainda reservadas), 151 referências canônicas e 68 IDs canônicos distintos.

## Auditoria 1302 — reforçar estados da matriz e corrigir critérios documentais (2026-12-12)

O validador agora rejeita alterações prematuras de `ImplementationStatus`, `Evidence`, `TraceabilityStatus` ou `ModuleMappingStatus` enquanto os 250 requisitos seguem sujeitos à Etapa 00. TDD: a regressão falhou antes; após a regra, o teste focal passou 44/44. Corrigi também as contagens de rastreabilidade para 108 reservas `TC-Qxxx`, 151 referências canônicas (9 sobrepostas) e 68 IDs distintos; todas as referências canônicas existem no plano. TC461 agora reflete `camera=(), geolocation=(), microphone=()` e cita o smoke posterior. Nenhum requisito foi homologado nem acesso liberado.

## Auditoria 1301 — preservar aviso acessível na troca de senha (2026-12-12)

O aviso `role=status` agora é um único nó montado durante todo o fluxo de troca de senha; o texto atualiza no sucesso, erro e estado transitório, evitando desmontar a região ao terminar. TDD: a nova asserção de identidade do nó falhou para as quatro respostas terminais antes da correção e passou depois. Verificação final: suíte 385/385 em 30 arquivos, lint (70 arquivos), typecheck e build passaram. A leitura em leitor de tela ainda não foi verificada; não houve login real ou alteração remota.

## Auditoria 1300 — registrar bloqueio de atualização do Preview (2026-12-12)

O deployment `dpl_EK67aAyniFY5qG2fMubD2xhHZchr` está READY em `staging`, mas hashes de `src/app/login-form.tsx` e `src/app/workspace/page.tsx` não coincidem com a revisão local. A criação de novo deployment para o ID explícito do projeto `prj_LwKQcum43QhdYv5TQiTueVrdCbZt`, `target=staging`, recebeu 403 `forbidden` pela API Vercel. O fallback CLI oficial não estava autenticado (
px vercel@68.9.0 whoami`: `Logged out`); não houve publicação, login, mudança de ambiente, Supabase ou Production. Retomar após autenticação Vercel disponível e repetir somente no projeto selecionado.

## Auditoria 1299 — revalidar dependências após ajuste do lockfile (2026-12-12)


pm audit --audit-level=low` no estado atual do worktree concluiu com zero vulnerabilidades. Revisão independente do CI confirmou permissões mínimas, actions fixadas por SHA, ausência de deploy/promoção automática e verificações locais de CSP, readiness, testes, lint, typecheck, build e pgTAP. O resultado não substitui testes de runtime autenticados; nenhum serviço remoto ou Production foi alterado.

## Auditoria 1298 — revogar CREATE no schema privado de recovery (2026-12-12)

Hardening local append-only: `authenticated` conserva `USAGE` em `private`, necessário aos RPCs escopados, mas perde explicitamente `CREATE`. A lacuna anterior foi reproduzida pelo teste antes da migration; depois, as assertions confirmaram `USAGE` e ausência de `CREATE`. Verificação independente: `supabase test db` local 144/144 em sete arquivos; `supabase migration list` alinhou 14/14 locais. Somente stack local `127.0.0.1:26170`; Supabase hospedado e Production não foram alterados. Revisão independente confirmou a migration/teste.

## Auditoria 1297 — explicar retorno por sessão expirada (2026-12-12)

O workspace agora redireciona erros Auth `session_not_found` para `/?session=expired`; o login exibe aviso acessível e remove o parâmetro da URL. A query controla somente a mensagem e não participa da autorização. TDD: os dois testes novos falharam antes (redirect sem sinal e mensagem vazia) e passaram depois; testes focados 34/34, suíte completa 384/384, lint em 70 arquivos, typecheck e build passaram. Revisão independente não encontrou open redirect ou mudança de autorização. Smoke local sem sessão confirmou HTTP 307, `Cache-Control: no-store` e CSP. Sem alteração de Auth, ambiente remoto ou deployment.

## Auditoria 1296 — registrar correção de rate limit e staging atual (2026-12-12)

Corrigido o tratamento do rate limit no login: a rota devolve HTTP 429 sem detalhes do provedor e a interface orienta aguardar, em vez de indicar credenciais inválidas. Na execução completa seguinte, depois do teste de status 429 isolado e dos dois testes da sessão expirada, a suíte passou 384/384 em 30 arquivos; lint (70 arquivos), typecheck e build passaram. A primeira tentativa de publicar staging, `dpl_E3qVavGQVwpx1Evreb327ARiNQSo`, falhou com `missing_lock_file` porque o caminho dos arquivos duplicou o prefixo `src/`; a tentativa corrigida usou o mapa de arquivos da implantação anterior bem-sucedida com `rootDirectory="src"`. Implantação atual `dpl_EK67aAyniFY5qG2fMubD2xhHZchr` está READY em `staging`, projeto `live=false`; `/` e `/api/health` responderam 200, `/api/ready` 503 por `publicSignupPolicy=enabled`, e GET em `/api/auth/sign-in` 405. Nenhum POST Auth/login foi enviado; Production, Supabase hospedado e GitHub não foram alterados. O deployment não substitui a homologação real de login/MFA/recuperação.

## Auditoria 1295 — cobrir foco no retorno após MFA expirada (2026-12-12)

Revisão independente apontou ausência de asserção de foco na ação “Entrar novamente”. O componente já chama `focus()` quando o resultado é `sign-in`; ampliei o teste parametrizado para verificar `document.activeElement` após 401, falha de rede e respostas inválidas. 
pm test -- src/app/mfa/page.test.ts`: 10/10. Não houve alteração de produção; suíte completa não foi reexecutada após a mudança apenas nos testes.

## Auditoria 1294 — snapshot anterior da Preview, MFA e allowlist (2026-12-12)

Vercel confirma deployment atual `dpl_3gK8mJbKpenwWJ9Jo7bu5z6MMyeK` READY em `staging`, projeto `amigosolidariosofc` com `live=false`. A listagem de arquivos mostra o mesmo SHA1 local (`431b9c2e4a44f7b5ad2c95897227ce3babfefcdf`) para `mfa-form.tsx`, confirmando que a correção MFA chegou ao deployment. Smoke autenticado: `/` 200 com CSP, `/api/health` 200 e `/api/ready` 503 por `publicSignupPolicy=enabled`; Auth/REST estão alcançáveis e a allowlist sintética consta como configurada. Listagem sem descriptografia confirmou `SIGS_DEV_AUTH_TEST_USER_EMAIL` e `SIGS_DEV_AUTH_TEST_USER_ID` apenas no target Preview; valores não foram lidos. Isso resolve a divergência documental: não é mais necessário configurar essas variáveis. Nenhum login, POST Auth, Production ou Supabase foi alterado.

## Auditoria 1293 — revisar dependências e viabilidade segura de IP forwarding (2026-12-12)


pm audit --audit-level=low` no worktree atual retornou zero vulnerabilidades. Revisão read-only de dependências/CI não encontrou desvio entre package.json e lockfile; riscos baixos de reprodutibilidade são Node `24.x` rolante e instalação de npm via 
px`, mantidos sem mudança pois não são vulnerabilidades demonstradas. Revisão do IP forwarding mostrou que a configuração Supabase atual rejeita secret keys e é compartilhada com o browser; trocar a chave ali poderia expor uma chave privilegiada. Uma implementação segura precisaria de cliente/config separado server-only, browser sempre com publishable key, origem de IP validada e testes de não exposição. O plano 01C aprovado exclui essa mudança. Nenhum segredo, teste de Auth ou serviço remoto foi usado.

## Auditoria 1292 — confirmar alternativa nativa de rate limit por IP (2026-12-12)

Consulta às documentações primárias atuais confirmou que a Vercel fornece `x-vercel-forwarded-for` e que Supabase Auth consegue usar `Sb-Forwarded-For` para rate limits por IP. A opção exige habilitar `security_sb_forwarded_for_enabled` no Supabase e usar `sb_secret_` server-side; se houver proxy antes da Vercel, o IP pode ser o do proxy e Trusted Proxy é recurso Enterprise. O plano 01C aprovado exclui essa chave/encaminhamento, então não alterei código nem serviços. Registrei os requisitos e fontes em `docs/PESQUISA_SUPABASE_AUTH_CONFIG.md`; ampliar escopo exige aprovação de segurança/segredo e política de minimização/retention do IP.

## Auditoria 1291 — remover retorno circular da jornada MFA (2026-12-12)

Auditoria de UX identificou que a tela MFA exibia “Voltar à conta” antes de qualquer resultado; no estado de MFA obrigatório, `/workspace` redireciona novamente para `/mfa`, formando um ciclo. Acrescentei teste que falhou antes da correção e passou depois. O link só é renderizado após resultado: “Voltar à conta” depois de MFA confirmada ou “Entrar novamente” quando a sessão precisa ser refeita. O teste de foco foi atualizado para verificar ausência do link inicial e foco visível após sucesso. Verificação: `src/app/mfa/page.test.ts` 10/10; suíte 380/380 em 30 arquivos; lint 70 arquivos, typecheck e build passaram. Não houve login real, deployment ou alteração remota.

## Auditoria 1290 — consolidar revisão paralela de segurança e produção (2026-12-12)

Três subagentes revisaram domínios independentes. 01B: nenhum defeito reproduzível nas migrations do ciclo de vínculos; os 72 asserts correspondem ao `plan(72)`. Auth: o cliente SSR chama Auth pelo backend sem encaminhar identidade de rede confiável; o limite nativo por IP pode agrupar usuários pelo IP de saída Vercel, mas o valor ativo no DEV não foi confirmado. Não há correção local segura sem armazenamento distribuído/identidade confiável e a aprovação da infraestrutura. Production: o código fecha o host porque nenhum projeto de produção foi confirmado, e a rota readiness exige allowlist sintética recusada em `VERCEL_ENV=production`. Sem patch de código; a nota documental conflitante foi corrigida na Auditoria 1289. Sem testes ou chamadas remotas nesta rodada.

## Auditoria 1289 — corrigir evidência documental de host Production (2026-12-12)

Auditoria estática independente encontrou contradição entre `docs/04-seguranca/AUDITORIA_DOCUMENTAL.md` e o código: a seção histórica dizia que `ephujmowttoqckmlizpm` estava allowlisted para Production, mas `src/lib/supabase/config.ts` fixa `CONFIRMED_PRODUCTION_PROJECT_HOST = null`. Também confirmei que `getApprovedSyntheticUserEmail()` recusa `VERCEL_ENV=production` e `/api/ready` exige allowlist sintética, então readiness de Production é bloqueada por desenho enquanto Auth/host não forem aprovados. Atualizei a auditoria para marcar a nota antiga como desatualizada e registrar o gate correto; nenhum código ou serviço mudou.

## Auditoria 1288 — validar solicitação de administrador (2026-12-12)

O pedido agora nomeia uma conta específica. Consulta somente leitura no Supabase DEV confirmou que a conta Auth existe e não tem papel em `app_metadata` nem em `user_metadata`. Três revisões independentes de arquitetura, acesso Supabase e segurança confirmaram ausência de RBAC/bootstrap e de Auth Admin no conector. A especificação aprovada ainda limita a implementação 01C a contas sintéticas sem privilégios; D00-14/15/16/24, identidade/autoridade institucional, MFA AAL2 e matriz RBAC permanecem gates. Nenhuma promoção, escrita em `auth.users`, alteração de schema ou segredo foi realizada. Próximo trabalho seguro: fechar os gates institucionais e então implementar/revisar fonte de papéis e bootstrap nominal, atômico e auditável; não confiar em metadados de usuário.

## Auditoria 1287 — publicar atalho MFA em Vercel staging (2026-12-12)

A correção local do workspace foi publicada no deployment Vercel `dpl_6p4tkkb1wYdpycVZy9fbxhJDEwC6` (`target=staging`, READY), usando 37 arquivos de runtime/configuração; nenhum `.env`, teste, documento ou migration foi enviado. Smoke remoto: `/` 200 com CSP, `/api/health` 200, `/api/ready` 503 porque `publicSignupPolicy=enabled` no Supabase DEV. Projeto `live=false`. Suíte local 379/379, lint, typecheck e build passaram. Login/MFA reais continuam sem homologação. GitHub, Supabase Auth/DB e Production não foram alterados.

## Auditoria 1286 — oferecer caminho de configuração de MFA no workspace (2026-12-12)

A revisão de UX encontrou que a pessoa autenticada não tinha caminho visível para configurar MFA. A tela `/workspace` agora mostra o link para `/mfa` quando o nível atual e requerido são `aal1`; a página MFA mantém sua própria validação de sessão e identidade sintética. RED/GREEN no teste do workspace; suíte 379/379 em 30 arquivos, lint (70 arquivos), typecheck e build passaram. A mudança está somente no worktree local; não foi publicada em Preview. Nenhuma permissão de negócio, conta Auth, banco ou ambiente remoto foi alterado.

## Auditoria 1285 — reconciliar resumo do checklist com Vercel atual (2026-12-12)

Auditoria paralela encontrou o resumo ativo do checklist defasado: citava deployments antigos (`dpl_5kd7...` e `dpl_2W2...`), 374 testes e URL obsoleta. A Vercel foi reconsultada: `amigosolidariosofc` (`prj_LwKQcum43QhdYv5TQiTueVrdCbZt`) mantém `live=false`; o deployment mais recente é `dpl_4TtJmVYfWbhf68fWXDLAkBfu4vM7`, `READY`, `target=null`, URL `amigosolidariosofc-hdk7oeoi1-dinheirodegraca013-specs-projects.vercel.app`. O checklist ativo agora referencia esse Preview e o resultado local mais recente já registrado (378/378). Evidências antigas permanecem datadas dentro da seção de histórico. Auditorias estáticas de Auth e migrations não acharam falha nova; rate limiting e bootstrap do primeiro `SUPER_ADMIN` continuam pendentes. Sem alteração de código, teste, Auth, banco, GitHub ou Production.

## Auditoria 1280 — esclarecer o escopo do login de teste (2026-12-12)

A tela dizia “Use suas credenciais institucionais” embora o endpoint permita apenas a conta sintética aprovada em DEV/Preview. A cópia agora explicita essa restrição e o teste cobre o texto novo e a remoção da mensagem enganosa. RED/GREEN observado; suíte 374/374, lint 70 arquivos, typecheck e build passaram. A atualização foi publicada em Preview `dpl_5kd7fjocjjuhrJtRugMtMYBdu8wr`; smoke: `/` 200 com a mensagem nova, `/api/health` 200 e `/api/ready` 503 porque `publicSignupPolicy=enabled`. Login real segue sem validação; Production e serviços remotos não foram alterados.

## Auditoria 1279 — pedido de conta administradora (2026-12-12)

O usuário solicitou promover uma conta existente no Supabase DEV a administradora. A existência da conta foi confirmada sem expor email ou ID. A revisão do schema e do fluxo constatou que ainda não há catálogo, vínculo, API ou interface de funções; o workspace continua limitado à identidade sintética e não confia em `user_metadata.role`. D00-14/15/16 mantêm pendentes a autoridade e verificação da primeira conta `SUPER_ADMIN`, o bootstrap e a matriz de permissões; todas as permissões seguem fechadas. A integração Supabase não permite atribuir função de Auth. Nenhuma promoção, alteração de usuário ou acesso foi realizada. Para prosseguir, definir formalmente que a solicitação é para a primeira conta `SUPER_ADMIN` de DEV, quem homologa a identidade e um canal administrativo suportado. Separadamente, para fechar `/api/ready`, o caminho oficial para desativar cadastro público é Dashboard Auth do DEV ou Management API `PATCH /v1/projects/{ref}/config/auth` com `disable_signup=true`; a API exige `auth:write` ou escopos finos `auth_config_write` e `project_admin_write`. O conector atual não expõe esse caminho e nenhum token foi fornecido.

## Auditoria 1278 — corrigir caminhos da Preview e revalidar o frontend (2026-12-12)

O deployment `dpl_9mbzv8QKNNGkDowR6qX5XKr5ELBp` ficou READY em URL temporária, com `rootDirectory=null` e caminhos relativos à raiz. `/` e `/api/health` respondem 200; `/api/ready` responde 503 porque `publicSignupPolicy=enabled` no Supabase DEV, embora Auth/REST e a allowlist estejam acessíveis. A correção mais recente normaliza o email antes de enviar ao Auth. Suíte 373/373, lint em 70 arquivos, typecheck standalone e build passaram. Não houve login/MFA/recuperação E2E. Recuperação continua desativada por falta de email/SMTP de teste; signup público continua ligado porque a integração não oferece escrita de Auth e não há sessão administrativa disponível. Production, Supabase remoto e GitHub não foram alterados. Um typecheck paralelo ao build falhou transitoriamente em `.next/types/routes.js`; a repetição standalone após o build passou.

## Auditoria 1277 — validar correção da tela e preparar Preview (2026-12-12)

Após a UI passar a exigir o email e o ID da conta sintética aprovada, a suíte passou 372/372 em 30 arquivos; lint passou em 70 arquivos; TypeScript e build também passaram. O callback de recuperação confere o ID sintético e o email autorizado antes de emitir o grant; há teste que rejeita outro usuário com o email aprovado. `SIGS_DEV_AUTH_TEST_USER_EMAIL` está configurada somente no ambiente Preview da Vercel. O deployment READY atual permanece antigo, `target=null`, e contém caminhos empacotados duplicados (`src/src/...`); ainda não foi criado novo deployment. Login real não foi validado. Production continua intocada.

## Auditoria 1276 — revalidar publicação GitHub/Vercel (2026-12-12)

Leitura do GitHub confirmou `dinheirodegraca013-spec/AMIGOSOLIDARIOS` público, tamanho 0 e nenhuma branch. O contexto Git da Vercel confirma que os projetos `amigosolidariosofc` e `amigosolidarios` estão ligados ao mesmo repositório; o workspace local contém alterações staged, unstaged e não rastreadas na branch `codex/sigs-foundation-preview`. A Vercel lista `amigosolidariosofc` (`live=false`) com deployment mais recente `dpl_2W2eCCj4vQVSBs17Ma8JvuHMBPtg` READY, `target=null`, sem aliases; o domínio `amigosolidariosofc.vercel.app` está verificado, mas a API retorna 404 para o alias. O projeto `amigosolidarios` não possui deployments. A deployment atual não contém SHA verificável (`Unknown`). Smoke autenticado da Preview: GET `/` 200 com campos de email/senha e sem cadastro, `/api/health` 200, `/api/ready` 503 apenas porque `publicSignupPolicy=enabled`; Auth/REST e allowlist acessíveis. Nenhuma credencial foi enviada. Conclusão limitada aos metadados atuais: há uma Preview pronta por ID, mas não há evidência de publicação no alias de produção nem fonte commitada no GitHub. Nenhum push, alteração de projeto, alias, deployment, banco remoto ou Production foi feito. Antes de publicar código, isolar o projeto `amigosolidariosofc` do projeto irmão e estabelecer uma fonte Git segura; manter Production intocada.

## Auditoria 1275 — ciclo de vida do vínculo usuário–unidade (2026-12-12)

**Estado técnico local: corrigido e verificado; aceite institucional ainda pendente.** A lacuna foi reproduzida no schema anterior e corrigida em três migrations append-only, aplicadas somente na stack local `127.0.0.1:26170`: períodos com ID próprio, autor de início/fim ligado a `auth.users` (`ON DELETE RESTRICT`), unicidade parcial para período vigente, autoria sempre derivada de `auth.uid()`, unidade inativa não recebe vínculos, inativação encerra vínculos ativos em transação e reativação exige novo período. Helpers de trigger `SECURITY DEFINER` foram movidos para `private`, mantêm `search_path` vazio e não são executáveis por `PUBLIC` nem papéis API. pgTAP focado passou 72/72, incluindo ausência de ator e índices das FKs; `supabase test db` passou 141/141 em seis arquivos; `supabase migration list` mostrou 13/13. Advisors de segurança deram apenas três INFO intencionais: RLS ativa sem policies. Advisor de desempenho sinalizou `user_unit_assignments_ended_by_idx` como sem uso observado na base vazia; o índice foi mantido para apoiar a checagem da FK RESTRICT ao excluir identidade e será reavaliado com carga real ([PostgreSQL](https://www.postgresql.org/docs/18/ddl-constraints.html)). Após rollback: uma raiz institucional, zero unidades, vínculos e usuários Auth; RLS ativa, zero policies e grants API. Nenhuma mudança em DEV hospedado ou Production. A alteração técnica não substitui D00-15/16, homologação, revisão independente ou testes completos de acesso; não habilitar CRUD/policies.

## Auditoria 1274 — confirmar isolamento, requisitos e custo do WAF (2026-12-11)

Consulta à documentação oficial da Vercel confirma: regras WAF são aplicadas ao deployment Production após publicação e propagadas globalmente, sem isolamento configurável por Preview nesta via; o SDK de rate limit em Preview também exige habilitar Protection Bypass for Automation e exposição de variáveis de sistema. Rate limiting está disponível em todos os planos, mas é cobrado por requisição permitida (preço listado: US$ 0,50 por milhão). Uma regra publicada não é um ajuste apenas de DEV e pode gerar cobrança; não criar regra nem bypass sem decisão de escopo/custo. A solução candidata é um limitador WAF estreito para endpoints Auth, com observação inicial e teste em Preview após configurar o bypass, mas a publicação só deve ocorrer com plano explícito para Production. Referências: [regras WAF](https://vercel.com/docs/vercel-firewall/vercel-waf/custom-rules), [rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting), [preços](https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing), [SDK e Preview](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting-sdk). Sem mudança no Vercel.

## Auditoria 1273 — verificar rate limiting na borda do Vercel (2026-12-11)

Leitura estática das rotas de login, recuperação e MFA confirmou validação de origem e payload, mas nenhum limitador próprio da aplicação. A configuração ativa do firewall Vercel para `amigosolidariosofc` retornou `configured=false`; aplica-se o firewall padrão, sem regra personalizada de limite para essas rotas. Isso deixa sem evidência o controle de rajadas por IP antes das chamadas Auth server-side e mantém aberto o risco de quota compartilhada registrado na auditoria 1271. Não alterar firewall nesta etapa: a configuração é do projeto e pode alcançar Production futura, que deve continuar intocada. Gate: decidir e homologar proteção durável e escopo Preview/Production antes de autenticação real ampliada. **Mitigação local (11/12):** `SIGS_DEV_AUTH_TEST_USER_EMAIL` agora é exigido junto ao ID sintético; email divergente é negado antes da chamada ao Supabase, e `/api/ready` marca a allowlist como não configurada se faltar o email. O risco de rajadas ao email autorizado continua; o limite durável por IP ainda não está resolvido. TDD passou de RED para GREEN; suíte 370/370, lint, tipos e build passaram. Nenhuma variável ou configuração hospedada foi alterada; essa revisão não fez login real.

## Auditoria 1272 — validar gate MFA e cookies da sessão elevada (2026-12-11)

Leitura estática de `workspace/page.tsx`, `lib/auth/mfa.ts` e dos handlers de enroll/challenge: o workspace envia sessão `aal1` com fator pendente para `/mfa` e nega níveis desconhecidos; challenge/enroll exigem HTTPS e same-origin; o helper limita à conta sintética e sessão iniciada por senha. Após verificar, o código atualiza a sessão e só a devolve ao cliente se claims confirmarem `aal2`, mesmo usuário e mesmo `session_id`. Nenhuma falha confirmada no escopo. Revisão estática, sem sessão real/browser; o limite por IP da Supabase permanece no gate 1271. Sem alteração de código ou configuração.

## Auditoria 1271 — rate limit de Auth atrás do Vercel (2026-12-11)

Verificado em `src/lib/supabase/server.ts`: clientes de Auth no servidor usam a chave publishable e não enviam `Sb-Forwarded-For`. A documentação Supabase informa que os endpoints de MFA têm limite por IP (15/min, bursts até 30) e que, em frameworks server-side, sem IP forwarding a contagem usa o endereço do servidor. O encaminhamento do IP do usuário exige configuração Auth habilitada e secret API key; essa chave não existe na Preview e não deve ser publicada no browser. Efeito em produção permanece hipótese operacional porque o tráfego real não foi testado; manter como gate de 01C: escolher e homologar limite durável/identidade de cliente ou secret key server-side com forwarding confiável antes de ampliar autenticação. Não implementar nem alterar Auth remota nesta etapa. Referências: [limites Auth](https://supabase.com/docs/guides/auth/rate-limits), [IP forwarding](https://supabase.com/docs/guides/auth/rate-limits/ip-forwarding).

## Auditoria 1270 — revisar troca de senha e uso de recovery grant (2026-12-11)

Revisão estática de `/api/auth/update-password`, helpers do cookie de recovery e migrations `sigs_recovery_grants`/`sigs_auth_recovery_grant_limits`. A troca exige identidade e sessão iguais ao marcador HMAC, revalidação de usuário/email e grant ainda ativo; o grant é reivindicado antes de alterar a senha, torna-se terminal em resultado incerto e é consumido ou permanece `claimed`, sem possibilidade de reutilização. As policies limitam grant à identidade e sessão autenticadas; migrations revogam chamadas anônimas. Nenhuma falha confirmada no escopo. Não foi feita execução pgTAP nesta revisão; login/recuperação reais continuam sem homologação. Sem alteração de código ou banco.

## Auditoria 1269 — revisar redirects e callback da autenticação (2026-12-11)

Revisão estática de `src/lib/auth/redirects.ts`, `src/app/auth/callback/route.ts`, `src/app/api/auth/sign-in/route.ts`, `src/lib/auth/http.ts` e `src/lib/auth/recovery.ts`. Os redirects aceitam somente a origem prevista para ambiente e o callback local de troca de senha; parâmetros duplicados/desconhecidos e destinos externos são rejeitados. O callback exige cookie de intenção assinado, sessão/claims válidos e usuário sintético autorizado antes de emitir grant temporário. POST de login valida origem/host, limita o JSON e responde sem detalhes do provedor. Nenhuma falha confirmada nessa revisão. Limite: inspeção estática, sem sessão real ou teste de navegador; autenticação Production segue desativada. Sem mudança de código ou ambiente.

## Auditoria 1268 — limitar prazo total das verificações de prontidão (2026-12-11)

As consultas sequenciais a Auth, REST e settings criavam cada uma um timeout independente de 5 s, permitindo que um mesmo GET de prontidão esperasse até 15 s. Para deixar margem abaixo do default de 10 s que a Vercel documenta para Functions Hobby sem Fluid Compute, passei um único `AbortSignal.timeout(8_000)` às três requisições. O teste falha se o prazo for recriado por chamada e confirma o sinal compartilhado. A suite do endpoint passou 13/13; suíte completa 29/29 arquivos, 366/366; lint (69 arquivos), TypeScript e build PASS. Preview `dpl_2W2eCCj4vQVSBs17Ma8JvuHMBPtg` READY; `/` e `/api/health` 200; `/api/ready` 503 porque `disable_signup=false`. Código enviado por deployment direto apenas ao projeto Preview selecionado; nenhum push, login, mudança Supabase ou Production. Referência: [limites de Vercel Functions Hobby](https://vercel.com/docs/plans/hobby).

## Auditoria 1267 — falhar fechado se email/senha estiver desabilitado (2026-12-11)

Root cause: `/api/ready` confirmava Auth acessível e cadastro fechado, mas não validava o provedor `external.email` usado pelo login. Dois testes novos reproduziram 200 indevido com provedor desligado ou sem resposta verificável. A rota agora só reporta pronto quando o valor é explicitamente `true`; esses casos respondem 503 com diagnóstico `disabled`/`unverified`. Leitura pública read-only de settings confirmou a forma `external.email` (booleano), com email habilitado e cadastro ainda habilitado. Suíte completa: 29 arquivos, 366/366 PASS; lint (69 arquivos), TypeScript e build PASS. Preview `dpl_Eq8NtsauBYhagE81swLfkZG3Mbcr` READY no projeto selecionado, target Preview; `/` e `/api/health` 200, `/api/ready` 503 pelo cadastro público ainda habilitado. Smoke remoto não alcança o novo ramo porque o signup está aberto; isso é coberto por testes locais. Production e Supabase não foram alterados, nenhum login realizado.

## Auditoria 1266 — revalidar Preview e bloqueio de publicação (2026-12-11)

| 01 | Fundação, autenticação, perfis, unidades, RLS e auditoria; execução sequenciada em 01A–01G em `PARTE_01_M01.md` | 01A verificada localmente. 01B segue apenas local, com API fechada até aprovação da matriz RBAC; 01C implementa login, recuperação controlada, troca de senha, TOTP/AAL2, workspace e logout, mas falta homologação real da sessão. O Supabase DEV tem um usuário confirmado; a allowlist sintética só é aceita em DEV/Preview. A Preview mais recente `dpl_7b1WcUPNfcnoGK8vcUHq2tchw1F2` está READY; a readiness é 503 por cadastro público habilitado. As URLs de retorno Auth e o login, refresh, logout, MFA e recuperação reais seguem pendentes. Production permanece intocada. Supabase DEV não tem tabelas públicas de negócio; defaults de `postgres` foram endurecidos e validados localmente/DEV; defaults de `supabase_admin` são geridos pela plataforma e não há exposição atual confirmada. |

## Auditoria 1265 — verificar segredos e efeito de publicar branch (2026-12-11)

Gitleaks v8.30.1, pela imagem fixada por digest, examinou 3 MB dos arquivos versionáveis atuais (incluindo novos ainda não rastreados) e não encontrou vazamentos; `.env.local`, `.next` e 
ode_modules` ficaram fora por serem ignorados. Vercel `get_git_deployment_context` confirmou que `amigosolidariosofc` e o projeto separado `amigosolidarios` estão ligados ao mesmo repositório GitHub. Para respeitar a instrução anterior de manter o segundo projeto intacto, não publiquei a branch: o push pode iniciar Preview nos dois projetos. Production continua intocada.

## Auditoria 1264 — reexecutar pgTAP na stack local (2026-12-11)

O CLI Supabase não se conectou pela porta padrão porque a stack local gerenciada usa outra porta. Rodei `pg_prove --ext .sql` diretamente contra o Postgres local WSL em `127.0.0.1:32768`: 6 arquivos, 122/122 PASS. Todos os arquivos verificados abrem e encerram transação com ROLLBACK. Consulta posterior confirmou dados preservados: 1 organização, 0 unidades, 0 vínculos, 0 recovery grants e 0 usuários Auth. Nenhuma conexão ao Supabase hospedado ou alteração remota.

## Auditoria 1263 — revalidar gates locais antes do Preview (2026-12-11)

Árvore local: suíte completa 364/364; Biome 69 arquivos sem correções; TypeScript, 
pm audit --audit-level=low` (0 vulnerabilidades), 
| 01 | Fundação, autenticação, perfis, unidades, RLS e auditoria; execução sequenciada em 01A–01G em `PARTE_01_M01.md` | 01A verificada localmente. 01B segue apenas local, com API fechada até aprovação da matriz RBAC; 01C implementa login, recuperação controlada, troca de senha, TOTP/AAL2, workspace e logout, mas falta homologação real da sessão. O Supabase DEV tem um usuário confirmado; a allowlist sintética só é aceita em DEV/Preview. A Preview mais recente `dpl_7b1WcUPNfcnoGK8vcUHq2tchw1F2` está READY; a readiness é 503 por cadastro público habilitado. As URLs de retorno Auth e o login, refresh, logout, MFA e recuperação reais seguem pendentes. Production permanece intocada. Supabase DEV não tem tabelas públicas de negócio; defaults de `postgres` foram endurecidos e validados localmente/DEV; defaults de `supabase_admin` são geridos pela plataforma e não há exposição atual confirmada. |

## Auditoria 1262 — revisar recuperação e troca de senha (2026-12-11)

Revisão estática de solicitação de recuperação, callback PKCE/OTP, cookie assinado e troca de senha. Não encontrei falha reproduzível neste escopo. Testes focados: 4 arquivos, 48/48 PASS. Não houve login/email Auth real nem alteração remota. Risco de crescimento de grants expirados sob signup DEV aberto permanece registrado na Auditoria 1255 e sem mitigação implementada.

## Auditoria 1261 — confirmar publicação no GitHub (2026-12-11)

Consulta somente leitura pela API do GitHub ao repositório `dinheirodegraca013-spec/AMIGOSOLIDARIOS`: público, tamanho 0, sem branches e sem execuções do Actions. O trabalho permanece apenas no clone local `codex/sigs-foundation-preview`, com alterações locais já existentes. Nenhum push, commit ou alteração remota foi feito; a publicação continua pendente.

**Regra:** nenhum item começa antes de homologação do anterior. TODO significa planejado/não iniciado; nenhum status representa teste, deploy ou aprovação sem evidência.

| Marco | Entrega | Estado | Gate para iniciar/concluir |
|---|---|---|---|
| 00 | Engenharia: baseline, PRD/SRS, RN, perguntas, fluxos, DER, dicionários, RBAC/RLS, arquitetura, segurança, testes e aceite | EM REVISÃO — 250 requisitos candidatos; Q216–Q250 são propostas; base executável local 01A verificada; decisões institucionais ainda abertas | Homologar formalmente o baseline M01 e suas decisões/testes aplicáveis; decisões futuras permanecem vinculadas aos checkpoints e módulos desativados até aceite |
| 01 | Fundação, autenticação, perfis, unidades, RLS e auditoria; execução sequenciada em 01A–01G em `PARTE_01_M01.md` | 01A verificada localmente. 01B segue apenas local, com API fechada até aprovação da matriz RBAC; 01C implementa login, recuperação controlada, troca de senha, TOTP/AAL2, workspace e logout, mas falta homologação real da sessão. Supabase DEV tem usuário confirmado e allowlist sintética apenas em DEV/Preview. A leitura Vercel de 12/12 confirma deployment mais recente `dpl_6grWju41Vpg1HKub6dQTgxziUii3` READY, `target=null`, sem aliases, `live=false` e SSO habilitado. A consulta de metadados não incluiu smoke; o smoke posterior da Auditoria 1336 confirmou `/` e health 200 e readiness 503 (`publicSignupPolicy=enabled`) pelo conector autenticado, sem validar acesso público ou sessão. URLs de retorno Auth e fluxos reais seguem pendentes; Supabase DEV sem tabelas públicas de negócio; Production intocada e sem ambiente Supabase separado. |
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

### Estado atualizado do Marco 01 — 09/12/2026

Este resumo substitui informações antigas sobre o deployment e a prontidão do Preview na linha Marco 01 acima. Revalidação em 2026-12-09: o Preview `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` está READY em `staging`; `/api/ready` retorna 503 com `publicSignupPolicy: enabled`, embora Supabase Auth e REST estejam acessíveis. A página e a rota de prontidão negam câmera, microfone e geolocalização. Isso não comprova login. O único deployment Vercel Production listado continua CANCELED. Login, recuperação, TOTP e sessão real continuam sem homologação. A cadeia de migrations 01B permanece local apenas; os gates institucionais e a decisão D00-23 não foram alterados.

### Revalidação da suíte pgTAP local — 09/12/2026

A primeira tentativa falhou porque o CLI do Windows não alcançou Docker/Podman. A stack ativa foi localizada no Kali WSL e acessada por contêiner Node temporário. Revalidação concluída: 9/9 migrations aplicadas e seis suites pgTAP passaram 122/122. Nenhuma instalação permanente, migration ou banco remoto foi alterado.

Advisors locais retornaram 4 achados INFO e nenhum WARN/ERROR: RLS sem policies nas três tabelas 01B (bloqueio intencional até RBAC homologado) e índice `user_unit_assignments_unit_id_idx` ainda sem uso estatístico. Manter índice até existir workload representativo; sem mudança de schema.

Lint local de `public` e `private` (`supabase db lint --level warning`) terminou sem erros de schema.

### Limpeza dos avisos de lint Auth — 09/12/2026

As 15 sugestões de concatenação de strings foram corrigidas com template literals, mantendo os mesmos separadores e valores. 
pm run lint` agora verifica 69 arquivos sem avisos, 
pm run typecheck` e 
pm run build` passaram e a suíte focada Auth passou 138/138. Nenhum deployment foi feito.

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

O helper servidor foi explicitamente restringido a Server Components e não tem callsites. O `try/catch` de cookies só é aceitável quando o Proxy renova sessão e envia cookies/cabeçalhos; o Proxy atual não renova sessão. Não usar o helper até 01C; criar fluxo response-aware para Route Handlers, propagar erros em contextos graváveis e cobrir os headers de `setAll` em TC472. A suíte local agora tem 85 testes e inclui validação de cabeçalho e 16 campos por linha, além de sintaxe correta de aspas CSV da matriz Q001–Q250, continuidade TC001–TC476, consistência dos totais, cardinalidade de linhas e coerência do resumo de bloqueios. Os casos CSP inválidos, o comportamento HTTP do Proxy e a prévia real passaram; no desenvolvimento local, a CSP permite estilos do overlay do Next sem liberar estilos inline em Preview/produção. Build, typecheck e lint passaram nessa rodada; 
pm audit` confirmou 0 vulnerabilidades. A allowlist de endpoint Supabase separa produção de development e bloqueia hosts iguais ou não homologados.

Revalidação pós-instalação limpa (2026-11-26): 
pm ci` instalou pelo lockfile e reportou 0 vulnerabilidades; 45 testes, lint, typecheck e build passaram após a adição do validador documental. 
pm ls --depth=0` ainda mostra `@img/sharp-wasm32@0.35.5` como extraneous: ele está no lockfile como dependência de variantes opcionais FreeBSD/WebContainers, ausentes nesta instalação Windows; não aparece no manifesto principal. Mantido sem alteração no lockfile, pois a remoção manual poderia prejudicar outras plataformas.

### CSP para integração browser Supabase — 01C

O código agora possui allowlist dinâmica: `src/proxy.ts` só resolve a URL Supabase através de `readSupabasePublicConfig` em local/Preview; Production inclui somente a origem allowlisted `ephujmowttoqckmlizpm`; alvos desconhecidos não recebem origem. `VERCEL_ENV=production` tem precedência e `NODE_ENV=production` também mantém política de produção diante de `VERCEL_ENV=development`; `VERCEL_ENV=preview` continua sendo Preview. D00-23 escolheu a stack local para 01B; D00-24 acompanha o Supabase DEV hospedado para Vercel Preview; `DEVELOPMENT_PROJECT_HOST` permanece nulo até criação do DEV; `PRODUCTION_PROJECT_HOST` está allowlisted somente para Vercel Production; em dev permanece somente o HMR de loopback e as diretivas `style-src-attr`/`style-src-elem` para o overlay do Next. Essas exceções de estilo só se aplicam em desenvolvimento local; scripts continuam nonceados. Ao implementar Auth browser em 01C, TC472 deve provar sucesso para host aprovado, integração real no navegador e bloqueio para ausência/host não aprovado. Não liberar wildcard `*.supabase.co` nem origem definida apenas por entrada não validada.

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

Auditoria 356 registrou a suíte 
pm test` após a mudança documental: 5 arquivos e 45 testes passaram. Isso valida apenas a suíte automatizada existente; TC072 e RLS real seguem não executados.

Auditoria 357 tornou TC072 mais reprodutível: define role/claim de identidade Auth sintética, tentativa de DML sob RLS, conferência de ACL efetiva e rollback em pgTAP local. UI/API/RPC exigem validação independente quando implementadas; nenhum canal é considerado coberto por inferência.

Auditoria 358: suíte local de 45 testes e `git diff --check` passaram após a edição de TC072; isso não executa as policies ou canais de negócio ainda não implementados.

Auditoria 359 encontrou grants residuais padrão de tabela/sequência em `public`, apesar de `auto_expose_new_tables=false`. Uma pgTAP falhou nas seis verificações antes da correção; migration versionada revogou esses defaults para objetos criados por `postgres`. Após aplicação local, pgTAP passou 10/10, consulta read-only mostrou zero entradas default para os papéis da API e advisor de segurança não encontrou issues. Nenhum banco hospedado foi acessado.

Auditoria 360 repetiu o fluxo em base local limpa: `public_relations=0` e `auth.users=0` antes do reset; as migrations reaplicaram em ordem, seed seguiu vazio, pgTAP 10/10, suíte npm 45/45 e ACL padrão permaneceu sem grants aos papéis API.

Auditoria 361 ampliou TC476 para confirmar também ausência de grants default a `PUBLIC` em tabelas e sequências `public`; pgTAP local passou 12/12. Teste continua transacional, sem persistência de fixture.

Auditoria 362 repetiu varredura estática direcionada e 
pm audit`: nenhum sink `dangerouslySetInnerHTML` ou uso runtime de chave privilegiada foi encontrado nos caminhos examinados; zero vulnerabilidades reportadas. A checagem não substitui revisão de histórico, deployment ou autorização/RLS.

Auditoria 342 revalidou dependências: 
pm audit --audit-level=moderate` sem vulnerabilidades; `@types/node` 24.19.4 e TypeScript 5.9.3 são os mais recentes dentro das linhas principais já adotadas. Atualizações para 26/7 não foram aplicadas por quebra de major e incompatibilidade com os limites definidos.

Auditoria 343 revalidou a página depois do novo aviso: desktop local 1625×892 e build de produção 1280×720 renderizaram título e conteúdo corretamente. O viewport mobile 390×844 continua respaldado pela AUD262 anterior à alteração textual; o aviso ficou menor e nenhum CSS/DOM mudou, mas não houve nova captura mobile nesta rodada.

### Revisão adicional de segurança do código 01A (2026-11-26)

Revisão estática de `src/proxy.ts`, configuração CSP/Supabase e clientes browser/servidor não encontrou callsites de produção, fluxo de autenticação, Route Handlers ou Server Actions. O helper SSR engole falhas de escrita de cookie somente no adaptador destinado a Server Components; permanece explicitamente proibido até 01C, quando o Proxy de refresh e clientes response-aware devem ser implementados e validados por TC472. 
pm audit --audit-level=moderate` reportou 0 vulnerabilidades. Esta revisão limitada não comprova autenticação, RLS, runtime hospedado ou controles de módulos futuros; não houve alteração de código, banco ou hospedagem. Não existem `ESTADO.md`, `TESTES.md` ou `AUDITORIA.md` neste repositório; o plano de testes existente é `docs/05-qualidade/PLANO_DE_TESTES.md` e a auditoria documental preserva escopo estático de documentos.

Verificação da interface local após a revisão: o servidor Next iniciou em `127.0.0.1:3103`, respondeu HTTP 200 e a árvore de acessibilidade expôs título principal, texto de estado e aviso de ausência de dados reais; a captura mobile já arquivada é de 390×844. O servidor foi encerrado ao concluir a verificação. Sem alteração de interface; essa checagem não cobre console, navegação teclado nem homologação móvel atual.

### Correção do alvo de ambiente no cliente Supabase (2026-11-26)

A documentação Next 16 instalada confirma que variáveis sem prefixo `NEXT_PUBLIC_` não são expostas ao browser. `createSupabaseBrowserClient` inferia o alvo por `VERCEL_ENV`; em bundle cliente sem essa variável, Preview podia ser classificado como production e rejeitado pela allowlist errada. O helper agora exige `CspDeploymentTarget` explícito, derivado no servidor; TC472 foi atualizado para cobrir dev/Preview/production e o bundle cliente. Teste regressivo RED reproduziu `production` no lugar de `preview`; após a correção, a suíte passou 83/83, lint e typecheck passaram e 
ext build` concluiu. Nenhum caller foi ativado, nenhum ambiente remoto foi acessado; TC472 permanece TODO porque refresh/Auth ainda não estão implementados.

Revisão subsequente retirou o default implícito `development` de `readSupabasePublicConfig`: o alvo agora é obrigatório em TypeScript e uma validação runtime rejeita ausência ou string desconhecida, mesmo quando uma allowlist válida é fornecida. Testes RED reproduziram a omissão aceita; GREEN passou com a regra corrigida. TC452 registra o contrato explícito. Verificação atual: suíte 85/85, lint, typecheck e build passaram; nenhum comportamento de Auth foi ativado.

### Solicitação de grant em nome de terceiro — delegação pendente (2026-11-26)

Revisão cruzada entre acesso interunidades, mapa RBAC, DER, LGPD e RLS encontrou divergência: o mapa propunha solicitação pelo próprio destinatário, mas alguns documentos não excluíam pedidos delegados. A proposta solicitante=destinatário e o bloqueio de delegação foram propagados à especificação, D00-17, DER, LGPD, RLS, TC061/TC072 e à fixture negativa de solicitante divergente. A exceção do Super Admin permanece somente quando o Diretor é destinatário; sem fallback por inferência. Nenhuma nova alçada foi presumida e nenhum fluxo foi implementado.

TC061 foi refinado contra payload forjado: no fluxo candidato, o backend deve obter `requested_by` da identidade Auth, exigir igualdade com `receiving_user_id` e rejeitar solicitante divergente até D00-17 aprovar delegação e respectiva alçada. O teste permanece planejado, sem banco ou endpoint de grant implementado.

Revisão de alçadas encontrou ambiguidade entre “atribuições individuais de acesso” do Super Admin e o fluxo 01G: a expressão podia sugerir que ele criasse grants interunidades diretamente. Matriz RBAC, mapa de ações e TC072 agora separam atribuições RBAC do grant e negam criação direta por Super Admin/Diretor; o Super Admin só decide quando o Diretor é destinatário. Grants e alçadas permanecem candidatos não homologados, sem implementação.

### Revisão técnica complementar da base 01A (2026-11-26)

Inspeção estática de `src/proxy.ts`, configuração Supabase, clientes browser/server e CSP não encontrou desvio da política atual: hosts remotos permanecem fechados até homologação; produção não recebe origem Supabase; chave privilegiada é rejeitada; falhas de configuração na CSP fecham `connect-src` por padrão. Varredura direcionada não encontrou credencial privilegiada em código/configuração versionados; `.env.local` permanece fora do controle de versão. 
pm audit --json` reportou zero vulnerabilidades nos 178 pacotes resolvidos. Escopo limitado à base 01A; não executados testes nesta revisão, e nada comprova Auth, RLS de negócio, canais não implementados ou segurança de ambiente hospedado. Nenhum serviço remoto foi acessado.

### Revalidação somente leitura de GitHub e Vercel (2026-11-26)

O GitHub confirmou `dinheirodegraca013-spec/AMIGOSOLIDARIOS` como repositório público vazio (`size=0`, branch padrão `main`), sem refs entregues. O Vercel confirmou o projeto escolhido `amigosolidariosofc` com `live=false`, nenhum deployment/domínio listado e SSO aplicado às implantações. Nenhuma alteração foi feita. O código segue somente no workspace; publicar exigiria uma ação explícita de escrita. Até existir implantação de prévia, TC471 não pode ser fechado e o HSTS observado na borda não comprova a aplicação. D00-23 continua impedindo integração com Supabase hospedado; não fazer deploy com variáveis ou destino não homologados.

### Revisão estática das migrations e da pipeline de banco (2026-11-26)

Para funções `public` criadas por `postgres`, a migration revoga `EXECUTE` padrão de `PUBLIC` e dos papéis da API; para tabelas e sequências, revoga os defaults dos papéis da API. O pgTAP também verifica ausência de ACL efetiva para `PUBLIC` em funções, tabelas, views e sequências sintéticas, com rollback. O workflow não usa credenciais Supabase hospedadas e fixa as actions por SHA. Limite: a política depende de migrations executadas como `postgres`; esta inspeção não prova permissões atuais de serviço remoto nem cobre objetos criados por outro owner. Não alterei SQL e não executei testes nesta revisão.

### Correção da proveniência das 250 perguntas (2026-11-26)

Leitura direta do anexo SIGS 2.1 (`Texto colado.txt`) revelou erro nas referências de origem: §11 lista categorias/faixas Q001–Q215, enquanto §26 enumera artefatos de engenharia; não há enunciados Q001–Q250 nem correspondência literal na fonte. A matriz ainda tinha 215 linhas afirmando equivalência literal e 35 linhas atribuindo propostas à §26. Atualizei os 250 campos `Origin`, SRS, README da matriz, baseline, Etapa 00, especificação Superpowers e o contrato/fixture da regressão existente; Q001–Q215 ficam como redações derivadas, elaboradas internamente e pendentes de validação, e Q216–Q250 como propostas da equipe sem atribuição à fonte. `Import-Csv` conferiu os 250 campos (zero divergências); typecheck e lint passaram. As notas históricas 228/395 foram preservadas e explicitamente supersedidas na auditoria documental. A suíte de testes e CI não foram executados.

Revalidação da correção: 
pm test` passou com 6 arquivos e 85 testes; typecheck/lint já haviam passado após a alteração do validador. CI remoto não executado; o repositório GitHub continua vazio.

Análise de cobertura da origem: inspeção integral do SIGS 2.0 não encontrou Home Care, atendimento domiciliar, Motoristas, deslocamentos, Frota, veículos, transporte nem Eficiência externa. Q151–Q215 (65 perguntas) cobrem justamente essas categorias, que constam no §11 do SIGS 2.1 como faixas sem enunciados. Atualizei seus campos `Origin`, a descrição do baseline/SRS, Etapa 00, a decisão D00-01 e a validação estrutural. As 65 linhas permanecem `BASELINE_PENDING_HOMOLOGATION` por constarem na lista de categorias 2.1, mas sua inclusão no baseline precisa de decisão formal; as redações são internas. Conferência de `Import-Csv`: 250 linhas, zero origens divergentes. 
pm test` 85/85, typecheck e lint passaram. D00-01/D00-02 seguem abertos; nenhuma função foi implementada com base nessas perguntas.

Precisão adicional da origem: as faixas/IDs Q não aparecem no SIGS 2.0; o §11 do SIGS 2.1 é a fonte dos intervalos. Q001–Q150 continuam derivadas de domínios efetivamente descritos no SIGS 2.0, mas os seus campos `Origin` agora citam a faixa correspondente do §11 da 2.1. O validador e a regressão conferem o intervalo de cada linha. `Import-Csv` deu zero divergências; após corrigir um aviso de formatação, 
pm test` 85/85, typecheck e lint passaram. CI remoto e homologação seguem pendentes.

Para tornar a origem verificável por grupo, `README-matriz.md` agora relaciona X01–X10 às seções temáticas do SIGS 2.0, marca X11–X14 como ausentes do 2.0 e diferencia X15–X16 como propostas internas. O cruzamento é temático e não afirma que o documento contém os enunciados; D00-01/D00-02 continuam necessários para homologar o escopo e as perguntas.

Auditoria 432 alinhou a descrição geral do catálogo ao recorte já aprovado no Roadmap: M33 é parcial nas Partes 08 e 15; M34, nas Partes 08 e 16. Nenhum escopo ou gate foi alterado.

Auditoria 433 delimitou a divisão candidata de M10 entre acompanhamento manual de solicitações (Parte 05), retorno/resultado administrativo (Parte 06) e alertas/indicadores nos recortes M33/M34 (Parte 08). Calendário, estados, pausa, escalonamento e fórmulas seguem pendentes de homologação.

Auditoria 434 verificou cobertura do Roadmap: 35/35 módulos M01–M35 presentes, sem ausências ou códigos extras; as divisões M10, M33 e M34 têm recortes documentados. A conferência não representa implementação nem aceite.

Auditoria 435 revalidou os gates externos por leitura: projeto Vercel sem deployment, domínio padrão verificado; repositório GitHub vazio, sem branches/commits e sem CI remoto. Nenhum recurso remoto foi alterado.

Auditoria 436 revisou dependências e exposição local: 
pm audit --audit-level=moderate` encontrou 0 vulnerabilidades; nenhum arquivo de credencial/`.env` está rastreado e `.env.local` permanece ignorado. Busca de padrões sensíveis não encontrou chave privilegiada real; essa evidência não cobre todo o histórico Git nem todos os tipos de segredo.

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

Auditoria 529: npm audit não identificou vulnerabilidades. O lockfile continua coerente com o manifesto; a árvore local mantém `@img/sharp-wasm32` como pacote extraneous opcional de plataforma mesmo após 
pm prune`.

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

Auditoria 542 confirmou que `.env.local`, `.vercel`, 
ode_modules` e artefatos de build estão ignorados; `.env.example` contém apenas placeholders vazios. Revisão estática, sem push.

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

Auditoria 553: lockfile corrigido após 
pm ci` Linux detectar @emnapi/runtime faltante; instalação limpa Windows/Linux passou, build Linux e suite 88/88 passaram, npm audit sem vulnerabilidades.

Auditoria 554: smoke Linux do build otimizado passou em loopback; HTTP 200, nonce CSP confere nos 12 scripts, headers seguros presentes e serviço encerrado.

Auditoria 555: regressão documental pós-smoke Linux passou com 88 testes em 6 arquivos; critérios e gates permanecem inalterados.

Auditoria 556: validação de app em Linux passou depois de incluir .env.example na cópia de CI (sem .env.local): 88 testes, lint, typecheck e audit 0 vulnerabilidades.

Auditoria 557: árvore npm Linux está limpa; pacotes WASM extraneous aparecem só na instalação Windows de opções de outras plataformas, sem falha de npm ci/build.

Auditoria 558: Vercel `amigosolidariosofc` passou a reconhecer framework 
extjs`, confirmado em leitura posterior. Nenhum deployment foi iniciado e o projeto continua sem variáveis; prontidão de produção e gates institucionais não mudaram.

Auditoria 559: correção do contrato CSP: somente a origem HTTPS do projeto Supabase aprovada para o ambiente ativo pode entrar em `connect-src`; produção agora aceita sua origem própria quando confirmada, sem liberar a de desenvolvimento. A configuração de produção continua sem host aprovado e falha fechada; 
pm test` (90), lint, typecheck e build passaram em Windows e Linux isolado.

Auditoria 560: smoke Linux após o build confirmou HTTP 200, nonce CSP correspondendo aos 12 scripts, headers seguros e `connect-src 'self'` sem host Supabase enquanto produção não está aprovada; porta 3341 encerrada. Nenhum dado ou serviço remoto foi usado.

Auditoria 561: ACL efetiva do schema `public` local foi verificada: `CREATE=false` e `USAGE=true` para `anon`, `authenticated` e `service_role`. TC476 agora inclui quatro asserts contra regressões e passou 19/19 por pgTAP. Sem DDL ou grants remotos.

Auditoria 562: reauditoria estática confirmou que a base não expõe rotas de negócio, persistência de domínio nem uso de chave privilegiada; isso não implementa o SIGS funcional nem cobre controles futuros. 
pm audit --audit-level=moderate` encontrou 0 vulnerabilidades. Registro ativo corrigido: D00-23 escolhe Supabase local para 01B; branch não foi selecionada e Preview/hosted continuam não aprovados.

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

Auditoria 573: revisão estática da 01A e proteção de segredos não encontrou chave privilegiada, chave privada literal, rota de negócio ou persistência funcional; `.env.local` permanece restrito a loopback e ignorado pelo Git. 
pm test` 90/90, lint, typecheck, audit (0) e build passaram. Consulta somente leitura confirmou GitHub size 0 e Vercel sem deployments. Nenhuma mutação externa; homologação, CI remoto e produção seguem pendentes.

Auditoria 574: proposta de execução sequencial e publicação documentada em `docs/superpowers/specs/2026-11-25-sigs-design.md`. Preview após a primeira função SIGS utilizável; produção condicionada às homologações e ambiente separado. Design aguarda aprovação do solicitante. Sem código, push, deployment ou acesso ao Supabase remoto.

Auditoria 575: corrigida a proposta de deployment após confirmar que a stack local WSL não é acessível pela Vercel e a conta Supabase só lista o projeto identificado como produção, sem branches. Preview integrado depende de Supabase DEV hospedado isolado e aprovação do custo atual; demonstração visual sem backend não é sistema funcional. Não houve criação de branch/projeto nem deployment.

Auditoria 576: D00-24 criada para separar o consentimento de Supabase DEV hospedado da escolha Supabase local D00-23. A branch listada segue inexistente; nenhum custo foi assumido. Só haverá Preview integrado após cotação, revisão de origem/configuração e aprovação de infraestrutura e titular da conta.

Auditoria 577: ETAPA_00 e ROADMAP alinhados a D00-24; a escolha local D00-23 segue intacta e um Preview integrado exige decisão separada sobre Supabase DEV hospedado/custo. Nenhuma infraestrutura, migration ou deployment criado.

Auditoria 578: arquitetura e estado ativo do backlog alinhados a D00-24; Preview Vercel precisa de Supabase DEV hospedado separado, enquanto a 01B segue local conforme D00-23. Nenhuma ação externa executada.

Auditoria 590: requisito confirmado pelo solicitante: o sistema final deve funcionar diretamente no deployment Vercel, sem demo visual como entrega. D00-24 agora registra Supabase DEV hospedado isolado como necessário, mas cotação atual e aceitação explícita de custo/provisionamento continuam pendentes. Build local otimizado passou, porém a base contém apenas página de preparação e não representa o SIGS funcional. Nenhum recurso remoto foi criado.

Auditoria 591: rechecagem read-only após o requisito Vercel confirmou projeto sem deployment, sem variáveis e GitHub size 0. Supabase org `amigosolidarios` é Free, um projeto listado; projeto DEV separado cotado em US$ 0/mês e branch em US$ 0,01344/h. README/ETAPA_00/ROADMAP atualizados; destino aguarda confirmação do titular e nenhum recurso foi provisionado.

Auditoria 592: revisão do workflow CI encontrou permissões mínimas, actions fixadas por SHA, credenciais persistentes desativadas e banco de teste apenas local. Nenhuma alteração necessária; CI remota ainda depende de código/refs publicados no GitHub.

Auditoria 593: `/api/health` implementado como liveness dinâmica, não cacheada e sem consulta ao Supabase. Build confirmou rota dinâmica; smoke em 
ext start` retornou HTTP 200, JSON mínimo e timestamp ISO. Suíte 94/94, lint e typecheck passaram. Isso melhora observabilidade do deploy, mas não substitui readiness de banco nem torna o SIGS funcional; o endpoint ainda não está publicado.

Auditoria 594: allowlist Supabase agora pode ser configurada por hostname público exato em Preview e Production via `NEXT_PUBLIC_SIGS_SUPABASE_DEVELOPMENT_HOST` e `NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST`; continua fechada quando ausente, rejeita host divergente e exige hosts distintos. Variáveis e instruções documentadas; configuração remota, projeto DEV, aplicação SIGS, push e deployment continuam pendentes. Testes/build registrados após execução.

Auditoria 595: testes TC479/TC480 verificam allowlist exata por alvo Vercel e que o hostname de produção só é aceito em Production. Suíte total 96/96, lint, typecheck, build otimizado e `git diff --check` passaram. Consulta atual Vercel confirma 0 deployments e 0 variáveis (incluindo ocultas) no projeto; não houve publicação nem alteração remota.


Auditoria 596: TC477/TC478 foram incluídos no plano formal para rastrear allowlist Supabase exata por alvo Vercel e restrição do host Production. O validador documental agora espera 478 casos únicos (456 TODO, 22 PASS); teste de rastreabilidade passou. 
pm test` 96/96, 
pm audit` 0 vulnerabilidades e `git diff --check` passaram. Vercel segue sem deployments nem variáveis; nenhuma ação remota.

Auditoria 597: TC479/TC480 testam o Proxy real com `VERCEL_ENV=preview` e `production`: CSP incorpora apenas o host Supabase exato do ambiente correspondente, sem host cruzado ou relaxamento de desenvolvimento. Plano formal totaliza 480 casos (456 TODO, 24 PASS). 
pm test`, lint, typecheck, build, 
pm audit` (0 vulnerabilidades) e `git diff --check` passam; nenhum ambiente remoto foi configurado.

Auditoria 598: builds simulados de Preview e Production passaram com `VERCEL_ENV` e hosts Supabase distintos, usando publishable key fictícia. Ambos compilam sem conexão com Supabase; `/api/health` permanece dinâmico. Isso verifica compatibilidade do build com os alvos Vercel, não funcionalidades SIGS nem deployment remoto.

Auditoria 599: auditoria de segurança incremental da base 01A não encontrou vulnerabilidade reproduzível. Revisão estática confirmou que apenas `/` e `/api/health` estão disponíveis; auth e módulos SIGS não existem. 
pm audit` retornou 0 vulnerabilidades; `.env.local` ignorado; busca por chaves/tokens identificou apenas sentinel de teste. Gitleaks não está instalado e o histórico remoto não foi coberto; resultado não certifica módulos futuros nem produção.

Auditoria 600: varredura manual do histórico local Git examinou 4 commits; árvore atual tem 4 arquivos versionados e nenhum `.env`. Regex para formatos comuns de chave/token retornou 0 correspondências. É evidência limitada a padrões conhecidos; Gitleaks não está instalado e código/documentos não publicados não fazem parte do histórico.

Auditoria 601: Gitleaks 8.30.1, obtido e verificado por SHA-256 contra checksum oficial, examinou código/configuração/docs selecionados e histórico Git local completo (`--all`), sem achados. O workflow GitHub Actions agora executa a varredura em histórico completo com `contents: read`, sem persistir credenciais, comentários ou artefatos; actionlint 1.7.12 passou. Testes 99/99, lint, typecheck, npm audit (0 vulnerabilidades) e `git diff --check` passaram. `.env.local` foi excluído da varredura e permanece ignorado; nenhum valor foi exposto.

Auditoria 602: leitura atual confirma Vercel `amigosolidariosofc` como Next.js/Node 24, `live=false` e sem deployments. A listagem genérica retornou `domains=[]`; inspeção específica posterior confirmou `amigosolidariosofc.vercel.app` anexado/verificado. Não há variáveis de ambiente. Supabase lista somente `ephujmowttoqckmlizpm` ativo, previamente identificado como produção; nenhum Supabase DEV hospedado está disponível. Isso mantém D00-24 aberto para o requisito de funcionamento integrado na Vercel. GitHub Actions ainda não pode executar remotamente porque o repositório permanece sem refs. Nenhum serviço remoto foi alterado.

Auditoria 603: formalizada a rastreabilidade da varredura de segredos como TC481, com PASS limitado a Gitleaks/actionlint locais e CI remoto explicitamente não executado. O plano agora tem 481 casos únicos (456 TODO, 25 PASS) e o validador de documentos exige TC481. 
pm test` 100/100, lint, typecheck, build Next.js, 
pm audit --audit-level=moderate` (0 vulnerabilidades) e `git diff --check` passaram. Nenhum deployment ou serviço remoto foi alterado.

Auditoria 604: Gitleaks 8.30.1 reexecutado após a inclusão de TC481; zero achados em `src`, `supabase`, `.github`, `docs`, arquivos do projeto e histórico Git local `--all`. `.env.local` ignorado ficou fora do escopo. Nenhum conteúdo de achado foi exposto. A suíte, build e demais verificações de TC481 já haviam passado nesta mesma versão dos arquivos.

Auditoria 605: leitura Vercel/GitHub confirmou os projetos `amigosolidariosofc` (Next.js, Node 24) e `amigosolidarios` ligados ao mesmo repositório público vazio. Ambos estão sem deployment. A checagem específica posterior confirmou o domínio verificado `amigosolidariosofc.vercel.app` no projeto selecionado; a listagem genérica retornou `domains=[]`. O selecionado mantém SSO nos domínios Vercel. Como um push pode acionar ambos, publicar fica condicionado a impedir impacto no projeto que deve permanecer intacto e validar o acesso dos homologadores. Nenhuma configuração ou recurso remoto foi alterado.

Auditoria 606: build limpo de Preview Vercel passou com `.env.local` temporariamente fora do projeto, `VERCEL_ENV=preview` e variáveis Supabase vazias. O arquivo local foi restaurado; `.env.local` foi confirmado presente. Evidência limitada à compatibilidade de compilação da base 01A; não comprova Auth, backend ou módulos SIGS e não substitui deployment. Nenhum serviço remoto foi alterado.

Auditoria 607: CI agora compila alvos Vercel Preview e Production em steps separados, com `VERCEL_ENV` correspondente e sem chave Supabase. Os dois builds limpos foram executados localmente com `.env.local` fora do projeto e passaram. TC482 formaliza a verificação; o validador exige 482 casos (456 TODO, 26 PASS). Workflow atualizado passou actionlint 1.7.12; 
pm test` 102/102, lint, typecheck, build, audit (0 vulnerabilidades) e `git diff --check` passaram. CI remoto continua pendente porque o repositório GitHub está vazio; nenhum deployment foi criado.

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

Auditoria 622: rechecagem remota confirma que o Supabase Production continua sendo o único projeto Supabase listado e que `amigosolidariosofc` continua sem deployment; Preview permanece sem backend DEV. Na base 01A, foi adicionado `GET /api/ready` para falhar fechado (503) quando URL, chave publishable ou allowlist do Supabase não validam para o alvo Vercel atual. A resposta não expõe configuração e declara apenas validade sintática/allowlist; não testa conectividade nem disponibilidade do banco. 
pm test` passou 105/105, lint, TypeScript e build passaram; a primeira execução de `tsc` encontrou apenas tipos `.next` desatualizados antes do build e passou após a regeneração. Nenhum serviço remoto foi alterado.

Auditoria 623: a tela interna de login está implementada como prévia visual, sem chamada Auth; não há signup público. Chromium local validou viewports 280–390 px, nomes AX, ordem Tab, foco nos títulos ao alternar login/recuperação e contraste 4,76:1 do placeholder. 
pm test` 110/110, lint, typecheck e build passaram. Supabase local está ativo com 0 usuários Auth; o Supabase remoto listado continua sendo apenas Production. O domínio `amigosolidariosofc.vercel.app` está associado/verificado, mas o projeto Vercel não tem deployment; GitHub ainda não possui refs. A branch local `docs/sigs-design` tem alterações não publicadas. Nenhum serviço remoto ou banco foi alterado nesta auditoria; o push de Preview fica pendente até revisão/commit e gates de publicação.

Auditoria 624: revalidação read-only confirmou deployment Preview READY (`target=null`), `/api/health` HTTP 200 com HSTS `max-age=63072000; includeSubDomains; preload` e `/api/ready` HTTP 503 por ausência de Supabase DEV. O único projeto Supabase remoto continua Production; na Vercel as variáveis URL, publishable key e allowlist estão apenas no alvo Production. Revisão estática do código confirmou que o host conhecido de Production é recusado fora do alvo Production, a CSP exige configuração/allowlist validada e os helpers Supabase Auth ainda não têm callsites de negócio. `.env.local` foi inspecionado só pelos nomes das variáveis; valores não foram exibidos. Documentos ativos reconciliados; TC471 permanece TODO para Production; nenhum banco, ambiente remoto ou código de runtime foi alterado nesta auditoria.

Auditoria 625: revisão estática da base 01A reexaminou proxy/CSP, validação de URL e chave Supabase, `/api/health` e `/api/ready`; 
pm audit --audit-level=moderate` retornou zero vulnerabilidades. `git ls-files` encontrou somente `.env.example` como arquivo de ambiente versionado e seus valores estão vazios. Nenhuma falha reproduzível exigiu patch. Cobertura não inclui runtime/Auth/RLS nem histórico remoto; nenhum serviço foi acessado ou alterado.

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

Auditoria 641: removidos os atributos 
ame` dos campos do login de prévia para que um envio sem JavaScript/hidratação não serializasse credenciais em uma query string. O teste SSR e TC487 cobrem a regra. A suíte também revelou o validador documental preso em TC483 e 27 PASS; totais, fixtures e contagem foram alinhados a 487 casos e 31 PASS. 
pm test` 110/110, lint, typecheck e build passaram. Naquele momento, o patch ainda não tinha sido publicado; o redeploy e smoke posterior estão registrados na Auditoria 642. Production e serviços de dados não foram alterados.

Auditoria 642: corrigido o caminho do manifesto após tentativa Preview falhar com `NEXT_NO_VERSION` por prefixo `src/` duplicado. Novo Preview `dpl_BY7vzzmq43r5NTRhZGPAVLwHjXPr` no projeto `amigosolidariosofc` ficou READY com `target=null` e sem alias; smoke `/` 200 confirmou os inputs sem 
ame`, `/api/health` 200 e `/api/ready` 503 esperado sem Supabase DEV. Projeto continua `live=false`; nenhum deployment Production, banco ou variável foi alterado.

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

Auditoria 688 (2026-12-02): revisão de segurança da base 01A/Preview examinou Proxy/CSP, validação e allowlist Supabase, rotas health/readiness, arquivos de ambiente, `.gitignore` e workflow CI. 
pm audit --audit-level=low` retornou 0 vulnerabilidades; somente `.env.example` está versionado entre arquivos de ambiente; workflow limita permissões a `contents: read`, fixa ações por SHA e desativa persistência de credenciais no checkout. Nenhuma falha reproduzível ou correção de runtime encontrada. Limite operacional: `/api/ready` confirma configuração, não disponibilidade Auth/Postgres; manter essa distinção explícita até implementar/validar 01C.

Auditoria 689 (2026-12-02): investigada a divergência em que a árvore CUA anunciava o controle `aria-pressed` como checkbox. HTML da resposta do Preview confirma `<button type="button" aria-pressed="false">`; a semântica publicada é botão toggle, então a discrepância está na representação do adaptador AX. Nenhuma falha de código reproduzida; não houve alteração de runtime. A validação com leitor de tela continua pendente.

Auditoria 690 (2026-12-02): verificada a operação do toggle do Preview sem mouse. Tab levou o foco ao controle e Espaço alternou o estado 0→1→0, mantendo o foco; não foi digitada senha. Evidência cobre operação por teclado, não validação com leitor de tela. Nenhuma alteração de código ou serviço remoto.

Auditoria 691 (2026-12-02): rechecados os estados externos da infraestrutura de Preview. Supabase retorna uma organização Free e somente um projeto Production; Vercel retorna `live=false`, Preview READY e nenhuma implantação Production READY. A tentativa Production continua cancelada e sem alias. Nenhum ambiente ou dado foi alterado; D00-24 continua dependendo da liberação observável da cota.

Auditoria 692 (2026-12-02): inspeção read-only dos logs do Preview; janela `since=1h` foi rejeitada pela retenção do plano Hobby e a consulta corrigida para `since=30m` retornou “No logs found”. Nenhum erro de runtime foi observado nessa janela limitada; histórico anterior não verificado.

Auditoria 693 (2026-12-02): confirmado no Supabase local que `GET /auth/v1/health` com cabeçalho `apikey` publishable retorna HTTP 200. Nenhuma chave registrada, Production consultada ou dado alterado. Implementação de probe no `/api/ready` segue aguardando a escolha de escopo do solicitante.

Auditoria 694 (2026-12-02): `/api/ready` agora exige resposta HTTP 2xx do health Auth antes de retornar ready, usando publishable `apikey`, `cache: no-store` e timeout de 5 s. Testes inicialmente reproduziram 200 falso sem probe, depois cobriram Auth 503 e falha de rede. Smoke local reproduziu timeout com limite de 2 s durante cold start (handler 2,1 s); aumento para 5 s, após aquecimento retorna 200. Suíte 113/113, lint, typecheck e build passaram. Nenhum acesso remoto ou Postgres afirmado; Vercel Preview ainda precisa receber o snapshot atualizado.

Auditoria 695 (2026-12-02): Preview atualizado com TC522. Primeiro deployment `dpl_Ak3UbBqE13suksdkZ2cxannBrZ91` falhou em `missing_pages_app` porque os caminhos tinham prefixo `src/` duplicado; leitura do manifesto confirmou `src/src/src/app`. O manifesto corrigido removeu o prefixo redundante e gerou `dpl_5j7NNe8smoaS3qZpxBG5gEzXD9pT` READY (`target=null`). Smoke autenticado: `/` 200 (pt-BR), `/api/health` 200, `/api/ready` 503 esperado sem configuração Supabase DEV; nenhuma chave ou URL exposta. Nenhuma variável Production, migration, banco, `.env.local` ou branch GitHub foi alterada.

Auditoria 696 (2026-12-02): revisão de segurança identificou que o `fetch` de `/api/ready` seguia redirects por padrão; embora a URL inicial seja validada contra o projeto permitido, um redirect poderia encaminhar a chave publishable. O teste de contrato foi escrito primeiro e falhou; `redirect: "error"` foi adicionado, fazendo o handler responder 503 genérico em vez de seguir o destino. 
pm test` 113/113, lint, typecheck e build passaram. Preview `dpl_CYMVabz4Rm5qHDMjCBTgw9fNAtud` READY (`target=null`); smoke `/` e health 200, readiness 503 por falta de DEV, nenhum host/chave Production na resposta. Sem acesso a Production ou banco.

Auditoria 697 (2026-12-02): pgTAP reproduziu 4 casos de whitespace periférico aceitos por 
ame = btrim(name)` (que só remove espaço ASCII): tab no início/fim de nome de unidade, NBSP final em código e em space final no nome institucional. Migration aditiva `20261202043000_reject_edge_whitespace_names.sql` atualizou as três constraints CHECK para rejeitar whitespace POSIX nas bordas; os 4 casos passaram após aplicação no Supabase local. `supabase test db` 69/69 (50 01B + 19 segurança base), sem reset; Production e dados remotos intocados.

Auditoria 698 (2026-12-02): após aplicar a migration 20261202043000 e executar pgTAP 69/69 sem reset, consulta read-only à stack Supabase local confirmou 1 organização, 0 unidades, 0 vínculos e 0 usuários Auth. Os fixtures da suíte foram revertidos como esperado; nenhum dado real ou serviço remoto envolvido.

Auditoria 699 (2026-12-02): catálogo Supabase local revisado em transação read-only para caminhos de acesso indiretos às tabelas 01B. `public` contém somente `organizations`, `units` e `user_unit_assignments`, todas com RLS; não há views, materialized views ou policies. `anon`, `authenticated` e `service_role` não têm SELECT; as únicas rotinas públicas são os triggers de DELETE/TRUNCATE, `SECURITY INVOKER` e sem EXECUTE para papéis API. Sem alteração de schema, dados ou serviço remoto.

Auditoria 700 (2026-12-02): revalidação atual 
pm audit --audit-level=low` encontrou 0 vulnerabilidades. 
pm ls --depth=0` mostra `@img/sharp-wasm32` e `@emnapi/runtime` como extraneous na árvore Windows; 
pm explain` associa ambos a dependências/variantes WASM opcionais e o lockfile já os descreve como opcionais. Mantidos sem edição manual do lockfile; nenhum teste de aplicação foi executado nesta auditoria.

Auditoria 701 (2026-12-02): revisão da matriz RBAC contra as instruções de hierarquia confirmou os perfis `SUPER_ADMIN`, `DIRECTOR`, `COUNCIL_MEMBER`, `MANAGER`, `DOCTOR` e `NURSE` e a regra explícita de não herança. Diretor e Vereador não compartilham automaticamente permissão/aprovação; cada acesso depende da allowlist por recurso, ação e contexto. Nenhuma divergência encontrada; sem alteração de código ou permissões.

Auditoria 702 (2026-12-02): rechecagem manual em Chrome do Preview `dpl_GA25ztCq4ear5vBYXqcxc8zCiZo7` confirmou navegação por teclado entre campos e ações, foco de título ao alternar login/recuperação e validação nativa de e-mail vazio. Nenhuma credencial foi inserida e nenhum formulário enviado. Evidência apenas desktop; mobile e leitor de tela continuam pendentes.

Auditoria 703 (2026-12-02): revisão read-only do predicado `[[:space:]]` usado nas constraints 01B cobriu 25 codepoints ASCII/Unicode. O banco local reconheceu todos como whitespace e as expressões ancoradas no início/fim também corresponderam. Isso verifica a classe e o padrão, não substitui INSERT/UPDATE de regressão para todos os caracteres; sem mutação ou alteração de migration.

Auditoria 704 (2026-12-02): revisão do alvo de toque no login mediu 20 px de altura para “Esqueci minha senha”. Aplicado `min-h-6` a esse botão e ao retorno de recuperação; teste SSR falhou antes e passou depois, 
pm test` 117/117, lint, typecheck e build passaram. Preview `dpl_9LoSLMNkYKKtLw8QhAFUohFTDihq` READY; Chrome mediu ambos com 24 px. `/api/ready` 503 esperado sem Supabase DEV; Production intocada.

Auditoria 705 (2026-12-02): Supabase CLI atualizada de 3.4.0 para 3.5.0 após confirmar que `supabase/config.jsonc` e o banco local usam PostgreSQL 17.12 (3.5.0 exige 15+). Binário Linux AMD64 verificado pelo SHA-256 oficial; cópia de retorno 3.4.0 preservada. Runtime antigo recusou a primeira execução antes de iniciar testes; stack local parada preservando volume, retomada com `--frozen`, config sem drift e pgTAP 69/69. O startup exato do workflow (`--runtime docker --preparation on-demand --frozen`) passou localmente e YAML parse passou. Workflow CI alinhado para 3.5.0; remoto não executado por falta de refs. Sem alteração em Production.

Auditoria 706 (2026-12-02): revalidação funcional do Preview `dpl_DmebWPhVgFm38se3noQTZwvAgYT7` confirmou pelo DOM que o autocomplete do e-mail alterna de `username` no login para `email` na recuperação. Os dois fluxos, em 280/320/390 px, não têm overflow horizontal; os links permanecem em uma linha e os alvos medem 24 px. Nenhuma credencial ou formulário foi enviado; sem alteração de código, banco ou Production.

Auditoria 707 (2026-12-02): teste HTTP sem sessão confirmou que o Preview `dpl_DmebWPhVgFm38se3noQTZwvAgYT7` retorna 302 para `vercel.com` SSO; o alias padrão do projeto não está associado e retorna 404. Nenhum cookie/segredo foi enviado nem alteração de configuração aplicada.

Auditoria 708 (2026-12-02): corrigida a enumeração anterior de `[[:space:]]`, que registrara 25 codepoints; a consulta ao PostgreSQL local encontrou 29, incluindo U+001C–U+001F. PgTAP ampliado para exercitar os 29 como valor vazio, prefixo e sufixo nos três campos sujeitos às constraints; `supabase test db` passou 72/72 (53 01B + 19 privilégios). Rollback confirmado por consulta read-only (1 raiz, zero unidades, vínculos e Auth users). Nenhuma alteração de migration ou ambiente remoto.

Auditoria 709 (2026-12-02): pgTAP de segurança padrão ampliado para falhar se qualquer tabela permanente existente em `public` ficar sem RLS; `supabase test db` passou 73/73 (53 01B + 20 segurança) no stack local, com transação revertida e sem reset. Os privilégios padrão seguem revogados, sem migrations de schema ou acesso remoto nesta revisão.

Auditoria 710 (2026-12-02): pgTAP de privilégios também passou a rejeitar qualquer função em `public` executável por `anon`, `authenticated` ou `service_role`, incluindo grants explícitos de migrations futuras. Suíte local passou 74/74 (53 01B + 21 segurança); sem reset, migration ou acesso remoto.

Auditoria 711 (2026-12-02): revisão estática do login visual e `GET /api/ready`. Formulário não chama Auth nem envia credenciais; prontidão não expõe detalhes e só confirma alcance do Auth, sem afirmar disponibilidade de Postgres. Nenhum defeito reproduzível no recorte; nenhum teste de runtime executado e nenhuma alteração de código/serviço.

Auditoria 712 (2026-12-02): alinhado o bloqueio de vulnerabilidades do workflow CI de `moderate` para `low`, igual ao limiar das últimas verificações locais. `git diff --check` passou; execução do CI remoto continua pendente porque o GitHub está sem refs.

Auditoria 713 (2026-12-02): revisão estática das migrations e pgTAP 01B cobriu singleton/proteção da raiz, FKs, unicidade de código, RLS/grants e proteção contra DELETE/TRUNCATE. Nenhum defeito novo reproduzível no recorte; encerramento/reatribuição auditável continua condicionado à decisão D00-15. Nenhuma consulta ou mutação de banco/teste foi executada nesta revisão.

Auditoria 714 (2026-12-02): revisão estática da página, metadados e segurança de resposta encontrou `lang=pt-BR`, título/descrição, CSP com `frame-ancestors 'none'`/`form-action 'self'` e headers 
osniff`, `X-Frame-Options: DENY` e `Referrer-Policy`. Nenhuma falha reproduzível; HSTS em Production depende de deployment Production ainda inexistente. Sem alteração de código/serviço ou teste de runtime.

Auditoria 715 (2026-12-02): 
pm audit --audit-level=low` retornou zero vulnerabilidades. 
pm ls --depth=0` terminou sem erro e repetiu `@emnapi/runtime`/`@img/sharp-wasm32` como `extraneous`, já associado em revisão anterior a dependências WASM opcionais; lockfile preservado.

Auditoria 716 (2026-12-02): conteúdo versionado rechecado com `git ls-files`; somente `.env.example` entre arquivos `.env`, nenhum segredo/chave privada nem dependência/artefato de build versionado. `git check-ignore -v .env.local` confirmou exclusão pela regra `.env*`. Nenhum conteúdo local de ambiente foi aberto.

Auditoria 717 (2026-12-02): reconciliadas contagens atuais entre `PARTE_01_M01.md` e `PLANO_DE_TESTES.md`: estado vigente 74/74 (53 01B + 21 segurança); 72/72 permanece descrito como histórico daquela rodada. `git diff --check` passou; sem mudança de código, testes ou banco.

Auditoria 718 (2026-12-02): reconsulta Vercel read-only confirmou Preview mais recente `dpl_DmebWPhVgFm38se3noQTZwvAgYT7` READY (`target=null`) e única implantação Production `dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x` CANCELED. Sem alteração de deployment, alias ou configuração.

Auditoria 719 (2026-12-02): smoke HTTP autenticado do Preview: `/` 200 com `lang=pt-BR`, `/api/health` 200 e `/api/ready` 503 por configuração Supabase inválida/ausente. Headers incluem CSP, 
o-store`, 
osniff`, `X-Frame-Options: DENY` e HSTS. Evidência não cobre interação de navegador nem Production; sem alteração remota.

Auditoria 720 (2026-12-02): duas respostas do Preview vieram de cache HIT (`public, max-age=0, must-revalidate`); em ambas o nonce de HTML/script/style correspondeu ao CSP daquela resposta e mudou entre respostas. Página atual não contém dados de usuário; rever cache por rota antes de implementar conteúdo autenticado. Sem alteração de código/configuração.

Auditoria 721 (2026-12-02): Chrome tab `290284866` confirmou a URL do Preview READY e expôs árvore de acessibilidade com rótulos de e-mail/senha e nomes dos botões. Superado o bloqueio anterior de confirmar a URL para inspeção read-only; nenhuma interação foi executada e leitor de tela continua pendente.

Auditoria 722 (2026-12-02): interação desktop no Chrome confirmou a ordem de foco por Tab, a transição login/recuperação com foco nos títulos e o toggle de senha vazia; nenhum dado foi digitado nem formulário enviado. Leitor de tela segue pendente.

Auditoria 723 (2026-12-02): botão “Entrar” com campos vazios disparou validação nativa (“Preencha este campo”), focou o e-mail e manteve a URL. Nenhum dado inserido ou formulário enviado; sem mudança de código/serviço.

Auditoria 724 (2026-12-02): recontagem por identificador único do `PLANO_DE_TESTES.md` confirmou 523 casos, 456 TODO e 67 PASS; o parser considerou o rótulo especial `PASS:` de TC469. Não havia divergência no resumo.
Auditoria 725 (2026-12-02): revisão estática de `GET /api/ready` confirmou allowlist por ambiente, redirect bloqueado, timeout de 5 s, 
o-store` e erro genérico sem detalhes. A rota verifica alcance de Auth, não Postgres, distinção mantida nos documentos. Sem falha nova e sem testes de runtime nesta revisão.
Auditoria 726 (2026-12-02): revisão estática de `readSupabasePublicConfig` não encontrou bypass da allowlist ou SSRF reproduzível; host remoto exige HTTPS e aprovação exata, credenciais/porta/path/query/hash são rejeitados e o host Production é bloqueado fora de Production. Loopback limitado ao Supabase local em development. Nenhum teste de runtime executado.
Auditoria 727 (2026-12-02): revisão estática do Proxy/CSP não encontrou falha nova; nonce criptográfico por requisição propagado ao render e response, exceções de desenvolvimento isoladas ao alvo local e headers básicos globais. Nenhum teste dinâmico executado nesta revisão.
Auditoria 728 (2026-12-03): após atualizar os registros de checklist, segurança e prontidão, 
pm test -- src/lib/quality/requirements.test.ts` passou com 41/41; matriz Q/TC e resumos documentais sem divergência detectada.

Auditoria 729 (2026-12-03): TC519 tinha expectativa obsoleta de `aria-pressed="false"`, em conflito com o componente atual, que usa o texto visível “Mostrar”/“Ocultar” como nome acessível e remove estado/label redundantes. Navegador local confirmou alternância de nomes e foco estável; teste SSR confirma ausência dos atributos redundantes. Plano/checklist alinhados; leitor de tela segue não testado.

Auditoria 730 (2026-12-03): revisão do guard Supabase reproduziu quatro caminhos indiretos que escapavam à detecção: alias ligado diretamente a import dinâmico, export chamado dentro de callback `.then()`, encadeamento de `.bind()` e `Reflect.apply()` sobre função ligada. Revisão independente encontrou ainda destructuring do export no callback `.then()`. Cobertura ampliada em TC488/TC507/TC508 e correções no guard; suíte focada 16/16 e completa 129/129, lint, typecheck e build passaram. Teste negativo adicional confirma que parâmetro homônimo em escopo irmão não é classificado como client dinâmico. Matriz de aceite permanece 523 IDs (456 TODO/67 PASS); CI GitHub e deployment Production continuam pendentes. Nenhum serviço remoto alterado.

Auditoria 731 (2026-12-03): duas auditorias independentes confirmaram zero vulnerabilidades atuais em 
pm audit`, ausência de Auth real por gates D00 e ausência de deployment Production ativo/integração Preview-Supabase DEV. O checklist e o resumo 01A tinham totais vigentes antigos (122 testes/guard 9/9); atualizados para 129/16, preservando linhas históricas. Teste de rastreabilidade 41/41 e `git diff --check` passaram; sem mudança em serviços remotos.

Auditoria 732 (2026-12-03): revisão independente do schema 01B e do fluxo visual de login/recuperação não encontrou falha reproduzível. A cobertura automatizada da UI permanece SSR/autocomplete (2/2); foco, recuperação, toggle de senha e validação nativa têm evidência manual registrada. O checklist foi atualizado para explicitar essa divisão; nenhum código ou banco alterado.

Auditoria 733 (2026-12-03): estado remoto revalidado: repositório GitHub sem branches, único Supabase visível é o alvo Production, Vercel Preview READY e único deployment Production CANCELED. Leitura dos eventos/logs do deployment falhou com 403; CLI Vercel não está instalada localmente, portanto não foi possível confirmar a causa do cancelamento. Nenhuma configuração ou deployment foi alterado.

Auditoria 734 (2026-12-03): comparação da hierarquia definida pelo solicitante com o baseline encontrou que Medicina e Enfermagem estavam implícitas dentro de “executores/operadores”. Baseline e especificação agora as nomeiam após Gerência e Recepção, seguidas das demais funções executoras/operadoras. Mantida a regra de não herança automática; nenhum acesso foi concedido.

Auditoria 735 (2026-12-03): a cobertura de TC485 no login/recuperação era apenas manual para transições. Incluído `happy-dom` 21.0.4 como dependência de teste fixada; dois testes de interação validam foco, troca de telas, limpeza da senha, validação e ausência de chamadas de rede. 
pm ci`, suíte 131/131 (login 4/4), lint, typecheck, 
pm audit --audit-level=low` (0 vulnerabilidades), build e rastreabilidade 41/41 passaram. Sem Auth real, dados reais ou alterações remotas.

Auditoria 736 (2026-12-03): TC485 ampliado com teste automatizado para campos obrigatórios no login. Submissão sem e-mail ou sem senha não mostra resultado e não chama a rede; após campos válidos, a tela segue apenas em modo de prévia. Login focal 5/5, suíte completa 132/132, lint e typecheck passaram; `git diff --check` e rastreabilidade registrados após atualizar os totais. Sem alteração de autenticação.

## Auditoria 737 — Preview Vercel atualizado (2026-12-03)
Deployment dpl_42mL5B6YYqSHsNVjRJD7Cu2ic5Ai READY em https://amigosolidariosofc-eo3bwgntz-dinheirodegraca013-specs-projects.vercel.app/. Smoke autenticado: raiz 200, lang=pt-BR; /api/health 200; /api/ready 503 com supabaseConfiguration=invalid. Confirma publicação da interface em Preview, não prontidão para uso com autenticação. Supabase Production, deployment Production e GitHub não alterados.

## Auditoria 738 — allowlist imutável para Supabase Production (2026-12-03)
Reprodução: ambiente Production aceitava qualquer host quando a URL e `NEXT_PUBLIC_SIGS_SUPABASE_PRODUCTION_HOST` eram trocados juntos. A allowlist de runtime agora aceita apenas `ephujmowttoqckmlizpm.supabase.co`; outros valores deixam o projeto não confirmado e não ampliam a CSP. TC524 criado. 
pm test` 133/133, lint, typecheck e `git diff --check` passaram. O teste é unitário: nenhuma variável Vercel ou projeto Supabase remoto foi alterado.

Auditoria 739 (2026-12-03): a configuração Supabase de Production foi endurecida para aceitar somente `ephujmowttoqckmlizpm.supabase.co` como host autorizado; substituição simultânea da variável e URL reproduzida e bloqueada. TC524 criado; suíte 133/133, rastreabilidade 41/41, lint, typecheck e build local passaram. A mudança foi publicada em Preview `dpl_J21ah5bRbiqEtfFX31tp35YLEcWP` (READY, `target=null`, sem alias Production); build remoto concluído, página e health 200, readiness 503 esperado sem Supabase DEV. Nenhuma variável, database Production, GitHub ou alias de produção foi alterado.
## Auditoria 740 — rechecagem do Supabase DEV (2026-12-03)
A listagem atual mostra uma organização (`amigosolidarios`) e somente o projeto `ephujmowttoqckmlizpm` em `ACTIVE_HEALTHY`, classificado como Production. Nenhum DEV é listado. A API não expõe a cota total/compartilhada nem confirma sua liberação; não foi feita nova tentativa de criação nem alterado plano. D00-24 continua pendente.

Auditoria 741 (2026-12-03): TC524 agora cobre no Proxy o caso de URL e allowlist Production alteradas juntas; a CSP não inclui origem Supabase alternativa. TC485 ganhou teste DOM de `form.requestSubmit()` além do teste de clique, sem envio à rede. Suíte completa 135/135, login 6/6, Proxy CSP 9/9, rastreabilidade 41/41, lint, typecheck e `git diff --check` passaram. Nenhum dado real, Auth ou ambiente remoto utilizado.

Auditoria 742 (2026-12-03): 
pm audit --audit-level=low` retornou 0 vulnerabilidades. 
pm ls --depth=0` mostrou duas cópias classificadas como extraneous (`@emnapi/core`, `@img/sharp-wasm32`); a explicação do npm identifica o primeiro como arquivo de suporte WASM opcional bundled pelo Tailwind, e 
pm prune --dry-run` não indicou remoção. Nenhum lockfile/dependência foi alterado. `git diff --check` passou.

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
Reconciliado o `package-lock.json` após o build remoto com 
pm ci` falhar em `@emnapi/runtime@1.11.3`; Vercel concluiu o build com 
pm install` e o lockfile presente no deployment. A versão `dpl_FMSsk2LUHBqpdUasdjwbvkbFUTuQ` está READY (`target=null`); smoke autenticado `/` 200 com `lang=pt-BR` e região persistente `aria-live`, `/api/health` 200, `/api/ready` 503 sem configuração DEV. Após a atualização do lockfile: testes 138/138, lint, typecheck, build, 
pm audit` (0 vulnerabilidades) e `git diff --check` passaram. Dois envios incompletos anteriores falharam (`NEXT_NO_VERSION` ao enviar só o lockfile e 
pm ci` no manifesto completo); nenhum deles alterou Production.

## Auditoria 749 — publicação GitHub isolada segue indisponível (2026-12-03)
Repo `dinheirodegraca013-spec/AMIGOSOLIDARIOS` segue vazio, sem branches. `create_file` inicializaria o default `main`; `create_branch`/`create_commit` requerem base existente. Os projetos Vercel `amigosolidariosofc` e `amigosolidarios` estão ligados ao mesmo repositório, então não inicializar o repo sem um plano que proteja o projeto irmão. O deploy direto da API no Preview SIGS continua funcionando; nenhum commit, branch ou configuração foi alterado.

## Auditoria 750 — npm ci reproduzível na prévia (2026-12-03)
Build com 
pm ci` do npm pré-instalado no Vercel falhou solicitando `@emnapi/runtime@1.11.3`, enquanto 
pm install` teve êxito. O ambiente local usa npm 11.6.2 e 
pm ci --dry-run` passou após sincronização do lockfile. Fixado o instalador do Preview como 
px --yes npm@11.6.2 ci`: deployment `dpl_DsaNPLUdiaTeCB1fDqRWMZbkPKpu` ficou READY; logs confirmam 106 pacotes instalados e build Next.js. Smoke `/` 200 com live region, `/api/health` 200 e `/api/ready` 503 sem Supabase DEV. O hash SHA-1 local do lockfile corresponde ao UID publicado. Nenhuma alteração em Production.

## Auditoria 751 — CI alinhado ao npm validado no Vercel (2026-12-03)
O job `verify` em `.github/workflows/ci.yml` agora instala com 
px --yes npm@11.6.2 ci`, a mesma versão que concluiu a instalação limpa na prévia. Isso remove a divergência de versão que fazia o npm padrão do Vercel recusar o lockfile. `git diff --check` passou; actionlint não está instalado neste workspace. CI remoto continua sem execução porque o repositório GitHub está vazio.

## Auditoria 752 — comando de instalação fixado na configuração Vercel (2026-12-03)
Atualizada a configuração do projeto `amigosolidariosofc` para 
px --yes npm@11.6.2 ci` após validar o mesmo comando em build Preview READY. A reconsulta confirma que `dpl_DsaNPLUdiaTeCB1fDqRWMZbkPKpu` continua sendo o Preview mais recente e READY (`target=null`); nenhum deployment, domínio, variável ou projeto Production foi promovido ou alterado.

## Auditoria 753 — smoke remoto de headers e dados do login (2026-12-03)
Revalidada a prévia `dpl_DsaNPLUdiaTeCB1fDqRWMZbkPKpu`: raiz 200 com `lang=pt-BR`, live region persistente, inputs sem 
ame` e nonce CSP do HTML igual ao CSP; diretivas `form-action 'self'`, `frame-ancestors 'none'`, `object-src 'none'`. `/api/health` 200 com 
o-store`, HSTS, 
osniff`, `X-Frame-Options` e `Referrer-Policy`; `/api/ready` 503 com resposta genérica, sem detalhes de URL/chaves. Sem vazamento ou regressão reproduzível; nenhuma configuração foi alterada neste smoke.

## Auditoria 754 — limite Supabase sem inventário de cota no conector (2026-12-03)
Reconsulta confirmou plano Free, somente o projeto Production listado, nenhum projeto DEV, Preview sem configuração Supabase e nenhum deployment Production READY. O catálogo Supabase conectado oferece somente `list_projects`/`get_organization` para esse diagnóstico; não há consulta de quota nem lista de projetos pausados para explicar o contador de 2 projetos ativos. Não houve nova tentativa de criação nem qualquer pausa. Próximo passo externo: revisar o painel Supabase da organização e liberar um slot gratuito sem pausar Production.

## Auditoria 755 — custo da varredura do guard Supabase (2026-12-03)
A execução completa reproduziu timeout em 1 de 145 testes: o scan da aplicação passava pela análise de shadowing em toda chamada. A hipótese foi confirmada pelo fluxo: `hasShadowedReservedParameter` varria escopos antes de confirmar qualquer referência ao client. Reordenado para executar a análise cara somente em chamadas candidatas; 
pm test` passou 145/145 em 5,56 s. 
pm audit --audit-level=low` encontrou 0 vulnerabilidades; lint, typecheck, build e `git diff --check` passaram. Primeira checagem lint identificou somente formatação, corrigida com Biome. Nenhuma alteração Supabase/Vercel/GitHub; Production permanece CANCELED.

## Auditoria 756 — negação direta de DML para papéis API em 01B (2026-12-04)
Na stack Docker local indicada por D00-23, psql conectou ao banco codex/sigs-foundation-preview em 172.17.0.3:5432, sem exibir credenciais. Estado inicial lido: uma organização e zero unidades. Tentativas transacionais de SELECT, INSERT, UPDATE, DELETE e TRUNCATE em public.units foram negadas aos papéis anon, authenticated e service_role (15/15). A contagem final de unidades permaneceu zero. Evidência parcial de TC473; gates D00-01/03/13/14/15/16/18, owner/Super Admin e rotas API/RPC/grants/defaults continuam pendentes. Production não foi acessada.

## Auditoria 757 — ACL direta nas três tabelas 01B (2026-12-04)
Na stack Docker local de D00-23, psql realizou 45 tentativas transacionais: SELECT, INSERT, UPDATE, DELETE e TRUNCATE contra organizations, units e user_unit_assignments, como anon, authenticated e service_role. Todas foram negadas por permissão. Contagens antes/depois: 1 organização, 0 unidades, 0 vínculos, 0 usuários Auth. Evidência parcial de TC473; o caso permanece TODO para D00-01/03/13/14/15/16/18, owner/Super Admin e caminhos API/RPC/grants/defaults. Production não foi acessada.
## Auditoria 758 — revalidação da tela visual de login (2026-12-06)


pm test -- src/app/login-form.test.ts` passou 9/9; lint verificou 29 arquivos sem ajustes e 
pm run typecheck` passou. Nenhum código foi alterado. A execução valida somente a UI local; não comprova Supabase Auth, sessão, recuperação, MFA, bootstrap nem autorização. Esses itens permanecem bloqueados pelos critérios institucionais 01C/D00-15/16.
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
Docker Desktop não foi encontrado nos caminhos padrão; Docker, Podman, `psql`, `postgres`, `initdb` e `pg_prove` não estão disponíveis e não há listener nas portas locais esperadas. O bloqueio do pgTAP continua sendo o WSL indisponível. A suíte documental 
pm test -- src/lib/quality/requirements.test.ts` passou 41/41 após as correções de status; `git diff --check` passou. Nenhum serviço remoto ou configuração Windows foi alterado.

## Auditoria 769 — revisão estática das constraints de whitespace 01B (2026-12-06)
A migration e TC523 cobrem 29 codepoints `[[:space:]]` para instituição, unidade e código, nos casos somente whitespace e nas duas bordas. Nenhum defeito estático encontrado. O pgTAP 74/74 de 2026-12-04 não foi repetido porque WSL continua indisponível; nenhum DDL ou dado foi alterado.

## Auditoria 770 — validar rastreabilidade após registros da auditoria 01B (2026-12-06)

pm test -- src/lib/quality/requirements.test.ts` passou 41/41 após as atualizações do checklist, backlog e auditoria documental. Isso valida a consistência documental coberta pelo teste; não reexecuta pgTAP nem homologa a Parte 01.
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
Revistos `src/proxy.ts`, `src/lib/security/csp.ts`, `src/app/api/ready/route.ts` e 
ext.config.ts`. Não foi encontrado defeito concreto nesse recorte: alvo não classificado fecha a origem Supabase na CSP; readiness usa chave publicável, timeout, bloqueio de redirect e respostas genéricas; não há autenticação conectada. Escopo parcial, sem testes e não equivale a auditoria global; login ainda é visual. Nenhum arquivo de aplicação ou serviço remoto foi alterado.

## Auditoria 783 — revalidar Vercel Preview e Production (2026-12-08)
Vercel confirmou projeto `amigosolidariosofc` `live=false`; deployment mais recente `dpl_7CXo6XjuEGBBTcR7C9pKxeADcxni` segue READY (`target=null`). Fetch autenticado do Preview `/api/ready` retornou 200, configuração Supabase válida e Auth DEV alcançável; não comprova login ou Postgres. O único deployment `target=production` é `dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x`, CANCELED. GET direto a `amigosolidariosofc.vercel.app` retornou 404. Nenhuma configuração ou deployment alterado.

## Auditoria 784 — reconciliar autorização sintética e gate formal D00-24
A revisão das decisões confirmou que D00-24 ainda descrevia integração Auth/Preview como bloqueada antes de qualquer implementação, apesar da autorização explícita do solicitante em 2026-12-08 para Auth técnico DEV/Preview com conta sintética sem privilégios. Corrigidos o registro e a Etapa 00: esse escopo limitado pode seguir após a revisão do plano; homologação de usuários reais, dados de negócio, operações institucionais e Production continua pendente. Nenhuma configuração remota foi alterada.

## Auditoria 785 — confirmar estado atual do GitHub/CI
Consulta read-only ao repositório `dinheirodegraca013-spec/AMIGOSOLIDARIOS` retornou `size=0`, `default_branch=main` e busca de branches vazia. CI remoto ainda não pode executar por falta de refs/workflow publicado. Nenhuma branch, arquivo ou commit foi criado; atualização registrada no checklist.

## Auditoria 786 — conferir hierarquia RBAC registrada contra as decisões do solicitante
Revisão estática de `ESCOPO_BASELINE.md`, `MATRIZ_RBAC.md`, `MAPA_RBAC_RECURSOS_ACOES.md` e D00-15/16 confirmou `DIRECTOR` e `COUNCIL_MEMBER` como papéis distintos no mesmo nível; vereador não herda permissões da Direção. Hierarquia não concede herança automática; gerência e perfis clínicos recebem somente ações explícitas, e medicina/enfermagem têm registros separados por profissão/vínculo. A matriz segue proposta, sem homologação ou autorização ativa em runtime. Nenhum código, grant ou migration foi alterado.

## Auditoria 787 — revalidar advisories de dependências

pm audit --audit-level=low` consultou o manifesto/lockfile atual e retornou 0 vulnerabilidades conhecidas pelo registry. Nenhum pacote foi atualizado. A verificação não cobre segurança de runtime, configuração/Auth nem advisories não publicados.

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
Os testes existentes de redirect cobrem local, host Preview canônico, desvios e Production fail-closed. O Preview READY atual passa `/api/ready` (200, 
o-store`, Auth alcançável, CSP), porém a raiz ainda é a prévia visual antiga e `/mfa`/enrollment retornam 404. A sessão de navegador não abriu o painel Auth DEV; notificação `mfa_factor_enrolled` não verificada. Não há branch remota codex/sigs-foundation-preview e a pasta local não está linkada ao Vercel CLI; pelo escopo vigente sem commit/push/branch change, não é possível publicar este worktree via Git. O único deployment Production listado está CANCELED. Nenhuma mudança remota. Task 5 segue bloqueada na atualização do Preview e na leitura do ajuste Auth; nenhum teste real de Auth/TOTP foi feito.

## Auditoria 797 — restringir Auth à conta sintética aprovada (01C Task 5, passo 2a)
Criado `SIGS_DEV_AUTH_TEST_USER_ID` server-only, validado como UUID e fail-closed se ausente/malformado. Login só entrega cookies ao UUID configurado; workspace e enrollment/challenge TOTP conferem o mesmo usuário. Revisão independente encontrou cookies staged repassados após erro/exception Auth; testes RED reproduziram os dois casos e o handler passou a descartar cookies não confirmados. Verificação final: sign-in 20/20, suíte 294/294, typecheck, Biome focado e `git diff --check` passaram. Sem conta criada, email, alteração remota ou Production. Restam provisionamento sintético suportado, publicação autorizada no Preview, leitura do setting MFA antes de TOTP real e smoke DEV/Preview.

## Auditoria 797 — hardening de recovery grants (01C Task 6)
Migration aditiva aplicada somente ao Supabase DEV após ensaio rollback-only 18/18 e revisão independente. A migration bloqueia writers, elimina expirados antes da deduplicação, preserva o `claimed` válido de maior expiração, impõe UNIQUE(user_id, session_id), limita pruning ao usuário autenticado e torna emissão idempotente sem estender expiração. PgTAP pós-aplicação: limites 14/14, ensaio dedupe 4/4 e regressão anterior 28/28; expectation antiga corrigida para preservar expirados de outros usuários. RLS ativo, 0 grants, RPC issue invoker, cleanup definer restrito e sem EXECUTE para anon; migration registrada. Production intocada.

## Auditoria 798 — configuração de allowlist no Vercel Preview (01C Task 5)
Consulta somente leitura ao projeto `amigosolidariosofc` não encontrou `SIGS_DEV_AUTH_TEST_USER_ID` em nenhum target. Isso é fail-closed e esperado até haver conta sintética provisionada pelo fluxo suportado do Dashboard; depois, configurar Preview apenas. O login do Dashboard abriu OAuth GitHub e aguarda o usuário concluir a autenticação interativa no Edge. Nenhum valor de ambiente, conta, email ou deployment foi alterado; Production intocada.

## Auditoria 799 — impedir acúmulo de fatores TOTP abandonados (01C Task 4)
Revisão local identificou que repetir enrollment após abandonar o QR criava outros fatores `unverified`, sem remover os anteriores; também não havia bloqueio se cleanup falhasse. Testes RED confirmaram os dois casos. Implementado cleanup sequencial apenas de fatores TOTP não verificados do usuário sintético antes de novo enrollment; qualquer erro ou resposta inconsistente aborta. Fatores verificados são preservados (Supabase exige AAL2 para removê-los) e fatores de outros tipos não são tocados. Testes cobrem múltiplos pendentes, ordem e preservação de phone; GREEN: MFA 26/26. Timeout da varredura global subiu de 5s para 15s após uma execução exceder 5s sob 25 workers; a suíte completa passou 297/297, além de typecheck, Biome focado e `git diff --check`. Nenhuma mudança remota/Production.

## Auditoria 800 — exigir AAL2 antes de abrir workspace com MFA ativa
Teste de fluxo revelou que autenticação por senha chegava ao workspace mesmo quando Supabase retornava `currentLevel=aal1` e 
extLevel=aal2`, tornando possível pular o desafio. Workspace agora consulta `getAuthenticatorAssuranceLevel()`, redireciona esse caso para `/mfa` e nega com retorno a login se a consulta falhar ou vier incompleta/desconhecida. Testes também confirmam que contas sem step-up requerido continuam no workspace. GREEN: suíte 301/301, typecheck, 
pm run build` (rotas `/mfa` e `/workspace` geradas), Biome focado e `git diff --check`. Supabase define `aal1 → aal2` quando há etapa adicional pendente ([guia MFA](https://supabase.com/docs/guides/auth/auth-mfa)). Sem configuração ou deploy remoto; Production intocada.

## Auditoria 801 — limitar corpos de requisição dos endpoints Auth
Os quatro endpoints (`sign-in`, `recover`, `update-password`, `mfa/challenge`) faziam parse JSON sem teto comum. Adicionado `readAuthJson()` com limite byte a byte de 32 KiB, checagem antecipada de Content-Length, cancelamento do stream em excesso e decodificação UTF-8 fatal; tamanho excedido retorna 413 e conteúdo inválido 400, sem chamar Auth. RED antes da implementação; testes validam streaming/cancelamento e que sign-in excedido não alcança Supabase. GREEN: 53/53 focados, 307/307 suíte, build, Biome e diff check. Nenhuma alteração remota/Production.

## Auditoria 802 — limitar fragmentação vazia do parser Auth
Revisão do novo parser achou que um stream podia emitir fragmentos vazios ilimitados: o limite por bytes era insuficiente e uma lista de chunks poderia crescer sem carregar dados. Antes da correção, teste RED confirmou que todos os fragmentos eram consumidos sem cancelamento. O parser passou a gravar em buffer byte fixo e rejeitar/cancelar após 32 fragmentos vazios consecutivos; streams alternados continuam limitados pelo teto de bytes. GREEN: parser 6/6, suite completa 308/308, build, typecheck, Biome focado e `git diff --check`. Nenhuma operação remota ou Production.

## Auditoria 803 — lint global e higiene de mudanças staged
Após as correções, 
pm run lint` examinou 64 arquivos e retornou exit 0; 14 mensagens foram apenas sugestões informativas de estilo. `git diff --cached --check` também passou. O worktree já continha mudanças staged/unstaged de tarefas anteriores e foi preservado; nenhuma alteração foi commitada/publicada.

## Auditoria 804 — concluir logout local diante de falha de revogação
Auth-js remove a sessão deste dispositivo antes de solicitar a revogação do refresh token; se a chamada de revogação falha, o endpoint devolvia 503 embora também removesse o cookie local. A UI tratava todo 503 como logout falho e deixava a pessoa no workspace. Agora o endpoint informa `localSignedOut` apenas quando detecta o cookie de sessão Supabase expirado; a UI volta ao login com mensagem genérica de revogação não confirmada. Sem cookie removido, permanece no workspace com erro. Testes RED/GREEN da rota, botão e aviso do login. Suíte 312/312, build, lint (65 arquivos; 14 infos, 0 erros), typecheck e staged/unstaged diff checks passaram. Nenhuma mudança remota.

## Auditoria 805 — limpar sessão OTP nos resultados terminais de recuperação
O fluxo de recuperação limpava seu próprio marker, mas em falha/uncertainty após claim deixava a sessão Auth gerada pelo link. Isso podia manter o navegador autenticado mesmo exigindo outro link para repetir a troca. Agora, depois de confirmar que usuário e `session_id` correspondem ao marker, claim consumido/erro e atualização de senha rejeitada/incerta disparam `signOut({scope:"local"})`; o caminho de sucesso usa o mesmo helper. Sessões divergentes não são encerradas. Teste RED/GREEN, incluindo cookie local removido mesmo quando a revogação remota falha. Verificação: focused 9/9, full suite 313/313, build, typecheck, lint (14 infos, 0 erros), diff checks. Sem mudanças Supabase remotas ou Production.

### Fix round 1 — correções após revisão independente
Atualizados os testes com expiry deliberadamente distinto do default de 
ow()` e fixture de rehearsal contendo claim vencido, claim válido de expiração curta, claim válido de expiração longa e active duplicado. Migration agora adquire `SHARE ROW EXCLUSIVE` antes do cleanup/dedupe e mantém o lock até criar o índice unique; apaga expirados antes de ranquear, prefere claimed válido e o claimed de maior expiração. RED/GREEN pgTAP segue pendente por indisponibilidade local; nenhuma operação remota ou aplicação de migration foi feita. `git diff --check` refeito após mudanças.

## Auditoria 807 — Preview ainda não executa a autenticação local
Rechecagem read-only do deployment READY confirma `/api/ready` 200 (Supabase configurado/Auth alcançável) e página de login 200, mas GET em `/api/auth/sign-in`, `/api/auth/recover`, `/api/auth/mfa/enroll` e `/api/auth/update-password` retorna 404. Portanto as rotas Auth implementadas no worktree ainda não estão no Preview; readiness do provedor não equivale a login funcional. Nenhuma credencial foi enviada ou alteração remota feita. Publicação do Preview segue pendente de sincronizar a branch/repositório e configurar a conta sintética/allowlist; Production permanece fora do escopo.

## Auditoria 808 — alinhar as migrations Auth ao histórico DEV
O histórico do Supabase DEV registra as versões `20261209002056_sigs_recovery_grants` e `20261209071345_sigs_auth_recovery_grant_limits`, mas os dois arquivos locais tinham timestamps divergentes. Leitura do catálogo confirmou o estado esperado: tabela privada com RLS, índice UNIQUE, zero registros e funções issue/claim/consume invoker com cleanup definer limitado a `auth.uid()`; advisor de segurança retornou zero lints. Arquivos renomeados para coincidir com as versões aplicadas; plano 01C atualizado. Não reapliquei SQL. A sincronização completa de migrations ainda exige `supabase migration list` local/remote quando a stack WSL estiver disponível. Teste documental 41/41 e diff checks passaram.

## Auditoria 809 — corrigir instalação Linux e publicar Auth no target staging
O primeiro deploy direto de Preview falhou em 
pm ci` por omissão de `@emnapi/runtime@1.11.3` no lockfile (dependência opcional exigida pelo fallback WASM). O lockfile/package manifest foram ajustados e a validação Linux dry-run passou. Vercel deployment `dpl_6BvWSG7aRt6222TWhPADrT67d9cH` está READY em `staging`; build remoto instalou 108 pacotes, reportou 0 vulnerabilidades e compilou o Next.js. Fetch autenticado confirmou login em `/` e readiness `/api/ready` 200, com Supabase/Auth alcançável; GET nas rotas POST-only retornou 405 esperado e confirmou os paths `/api/auth/sign-in` e `/api/auth/recover` ativos. Testes locais: 313/313, lint 0 erros (14 sugestões), typecheck, audit 0 vulnerabilidades e build passaram. Ainda sem login end-to-end: conta sintética e allowlist ausentes até autenticação/configuração manual no Supabase Dashboard. Production não foi alterada.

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
O teste 
pm test -- src/lib/quality/requirements.test.ts` passou 41/41 após atualizar checklist, plano e estado da Parte 01; `git diff --check` passou nos documentos. Nenhum código/serviço foi alterado por esta validação.

## Auditoria 822 — corrigir resumo SSR/Auth supersedido
`PARTE_01_M01.md` dizia que o Proxy aplicava apenas CSP e que `createSupabaseServerComponentClient` não tinha callsite real, apesar da implementação 01C. O resumo agora descreve refresh pelo Proxy, cookies/headers propagados e callsite limitado a workspace; `PLANO_DE_TESTES.md` esclarece que TC472 ainda aguarda homologação E2E de sessão real nos contextos RSC/Action/Handler. Rastreabilidade 41/41 e `git diff --check` passaram. Sem código, schema ou serviço alterados.

## Auditoria 823 — corrigir resumos de estado supersedidos
README, arquitetura e backlog mestre agora apontam para a deployment staging `dpl_E8NieimrcQijdUui6uMQocN9VcQi`, distinguem o código 01C implementado da homologação E2E ainda pendente, registram 01B local e o achado read-only de default ACL no Supabase DEV. Rastreabilidade 41/41 e diff-check passaram. Nenhum código, serviço ou Production foi alterado.

## Auditoria 824 — conferir grants efetivos do recovery store
O catálogo do Supabase DEV confirma `private` sem USAGE para `anon`/`service_role`, RLS ativa, policies apenas para `authenticated`, grants limitados de tabela/coluna e ACL dos RPCs com EXECUTE para `authenticated`/owner, sem `anon`, `PUBLIC` ou `service_role`. Há zero recovery grants. Uma consulta de metadados falhou com SQLSTATE 42703 ao buscar `column_name` na view de grants de tabela; a query foi corrigida usando `role_column_grants`, sem mutação. A configuração foi preservada; sem Production.

## Auditoria 825 — regressões Auth e advisories de dependências
A suíte local focada em `src/lib/auth`, handlers Auth, MFA, workspace, update-password e callback passou 158/158 em 16 arquivos. 
pm audit --audit-level=low` encontrou zero vulnerabilidades. Nenhuma dependência/runtime foi alterado; os testes não cobrem sessão/Auth real no staging.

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

pm audit --audit-level=low` terminou com zero vulnerabilidades no lockfile atual. Nenhum pacote foi alterado.

## Auditoria 835 — conferência remota de DEV e staging
Em 2026-12-09, a API da Vercel confirmou `amigosolidariosofc` com deployment staging `dpl_E8NieimrcQijdUui6uMQocN9VcQi` em READY; o deployment marcado como Production (`dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x`) está CANCELED. Supabase `ephujmowttoqckmlizpm` está `ACTIVE_HEALTHY`; os checks de segurança, desempenho e saúde foram concluídos sem issues listadas. Essa leitura não comprova login real, nem publica/ativa Production. Nenhum serviço foi alterado.

## Auditoria 836 — causa do bloqueio de login no Preview
Vercel confirmou apenas três variáveis no ambiente Preview: URL/chave publishable do DEV e allowlist do host. Não existe autorização da conta sintética nem configuração de recuperação. Consulta read-only ao Supabase DEV encontrou `ACTIVE_HEALTHY`, zero usuários em `auth.users` e nenhum issue nos checks do Advisor. A CLI local não reconhece `supabase auth`; nenhuma ferramenta Supabase conectada permite provisionar usuários Auth. Não criar linha diretamente em `auth.users`; o teste real permanece bloqueado até provisionamento por fluxo administrativo suportado. Nenhuma escrita remota.

## Auditoria 837 — smoke HTTP atual do Preview
No deployment staging `dpl_E8NieimrcQijdUui6uMQocN9VcQi`, GET `/` respondeu 200 e serviu a tela de login; GET `/api/ready` respondeu 200 com configuração Supabase válida e Auth alcançável. Isso confirma disponibilidade da página e conectividade de Auth, não autenticação, recuperação ou MFA de uma conta. Respostas incluem 
o-store` na prontidão e headers de segurança. Nenhum formulário foi enviado e nenhum serviço foi alterado.

## Auditoria 838 — permissões padrão ainda abertas no Supabase DEV
Consulta read-only encontrou zero tabelas, views ou sequências de negócio em `public`. Os defaults de `postgres` e `supabase_admin` concedem privilégios a papéis Data API em objetos futuros; esses papéis não podem criar objetos no schema. A documentação oficial do Supabase recomenda restringir os defaults do papel `postgres` em projetos existentes: https://supabase.com/docs/guides/api/securing-your-api. As migrations locais `20261126092644` e `20261126103753` implementam esse hardening para `postgres`, foram cobertas por pgTAP, mas não constam no histórico remoto. Os defaults de `supabase_admin` são gerenciados pela plataforma e não podem ser alterados por migration comum; eles valem apenas para objetos que esse papel cria, normalmente extensões em `public`. As extensões do projeto estão atualmente em `extensions`, `vault` e `pg_catalog`; portanto não há exposição atual comprovada por esse risco. As migrations locais restringem os defaults de objetos criados por `postgres`. D00-24/820 limita a autorização remota atual a Auth/recovery, portanto nada foi alterado. Antes de criar tabelas de negócio, aplicar o hardening de `postgres` após autorização e verificar que migrations rodam com esse papel.

## Auditoria 839 — origem do deployment e publicação GitHub
Consulta read-only confirmou que `dinheirodegraca013-spec/AMIGOSOLIDARIOS` continua público, tamanho 0 e sem branches. O último staging READY da Vercel não tem `branch` nem `commitSha`, então não há evidência de que foi construído a partir do GitHub. A cópia local está na branch `codex/sigs-foundation-preview` com 56 caminhos modificados/staged/unstaged; nada foi commitado ou enviado nesta auditoria para não publicar alterações misturadas nem acionar CI/Deploy sem revisão. Próximo gate: revisar o conjunto e autorizar a publicação controlada numa branch de desenvolvimento.

## Auditoria 840 — revisão estática da pipeline local
Revisão de `.github/workflows/ci.yml` e dos scripts de segurança: permissões explícitas `contents: read`, actions fixadas por SHA, checkout sem credenciais persistentes, Gitleaks com imagem fixada, rede desabilitada e workspace read-only, e Supabase iniciado em stack local isolada. Os jobs de build não publicam deployment. Nenhum defeito reproduzível nesta leitura; o workflow não foi executado no GitHub, pois o repositório remoto continua sem branches. Nenhuma alteração na pipeline nesta revisão.

## Auditoria 841 — validação local do aplicativo após revisão
No worktree atual: 
pm test` passou 316/316 em 27 arquivos; 
pm run lint` saiu 0 com 14 diagnósticos `info` de estilo; 
pm run typecheck` e 
pm run build` passaram. Nenhum arquivo de código mudou nesta verificação. Isso não valida autenticação real, runtime no Preview ou Production.

## Auditoria 842 — revisão da autenticação 01C e cadastro no Supabase DEV
Revisão estática direcionada de login, proxy SSR, callback, recuperação, MFA, logout e entrada não encontrou defeito concreto neste recorte. O Supabase DEV permite iniciar cadastro por e-mail, embora o app e a configuração local não ofereçam cadastro público; ainda não há usuário Auth. A alteração hospedada exige acesso administrativo Auth que não está conectado nesta sessão. Nenhum teste ou serviço remoto foi alterado; Production permanece intacta.

## Auditoria 843 — revisar as tentativas recentes de build no staging Vercel
Os dois deployments `dpl_92R7dVgoeN9J2BHCLqMfXifyTAXQ` e `dpl_EaUSzWYDWEdq28NwZ1VRQJMtP7Wo` falharam durante 
pm ci` porque o pacote enviado não incluía `package-lock.json`. O envio seguinte, `dpl_E8NieimrcQijdUui6uMQocN9VcQi`, instalou 109 pacotes, reportou zero vulnerabilidades e concluiu 
pm run build` em staging READY. O build remoto não executou a suíte 
pm test`; Production não foi publicada.

## Auditoria 844 — impedir prontidão quando cadastro público estiver aberto
O novo teste reproduziu o falso estado “ready” quando Auth permite novos cadastros: RED recebeu 200. `/api/ready` agora consulta `/auth/v1/settings` e exige `disable_signup=true`; quando cadastro está aberto, a configuração é ilegível ou a consulta falha, responde 503 sem expor detalhes remotos. RED→GREEN: rota 8/8; suíte 317/317; lint exit 0 (14 sugestões `info`), typecheck/build passaram e `git diff --check` passou. README, checklist e plano 01C atualizados. A deployment Vercel atual não inclui este código; não houve mudança remota.

## Auditoria 845 — publicar e validar a proteção de prontidão no Preview
Revalidado projeto e ambiente: Vercel `amigosolidariosofc`, `live=false`, sem deployment Production READY. Criei Preview `dpl_GdhDcPn9UfzB6ASb7PE99j76LNMS` com os 42 arquivos de runtime existentes mais a nova rota de prontidão; sem `.env`, segredos ou 
ode_modules`. Build ficou READY. Busca autenticada no deployment: `/` 200; `/api/ready` 503 com `supabaseAuth=reachable` e `publicSignupPolicy=enabled`, confirmando a configuração real DEV e o fail-closed. Nenhum formulário de login foi enviado; GitHub, Supabase e Production não foram alterados. Checklist, README e plano 01C reconciliados.

## Auditoria 846 — conferir o redirecionamento sem sessão no Preview
Consulta autenticada da Vercel em `/workspace` e `/update-password` retornou HTML de shell técnico com `NEXT_REDIRECT` para `/`; o helper automatizado segue redirecionamentos e não permitiu confirmar a tela final. As páginas usam `connection()` e o build as classifica como dinâmicas. Logs de runtime consultados não apresentaram registros. A navegação visual não foi validada: o navegador do computador não está acessível nesta sessão. Portanto, não classificar como defeito nem como aprovado; manter pendente até smoke test visual com navegador disponível. Nenhuma alteração no código ou nos serviços remotos.

## Auditoria 847 — revisão estática parcial dos endpoints de Auth
Leitura de `sign-in`, `sign-out`, recuperação, atualização de senha, handlers MFA e helpers HTTP/session: os fluxos inspecionados mantêm origem same-origin, limites de corpo JSON, resposta sem tokens, allowlist sintética, verificação de identidade no servidor e recusa por padrão. Não foi confirmado um defeito novo nesta revisão parcial. Isso não prova segurança nem substitui testes dinâmicos: não executei testes, não enviei requests e não validei sessão real/MFA no Preview. Próximo gate segue sendo conta sintética provisionada por meio suportado e smoke test DEV/Preview; Production não foi acessada nem alterada.

## Auditoria 848 — revalidar Preview e Supabase DEV
Leitura autenticada confirmou Supabase `ephujmowttoqckmlizpm` `ACTIVE_HEALTHY`; advisors de segurança/saúde retornaram zero achados (checks `complete`). Vercel Preview `dpl_GdhDcPn9UfzB6ASb7PE99j76LNMS` segue `READY`, projeto `live=false`, SSO habilitado. Fetch autenticado: `/` 200, `/api/health` 200/no-store e `/api/ready` 503/no-store com `supabaseConfiguration=valid`, `supabaseAuth=reachable`, `publicSignupPolicy=enabled`. Isso confirma que a aplicação bloqueia prontidão enquanto signup público está ligado; não alterei Auth/configuração. Checklist atualizado. Nenhum login, recuperação de senha ou MFA real foi tentado; Production não foi acessada nem alterada.

## Auditoria 849 — nonce CSP e comportamento de cache no Preview
Três fetches da home retornaram nonces CSP diferentes, cada um igual ao nonce no HTML. Duas fetches sem sessão de `/workspace` também tiveram nonce correspondente e `Cache-Control: private, no-store`, mas `x-vercel-cache: HIT`. O repo habilita `cacheComponents` e as páginas chamam `connection()` antes de ler sessão; a documentação Next explica que conteúdo após `connection()` é runtime, enquanto a Vercel documenta que `private`/
o-store` impede cache CDN. A resposta automatizada sem cookies não identifica qual camada produziu o `HIT` nem inclui conteúdo autenticado, portanto não prova vazamento nem confirma isolamento. Manter verificação autenticada pendente até smoke test com conta sintética. Referências: [Next.js connection](https://nextjs.org/docs/app/api-reference/functions/connection), [Vercel cache-control](https://vercel.com/docs/caching/cache-control-headers), [Vercel response headers](https://vercel.com/docs/headers/response-headers). Nenhum código ou configuração remota foi alterado.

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


## Auditoria 1123 — corrigir origem dos POSTs no alias estável do Preview
Vercel define `VERCEL_URL` como o domínio gerado de cada deployment; o projeto também usa um alias estável. A revisão mostrou que `isAllowedAuthPost()` aceitava somente o domínio gerado e bloqueava login/recuperação/MFA enviados pelo alias do checklist. Teste RED reproduziu o bloqueio; a correção permite a origem de `VERCEL_URL` e o alias estável exato, mantendo hosts parecidos recusados. Suíte 329/329, typecheck/build passaram, lint sem erros (15 avisos informativos). Deployment `dpl_FKDRf5diFLERmJfno2aouPtKP1NH` READY em `staging`; ambas as URLs retornaram 200 e os UIDs de `http.ts`/`redirects.ts` correspondem aos hashes locais. Primeiro retry falhou por raiz de projeto omitida; o envio com `rootDirectory: src` passou. Nenhum POST Auth foi enviado; conta sintética, login real, Production e publicação GitHub continuam pendentes/intocados.

### Rechecagem técnica sem sessão — 2026-12-09
O Preview atual devolve cache HIT para o shell vazio de /workspace e /mfa, com private, no-store e digest de redirect; não apareceu conteúdo privado. Isso não é evidência suficiente para aprovar cache autenticado. Manter o gate de sessão/cache de 01C até haver conta sintética. CSP root e GET-only Auth routes foram verificados; nenhum POST foi enviado.

**Rechecagem do shell PPR — 2026-12-09:** manifesto do build e hashes de fonte do deployment confirmam shell vazio pré-renderizado e autenticação bloqueante por request; não há evidência de conteúdo privado no HIT anônimo. A prova com sessão autenticada continua pendente.

**Follow-up de privilégios DEV — 2026-12-09:** a consulta de catálogo confirma grants automáticos amplos a anon/authenticated para objetos futuros em public. Não há tabela institucional atual; RLS ainda controla linhas. As migrations corretivas existem apenas localmente. Não aplicar 01B hospedada até o hardening autorizado e testado.

## Auditoria 1124 — configuração de cadastro do Auth continua sem canal de escrita
A consulta atual confirmou o projeto DEV `ephujmowttoqckmlizpm` como `ACTIVE_HEALTHY`; `get_issues` retornou zero issues, com checks de segurança, desempenho e saúde completos. O conector Supabase disponível não oferece atualização da configuração Auth; o inventário local do navegador também informou que o acesso está indisponível. Portanto, não foi possível desligar o cadastro público sem acesso à API de Management com escopo de escrita ou ao Dashboard. Nenhuma configuração, usuário ou dado remoto foi alterado. A pendência segue no checklist; Production permanece fora do escopo.
## Auditoria 1125 — dependências atuais sem alertas npm conhecidos

pm audit --json` analisou 187 dependências no lockfile vigente e retornou zero vulnerabilidades (info, low, moderate, high ou critical). Não houve alteração nos manifests/lockfile. Esse resultado cobre somente advisories presentes no registro consultado e não substitui validação de comportamento, build ou revisão de código.
## Auditoria 1126 — separar readiness histórico do estado Preview atual
A matriz da Parte 01 registrava como atual um HTTP 200 de 2026-12-06. Reconciliada para deixar explícito que a validação local passou, o resultado de 200 no Preview é histórico e o estado atual `dpl_FKDRf5diFLERmJfno2aouPtKP1NH` (READY em `staging`) retorna `/api/ready` 503 enquanto `publicSignupPolicy=enabled`. O resumo da Etapa 00 foi atualizado na mesma direção. Não houve teste Auth real nem mudança remota. `git diff --check` passou nos arquivos alterados.
## Auditoria 1127 — atualizar referências supersedidas de 01C
Corrigidos dois registros correntes que ainda citavam o deployment anterior `dpl_6Bv...` como atual e diziam que WSL não estava disponível. O estado agora reflete `dpl_FKDRf5diFLERmJfno2aouPtKP1NH` READY em `staging`, `/` 200, `/api/ready` 503 por cadastro público ligado e stack WSL com nove migrations/pgTAP 122/122 conforme validação de 2026-12-09. O Roadmap separa explicitamente o readiness 200 de 2026-12-06 como histórico. Sem alteração de runtime/serviços. `git diff --check` passou.
## Auditoria 1128 — confirmar publicação GitHub e Production
Leitura autenticada do GitHub confirmou `dinheirodegraca013-spec/AMIGOSOLIDARIOS` público, branch padrão `main`, `size=0`; não há conteúdo remoto no repositório. A consulta Vercel Production retornou somente `dpl_DRYc9L9cVTLVqZTuuiY2rrqbLg9x` em estado `CANCELED`. O checklist agora informa de forma simples que as alterações estão apenas no computador. Nenhum push, deployment ou mudança remota foi realizado.
## Auditoria 1129 — restringir conexões da CSP no smoke HTTP de Production
A CI antes verificava nonce, cabeçalhos e diretivas centrais, mas não conferia o `connect-src` efetivamente servido. Foi incluída asserção reutilizável que exige exatamente `connect-src 'self'` no smoke de build Production sem Supabase, inclusive na resposta de prontidão. RED reproduzido (import do helper ainda inexistente); GREEN: caso focal 3/3, suite 
pm test` 332/332, typecheck, lint (15 avisos informativos), build de Production e smoke HTTP passaram. O helper foi incluído no lint. Nenhum deployment, GitHub ou Supabase foi alterado.
## Auditoria 1130 — jornada Auth em navegador sem execução
A ferramenta de navegador local reportou indisponibilidade e o worktree não contém Playwright instalado (
pm ls @playwright/test playwright --depth=0`: árvore vazia). Também falta conta sintética Auth no DEV. Não foi possível executar login/logout/recuperação/MFA visuais ou acessibilidade por navegador. Vitest, typecheck, build e smoke HTTP não demonstram essa jornada. Próxima ação operacional: disponibilizar navegador automatizado e provisionar a identidade sintética pelo fluxo autorizado. Nenhuma credencial, POST Auth ou dado remoto foi enviado. Registrado em checklist, plano de testes e auditoria documental.

## Auditoria 1131 — revisão estática das rotas Auth locais (2026-12-09)
Revisão focada de sign-in, recuperação, atualização de senha, callback, TOTP, sessão e workspace. O código limita o login à identidade sintética aprovada; as mutações exigem Origin/host do mesmo site; os corpos JSON são limitados a 32 KiB; respostas Auth aplicam `private, no-store`; a recuperação valida identidade, sessão, destinatário e grant de uso único; TOTP exige usuário sintético e confirmação AAL2. Não identifiquei falha reproduzível nesta leitura e não alterei código. A suíte 333/333, lint, typecheck e build passaram após a última alteração no código. Login e MFA reais permanecem sem validação, pois não há conta sintética no DEV.

## Auditoria 1132 — resposta de login incompatível tratada como sucesso (2026-12-09)
Teste regressivo mostrou que `LoginForm` navegava para `/workspace` em qualquer HTTP 2xx, mesmo com payload `{ ok: false }`. Corrigi a tela para exigir JSON com `ok === true`; erros e corpos inválidos seguem a mensagem genérica e limpam a senha. RED: o caso novo falhou reproduzindo a navegação indevida. GREEN: tela 13/13, suíte 335/335, lint, typecheck, build e `git diff --check` passaram. Deploy staging `dpl_FuP3wUybctNBM7UikqURmpoqT1w9` READY; GET `/` 200, `/api/ready` 503 por cadastro público ligado. Production e GitHub intocados.

## Auditoria 1133 — indisponibilidade Auth confundida com credencial inválida (2026-12-09)
A rota convertia erros Supabase com status 0/5xx em 401. Testes RED reproduziram 3 casos. Agora falhas de transporte/servidor retornam 503 genérico, sem cookies nem detalhes; erros de credencial e limite 429 mantêm 401 para não expor estado da conta. GREEN: rota 25/25, suíte 339/339, lint, typecheck, build e diff check passaram. Staging `dpl_J2b3uyWZ8cayjGTzuAeKRpijwSdz` READY; GET `/` 200, GET no endpoint POST `/api/auth/sign-in` 405, `/api/ready` 503 (`publicSignupPolicy: enabled`, Auth/REST reachable). Nenhum POST Auth foi enviado. Production e GitHub intocados.

## Auditoria 1134 — via administrativa para bloquear signup no DEV (2026-12-09)
Pesquisa nas fontes oficiais identificou `PATCH /v1/projects/{ref}/config/auth` com `disable_signup: true`; requer OAuth `auth:write` ou token fino com `auth_config_write` e `project_admin_write`. A CLI não está disponível e não há token de Management API no processo/arquivos de ambiente. A config local (`auth.enable_signup: false`) não muda o hosted DEV. Não usei `config push`: a issue oficial supabase/cli#7055 relata risco de desabilitar também o provedor de e-mail com determinada chave. Nenhuma chamada de escrita ou custo. Método, restrições e aceite estão em `docs/PESQUISA_SUPABASE_AUTH_CONFIG.md`; seguir pendente até existir credencial administrativa autorizada. Production intocada.

## Auditoria 1135 — geolocalização do navegador desnecessariamente permitida (2026-12-09)
Busca no frontend não encontrou uso de 
avigator.geolocation`; só havia a política `geolocation=(self)`. A roadmap prevê endereços/logística, mas não depende de coordenadas do dispositivo, e a governança para novas coletas ainda está aberta. Restrita a `geolocation=()` no header Permissions-Policy, junto com câmera/microfone negados. O smoke HTTP agora verifica a política em `/` e `/api/ready`. RED foi observado contra o build anterior; GREEN: 
pm test` 339/339, lint, typecheck, build e smoke HTTP passaram. Preview `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` READY; root 200 e readiness 503 pelo signup aberto; ambos serviram a nova política. Production não recebeu deployment.

## Auditoria 1136 — confirmar permissões futuras no Supabase DEV (2026-12-09)
Consultas SQL somente leitura em `ephujmowttoqckmlizpm` confirmaram 4 migrations remotas (`20261127014040`, `20261209002056`, `20261209071345`, `20261209084738`), uma tabela em `private` e nenhuma tabela de negócio em `public`. `pg_default_acl` mostra que `anon`, `authenticated` e `service_role` receberiam privilégios amplos em futuras tabelas/sequências/funções públicas criadas por `postgres`; o default global do PostgreSQL também dá `EXECUTE` a `PUBLIC` em funções futuras. Os três RPCs atuais de recovery são exceção explícita segura: `authenticated=true`, demais papéis e `PUBLIC=false`. As duas migrations locais de hardening para objetos de `postgres` não estão no histórico remoto; aplicar e validar antes de criar tabelas públicas do SIGS. Os defaults de `supabase_admin` são geridos pela plataforma e aplicam-se aos objetos criados por esse papel; a documentação Supabase informa que usuários do projeto não podem alterá-los. Nenhuma escrita remota ou teste foi executado.

## Auditoria 1137 — conferir isolamento do fluxo de recuperação no DEV (2026-12-09)
SQL read-only confirmou que `private.sigs_auth_recovery_grants` está com RLS habilitada e zero linhas. `anon` e `service_role` não têm uso do schema, privilégios de coluna ou execução dos helpers; `authenticated` só tem os privilégios previstos (SELECT/DELETE, INSERT de `user_id`/`session_id`, UPDATE de `status`) e policy por `auth.uid()` + `session_id`. O helper de limpeza é SECURITY DEFINER, usa `search_path=''`, valida `auth.uid()` e só pode ser executado por authenticated; os RPCs públicos são SECURITY INVOKER e executáveis apenas por authenticated. Sem achado concreto neste recorte; não substitui teste de sessão real. Nenhum dado de pessoa foi consultado e não houve alteração remota.

## Auditoria 1138 — retenção de grants expirados de recuperação (2026-12-09)
A migration `20261209071345` limita a validade a 10 minutos e a tabela DEV está vazia, mas não há rotina global agendada: não foi encontrada migration/config de cron e `pg_extension` não contém `pg_cron`/`pg_net`. A função de limpeza apaga somente grants expirados do usuário autenticado quando ele emite novo grant. Se a recuperação for abandonada, o registro com `user_id`/`session_id` pode permanecer após expirar até esse usuário voltar ou uma intervenção administrativa. D00-03 mantém retenção/descarte não homologados. Classificação: pendência de ciclo de vida/minimização antes de Produção, não exposição de grant válido; não altera o teste Auth DEV atual. Aguardar decisão institucional de prazo e mecanismo antes de adicionar exclusão automática. Sem DDL ou teste executado.

## Auditoria 1139 — revalidar código local e Preview (2026-12-09)
O worktree local passou em 
pm test` (29 arquivos, 339 testes), 
pm run lint` (69 arquivos), 
pm run typecheck` e 
pm run build`. Isso não valida autenticação real. Fetch autenticado da Vercel confirmou `/` 200 com login desativado por falta de conta de teste e `/api/ready` 503 (`publicSignupPolicy=enabled`; Auth/REST alcançáveis). Deployment `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` segue READY em staging. Sem alterações no Supabase, GitHub ou Production.

## Auditoria 1140 — dependências e preparação de publicação (2026-12-09)

pm audit --audit-level=low` encontrou 0 vulnerabilidades no lockfile atual. A conta GitHub conectada corresponde ao proprietário de `dinheirodegraca013-spec/AMIGOSOLIDARIOS`; o repositório é público, vazio (`size=0`) e permite escrita. O escaneador Gitleaks não está instalado e Docker não está disponível; varredura local por padrões de alta confiança encontrou apenas URLs de credencial fictícia em dois testes de rejeição, sem valor real. Isso não equivale a um scan completo. `.env.local` está ignorado e não rastreado. Não publiquei código: é preciso completar scan de segredos antes de enviar ao repositório público.

## Auditoria 1141 — scan completo de segredos e falsos positivos (2026-12-09)
Baixado Gitleaks 8.30.1 para pasta temporária e verificado SHA-256 `d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e` antes de executar. A primeira varredura dos arquivos rastreados e não ignorados encontrou quatro falsos positivos em fixtures sintéticos. Marquei os exemplos com `gitleaks:allow` e removi a lista de fingerprints antiga, que dependia de linhas frágeis. Segunda varredura completa: 2,48 MB, zero vazamentos. Testes 339/339, lint 69 arquivos e `bash -n` passaram. `.env.local` continuou ignorado e fora da varredura. Nenhum código foi enviado ao GitHub ou implantado.

## Auditoria 1142 — repetir os testes SQL no Supabase local (2026-12-09)
`supabase test db --workdir /mnt/c/Users/User/.codex/workspaces/AMIGOSOLIDARIOS` executou contra a stack local em `127.0.0.1:26170`: 6 arquivos e 122 testes pgTAP passaram. A execução não usou `--remote`; nenhum SQL foi aplicado ao DEV hospedado. Isto valida o banco local e não substitui as verificações remotas nem a autenticação real.

## Auditoria 1143 — verificar acesso administrativo para fechar signup (2026-12-09)
Ferramentas Supabase disponíveis não incluem alteração de Auth Config. Variáveis de ambiente e nomes em `.env.local` não contêm token Management API nem chave de serviço. Portanto, não consigo desligar o cadastro no projeto DEV nem criar conta Auth por API nesta sessão. O endpoint `/api/ready` já confirma signup habilitado; nenhum segredo foi exibido e nenhuma alteração remota foi tentada. Próximo passo quando houver acesso administrativo: `disable_signup=true` no Supabase DEV e criar a identidade sintética aprovada.

## Auditoria 1144 — tentativa bloqueada de teste Auth local (2026-12-09)
A stack local tem Auth respondendo e signup desativado, mas provisionar conta sintética via Admin API foi barrado pela política automática da ferramenta antes da execução. Não contornei o bloqueio. Confirmei que a porta 3000 ficou sem listener; nenhum servidor Next ou conta foi criado. Os 339 testes de código continuam sendo mocks/unitários, não E2E. Para login real, será necessário usar o fluxo administrativo aprovado quando estiver disponível.

## Auditoria 1145 — distinguir Auth local do DEV hospedado (2026-12-09)
O filtro de setup do README foi validado: a CLI local aponta para `127.0.0.1:31064` e fornece uma chave publishable válida, sem imprimir a chave. GET local de `/auth/v1/settings` confirmou `disable_signup=true`; o Preview hospedado continua retornando `publicSignupPolicy=enabled`. Atualizei o checklist para não confundir os dois ambientes. Nenhuma escrita ou credencial exibida.

## Auditoria 1146 — revalidar bloqueios do Preview e do próximo módulo (2026-12-09)
Leitura atual: Vercel `amigosolidariosofc` segue `live=false`, SSO habilitado e último deployment `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` READY em `staging`; `/` 200 com login desativado e `/api/ready` 503 (`publicSignupPolicy=enabled`, Auth/REST alcançáveis). Supabase DEV `ephujmowttoqckmlizpm` continua `ACTIVE_HEALTHY`. GitHub público continua vazio (`size=0`, sem refs). Plano 01B mantém gate aberto para aceite institucional, lifecycle de vínculos e permissões; sem CRUD ou policies positivas. Nenhuma alteração remota.

## Auditoria 1147 — conferir contagem e estados da matriz de requisitos (2026-12-09)
Leitura local do CSV confirmou 250 linhas, IDs Q001–Q250 e FR-Q001–FR-Q250 únicos e em sequência, sem perguntas vazias. Q001–Q215 estão marcadas como base derivada e aguardam homologação; Q216–Q250 estão marcadas como sugestões e também aguardam homologação. Todas as 250 linhas seguem TODO, sem implementação ou teste alegados. Acrescentei essa aprovação pendente ao checklist. A checagem confirma estrutura e rótulos, não valida o conteúdo de cada pergunta contra o escopo-fonte. Sem mudanças no produto ou em serviços externos.

## Auditoria 1148 — remover rótulos repetidos na matriz (2026-12-09)
A checagem encontrou três pares de perguntas com texto idêntico apesar de tratarem de fluxos distintos (agenda clínica, Home Care e acompanhamento domiciliar). Ajustei apenas a redação de Q053, Q057, Q110, Q162, Q166 e Q172 para explicitar o contexto de cada pergunta. Comparação com `HEAD` confirmou que só a coluna `Question` mudou; as 250 linhas e IDs seguem em sequência, e não restaram textos duplicados. Esses enunciados continuam candidatos derivados, sem homologação nem teste. Nenhuma alteração de código ou serviço externo.

## Auditoria 1149 — conferir grupos e faixas da matriz (2026-12-09)
Comparei as 16 faixas descritas em `README-matriz.md` com o `TraceGroup` das 250 linhas. Todas as perguntas pertencem ao grupo esperado pelo intervalo, sem IDs fora de faixa nem lacunas nesse cruzamento. Isto valida a consistência entre os dois artefatos, não a adequação semântica de cada grupo; essa revisão continua pendente de homologação. Sem alterações na matriz nesta checagem ou em serviços externos.

## Auditoria 1150 — conferir referências a regras de negócio (2026-12-09)
Cruzei referências RN001–RN080 da matriz com `REGRAS_DE_NEGOCIO.md`: não há referência quebrada; 79 regras aparecem vinculadas às perguntas e RN051 está intencionalmente sem pergunta, por ser transversal (“SIGS exclusivamente interno”), conforme explica `README-matriz.md` e o SRS. A verificação comprova existência e cobertura estrutural, não valida a pertinência semântica de cada associação. Sem alteração de conteúdo ou serviços externos.

## Auditoria 1151 — conferir referências de teste da matriz (2026-12-09)
Cruzei as referências numéricas `TCnnn` em `AcceptanceAndTest` com `PLANO_DE_TESTES.md`: todas as 58 referências distintas existem no plano. As referências repetidas aparecem em várias perguntas por serem testes de grupo; 92 rótulos `TC-Qnnn` estão explicitamente reservados, não escritos nem executados. A verificação confirma existência documental, não execução nem cobertura adequada. Nenhum teste foi rodado nesta auditoria.

## Auditoria 1152 — confirmar estado hospedado atual (2026-12-09)
Consulta atual ao Vercel confirmou `amigosolidariosofc` com `live=false`; o deployment mais recente e os quatro anteriores retornados estão READY, todos em `staging`. A proteção SSO está ligada. Consulta Supabase confirmou `ephujmowttoqckmlizpm` `ACTIVE_HEALTHY`. Não há evidência de publicação em produção nem mudança de banco. Nenhuma escrita foi realizada.

## Auditoria 1153 — revisar rotas de recuperação e TOTP (2026-12-09)
Revisão estática local cobriu recuperação, atualização de senha, callback, validações HTTP e endpoints TOTP. Não identifiquei falha concreta nesta passagem; sem configuração aprovada, recuperação não envia e-mail e permanece indistinguível na resposta pública. Isto não é revisão independente nem E2E e não valida sessão/MFA ou cache em execução. Conta sintética e configuração DEV/Preview continuam pendentes. Nenhum teste ou serviço externo foi executado.

## Auditoria 1154 — revisar tela de login sem cadastro configurado (2026-12-09)
Leitura do componente confirma que campos, envio e recuperação ficam desabilitados sem configuração aprovada; o aviso usa `role=status`, não há cadastro público e credenciais são enviadas por POST same-origin. Não identifiquei falha concreta no código lido. Sem validação visual/leitor de tela; nenhum teste foi executado.

## Auditoria 1155 — confirmar tela hospedada por HTTP (2026-12-09)
Fetch do staging confirmou `/` HTTP 200, título e aviso esperados, campos/botões desativados e nonce CSP presente. `/api/ready` retornou 503 com `publicSignupPolicy=enabled`; Supabase Auth/REST continuam alcançáveis. Atualizei o checklist como smoke HTTP. Não é login real, navegação visual ou validação de sessão; nenhum dado ou serviço foi alterado.

## Auditoria 1156 — esclarecer duas perguntas ambíguas (2026-12-09)
Revisão de todas as 250 redações encontrou duas perguntas curtas sem indicar o objeto da contagem: Q069 e Q077. Reescrevi Q069 para separar matrículas e estudantes que concluíram e Q077 para separar entregas de cesta básica e beneficiários. A validação confirmou 250 perguntas terminadas em `?`, sem textos duplicados e com alteração apenas na coluna `Question` (junto às seis correções de duplicata já registradas). Todos os enunciados permanecem candidatos pendentes de homologação; sem testes de produto.

## Auditoria 1157 — verificar salvaguarda textual de acesso na matriz (2026-12-09)
Checagem das 250 células `PermissionAndRLS` encontrou em todas uma instrução explícita para negar por padrão; todas as linhas permanecem `TODO_STAGE_00`. Isto confirma que a salvaguarda está documentada como proposta, não que as policies RLS existentes ou futuras a imponham. Revisão semântica e testes de autorização continuam pendentes. Sem alterações de código ou banco.

## Auditoria 1158 — conferir ciclo de vida dos vínculos unidade-funcionário (2026-12-09)
Leitura da migration local 01B confirmou que `user_unit_assignments` só contém usuário, unidade e data de atribuição; não há campos/regra para vigência, encerramento ou autoria da revogação. RLS está habilitada, sem policies nem privilégios para os papéis de API. Mantive CRUD bloqueado e explicitei no checklist a decisão institucional necessária antes de liberar acessos. Sem alteração de banco ou execução de testes.

## Auditoria 1159 — revisar o workflow de CI antes do primeiro push (2026-12-09)
Revisão estática do workflow confirma token somente leitura, actions fixadas por SHA e checkout sem persistir credenciais; cobre testes, lint, tipos, dependências, dois builds, smoke HTTP, scan de segredos e pgTAP local. O repositório GitHub segue vazio, portanto a CI hospedada não foi executada. Registrei no checklist que a primeira execução precisa ser confirmada após envio para branch de teste. Sem push ou alteração de serviços.

## Auditoria 1160 — alinhar contagem histórica de testes 01B (2026-12-09)
O plano 01B ainda apresentava 44 verificações e 63/63 sem explicar que eram contagens da primeira versão. O arquivo atual declara 53 assertions; as seis suites locais totalizam 122 (53 + 21 + 4 + 14 + 28 + 2), com execução 122/122 registrada em 2026-12-09 no plano de testes/backlog. Corrigi o plano para preservar os resultados históricos e destacar a contagem atual. Não executei testes nesta correção documental.

## Auditoria 1161 — atualizar deployment vigente no resumo de segurança (2026-12-09)
O resumo superior de `AUDITORIA_DOCUMENTAL.md` ainda apontava `dpl_75yQ...` como deployment corrente. A API Vercel e fetch HTTP autenticado confirmaram que o corrente é `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B`, READY em `staging`, com `/` 200, controles Auth desativados e `/api/ready` 503 por cadastro aberto no DEV. Atualizei o resumo sem reescrever as entradas históricas do plano. Nenhuma alteração de deploy ou serviço.

## Auditoria 1162 — conferir o domínio público informado (2026-12-09)
Vercel confirma `amigosolidariosofc.vercel.app` vinculado e verificado no projeto `amigosolidariosofc`; fetch da raiz respondeu 404. O projeto permanece `live=false` e sem deployment Production ativo. Atualizei checklist e resumo de segurança para separar os fatos observados: staging acessível, domínio público retorna 404 e produção não está ativa. Nenhuma alteração de domínio/deployment.

## Auditoria 1163 — ligar perguntas de benefícios à vedação de condicionamento político (2026-12-09)
Revisão das perguntas Q076–Q084 encontrou ausência da RN045, embora tratem diretamente de pedidos, entregas, beneficiários, autorizações e critérios de benefício. Acrescentei RN045 como referência candidata nas nove linhas. A comparação confirmou que apenas a coluna `BusinessRules` mudou nestas linhas; IDs e estados TODO permanecem. Isso não autoriza perfilamento/automação nem substitui homologação. Sem mudança de código ou banco.

## Auditoria 1164 — buscar perguntas eleitorais na matriz (2026-12-09)
Busca lexical nas 250 perguntas e campos candidatos não encontrou pergunta sobre voto, partido, campanha ou preferência política. As menções relacionadas a política/dados eleitorais estão em referências de salvaguarda, como RN045/RN046 nas regras de Q118 e Q125. Limite: busca textual não é revisão semântica ou jurídica completa. Nenhuma função eleitoral foi implementada ou habilitada.

## Auditoria 1165 — revisar refresh de sessão e atributos de cookie (2026-12-09)
Revisão estática de `src/proxy.ts`, `src/lib/supabase/proxy.ts` e `src/lib/supabase/server.ts` confirmou atualização de claims por request, propagação de cookies, no-store nas rotas privadas e atributos HttpOnly/SameSite=Lax/Path=/, sem Domain fixo, Secure fora do HTTP local. Não identifiquei falha concreta. Sem sessão real, teste de cache autenticado ou execução de testes nesta passagem.

## Auditoria 1166 — cruzar hierarquia informada com matriz de papéis (2026-12-09)
Leitura documental encontrou 20 perfis (19-base e `COUNCIL_MEMBER` candidato) e confirma `DIRECTOR`/`COUNCIL_MEMBER` no mesmo nível sem herança; `DOCTOR` e `NURSE` têm limites clínicos próprios, sem acesso gerencial implícito. A matriz é proposta não homologada e não comprova enforcement RLS. Explicitei no checklist que cada função requer aprovação de acesso própria.

## Auditoria 1167 — revalidar o estado do Supabase DEV e Vercel (2026-12-09)
Consulta read-only confirmou Supabase `ephujmowttoqckmlizpm` em `ACTIVE_HEALTHY`, sem tabelas no schema `public`; o Advisor de segurança retornou checagem completa sem itens. Isso não revalida permissões padrão para objetos futuros: o achado anterior em `pg_default_acl` continua aberto até consulta específica. Na Vercel, os cinco deployments mais recentes listados estão `READY` em `staging`; o único deployment com alvo `production` continua `CANCELED`. Nenhuma escrita, migração, publicação ou alteração de configuração foi feita; testes não foram executados.

## Auditoria 1168 — confirmar permissões padrão no Supabase DEV (2026-12-09)
Consulta somente leitura a `pg_default_acl` confirmou permissões amplas para `anon`, `authenticated` e `service_role` em tabelas, sequências e funções futuras do schema `public`, tanto para objetos de `postgres` quanto `supabase_admin`. Não há tabelas em `public` neste momento. As migrations locais restringem defaults de `postgres`, mas não constam como aplicadas no remoto; permissões padrão de `supabase_admin` são geridas pela plataforma e não foram alteradas. D00-24/escopo remoto permanece sem autorização para aplicar hardening público; não criar tabelas de negócio até definir e validar remediação. A resposta do Advisor sem alertas não cobre este catálogo. Nenhum dado de pessoa foi consultado; sem escrita ou teste.

## Auditoria 1169 — reconciliar o estado do pgTAP no plano 01C (2026-12-09)
O plano tinha uma instrução global dizendo que o pgTAP local não podia rodar, embora a seção de verificação final registre o stack WSL saudável e a última execução 122/122 em 2026-12-09. Corrigi a regra para usar esse resultado como evidência somente até qualquer mudança SQL; se WSL/container falhar depois, registrar o novo resultado como bloqueado. A API Vercel também confirmou que `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` segue READY em `staging`; os cinco deployments recentes estão em staging e o único alvo production continua cancelado. Sem execução de testes ou mudança remota.

## Auditoria 1170 — retirar rótulos atuais de um snapshot antigo do Preview (2026-12-09)
O plano ainda chamava `dpl_75yQbcmHzkQDTrouYYMhy3bWJZHp` de “Latest”/“newest”, embora a consulta atual da API mostre `dpl_C67W1u9Nu14bL5Xpt1BC6xcfgY3B` READY em `staging`. Reescrevi essas referências antigas como snapshot anterior; as evidências históricas e a nova confirmação ficam separadas. Não houve mudança de deployment ou teste.

## Auditoria 1171 — confirmar limite de alteração do papel supabase_admin (2026-12-09)
Consulta read-only como `postgres` retornou `pg_has_role(..., 'supabase_admin', 'MEMBER') = false` e `USAGE = false`; a sessão não pode assumir esse papel nem usar seus privilégios. O default ACL de `supabase_admin` é gerido pela plataforma. Ajustei o checklist para focar a ação viável: aprovar/aplicar as migrations locais de hardening para objetos criados por `postgres` e confirmar que as migrations de negócio usam esse papel. Não apliquei alterações remotas nem rodei testes.

## Auditoria 1172 — comparar migrations locais e remotas do DEV (2026-12-09)
`supabase_list_migrations` retornou quatro versões no Supabase DEV. A pasta local contém nove; cinco ainda não constam no remoto: duas de hardening de permissões padrão (`20261126092644`, `20261126103753`) e três da Parte 01B (`20261127020718`, `20261202031808`, `20261202043000`). Aplicar todas de uma vez criaria tabelas institucionais no DEV, fora da escolha atual de executar 01B localmente. Atualizei o checklist para distinguir esses grupos e manter bloqueada sincronização remota ampla. Consulta somente leitura; nenhum SQL aplicado ou teste executado.

## Auditoria 1173 — revalidar os dois endereços Vercel (2026-12-09)
A API Vercel confirmou `amigosolidariosofc.vercel.app` vinculado/verificado e o projeto sem deployment Production ativo (`live=false`; último deployment READY em `staging`). GET direto do domínio público retornou 404; GET do URL de Preview protegido retornou 302 para a camada de acesso. O checklist já descreve ambos; esta entrada confirma que o texto continua atual. Nenhuma configuração ou deployment foi alterado.

## Auditoria 1174 — revalidar repositório GitHub (2026-12-09)
A página pública `dinheirodegraca013-spec/AMIGOSOLIDARIOS` continua mostrando “This repository is empty”; portanto não há commits, branch de CI ou revisão hospedada. O checklist já apresenta esse estado. Nenhum conteúdo foi enviado ou alterado.

## Auditoria 1175 — explicitar salvaguardas para métricas por funcionário (2026-12-09)
Revisão semântica de Q004, Q028 e Q029 identificou que as perguntas atribuem atendimentos/cadastros a pessoas funcionárias, mas o escopo ainda não define se isso é auditoria operacional ou medida individual de desempenho. Acrescentei em `README-matriz.md` um gate candidato: finalidade, perfis de consulta, correção de autoria e distinção entre atendimento social/clínico; não inferir avaliação ou disciplina de contagens isoladas. D00-03/D00-15 seguem abertos. Não alterei enunciados nem marquei requisitos aprovados/testados.

## Auditoria 1176 — incluir métrica docente nas salvaguardas de autoria (2026-12-09)
A revisão do grupo de Educação encontrou Q071 (“Quantas aulas cada professor realizou?”), que atribui produção a pessoas e não estava no gate de finalidade/acesso documentado para Q004/Q028/Q029. Atualizei `README-matriz.md` para incluir Q071, exigir regra explícita de co-docência/substituição e manter todas as perguntas como candidatas sem autorização de acesso. A verificação documental também encontrou salvaguardas existentes para menores, presenças, coortes e dados ocupacionais em Q062–Q075; não alterei essas linhas. Sem testes ou mudanças no produto.

## Auditoria 1177 — ligar perguntas de benefícios à decisão institucional (2026-12-09)
Revisei Q076–Q090 contra critérios de solicitação/entrega, estoque, privacidade e RN045. A matriz já mantém as perguntas como TODO e impede decisão automática; o catálogo M20 contém os critérios objetivos, segregação entre avaliador/aprovador/entregador, revisão/recurso e vedação de uso político, mas o README não ligava esses controles à decisão D00-07. Acrescentei links diretos; não alterei requisitos nem regras candidatas.

## Auditoria 1178 — revisar estoque/patrimônio e ampliar gate de autoria (2026-12-09)
A leitura de Q091–Q103 confirmou separação entre movimentos efetivos, reservas, ajustes, perdas, transferências e consumo; não identifiquei nova inconsistência que autorize alterar a matriz. Na revisão de Q104–Q116, Q106 atribui volume de atendimentos por profissional; acrescentei essa pergunta ao gate de finalidade, consulta nominal e proibição de interpretar contagens isoladas como avaliação/disciplinar. A própria linha Q106 exige separar eventos únicos de participações e restringir detalhe clínico. Tudo continua candidato/TODO.

## Auditoria 1179 — separar entrega familiar de impacto social (2026-12-09)
A revisão de Q129–Q150 confirmou salvaguardas para linha de base, coorte, cobertura, limites de inferência causal, menores e indicadores financeiros. Identifiquei risco de leitura duplicada entre Q078 (“famílias com entrega concluída”) e Q131 (“famílias impactadas”): a entrega sozinha não prova impacto nem benefício a todos os familiares. Acrescentei ao README da matriz a distinção entre Q078, Q131 e Q145; não alterei a matriz, todos continuam TODO.

## Auditoria 1180 — revisar Home Care e operações externas Q151–Q175 (2026-12-09)
A revisão das fórmulas, permissões e critérios de aceite encontrou separação explícita entre visitas logísticas e sessões clínicas, plano e execução, capacidade e atendimento realizado, além de restrições para endereço, dados clínicos, atrasos, custos e grupos pequenos. Não surgiu falha documental que justifique alterar as perguntas. As decisões continuam pendentes na Etapa 00; testes e homologação não foram realizados.

## Auditoria 1181 — incluir métricas de motoristas na salvaguarda de autoria funcional (2026-12-09)
Na revisão de Q176–Q200, identifiquei que o README da matriz aplicava a salvaguarda de finalidade, acesso nominal e não uso disciplinar a métricas de outras equipes, mas não citava viagens/jornada de motoristas nem uso de veículo associado a uma pessoa. Incluí Q176, Q177 e Q200, com regra de atribuição para viagens compartilhadas, validação institucional da jornada e vedação de ranking individual por uso de veículo. As perguntas e permissões continuam candidatas; sem implementação ou testes.

## Auditoria 1182 — ampliar salvaguarda para indicadores de equipes externas (2026-12-09)
A revisão de Q201–Q215 confirmou salvaguardas contra mistura de deslocamento, atendimento clínico, custo e impacto. Identifiquei que Q206–Q208 e Q210–Q212, métricas de capacidade, tempo, gargalo e cumprimento por equipe, não estavam explicitamente no gate geral contra avaliações injustas por contagens/tempos isolados. Atualizei o README para exigir comparabilidade de serviço/território, separar evidência de hipótese, restringir dados clínicos e vedar inferência de culpa ou desempenho isolado. Requisitos seguem candidatos; sem implementação, testes ou homologação.

## Auditoria 1183 — revisar propostas de qualidade, segurança e continuidade Q216–Q230 (2026-12-09)
A revisão de fórmulas, permissões, aceite e proveniência confirmou que Q216–Q230 estão marcadas como propostas da equipe, sem enunciados-fonte, pendentes de homologação. Os critérios já evitam merge automático de possíveis duplicatas, exposição de contatos/segredos, inferência de intenção maliciosa e tratar configuração de backup como prova de restauração. Não identifiquei lacuna documental que justifique alteração nesta rodada; testes e homologação não foram realizados.

## Auditoria 1184 — revisar propostas de continuidade, qualidade e capacidade Q231–Q250 (2026-12-09)
A revisão de fórmulas, permissões, aceite e proveniência confirmou que Q231–Q250 estão marcadas como propostas da equipe e aguardam homologação. Os critérios distinguem correlação de impacto, contingência manual de registros digitais, solicitação reaberta de nova solicitação, falta de vaga de slot reaproveitado, anonimato de confidencialidade em denúncias e backup de restauração testada. Não identifiquei lacuna documental que justifique alteração nesta rodada; não houve implementação, testes ou homologação.

## Auditoria 1185 — leitura estática do fluxo local Auth 01C (2026-12-09)
Revisão de leitura das rotas de login, recuperação, callback, MFA, atualização de senha, logout, guardas de sessão, origens e configuração Supabase. O acesso ao workspace segue limitado ao ID sintético configurado; a área continua sem permissões institucionais. Recuperação mantém resposta genérica, sessão/grant temporário e tentativa de claim única; MFA só libera AAL2 após validar identidade e sessão. Não identifiquei falha confirmada que justifique edição. Isto não é revisão independente, execução de testes, teste E2E ou homologação; conta de teste, e-mail controlado e credenciais/configurações aprovadas continuam pendentes. Nenhum acesso remoto ou dado real foi usado.

## Auditoria 1186 — reavaliar três achados históricos de segurança da Parte 01C (2026-12-09)
Conferi o worktree atual contra os três riscos registrados: (1) o uso do Auth no app é limitado ao UUID sintético configurado nas rotas de entrada/recuperação/MFA e na área autenticada, com origem/alvo DEV/Preview exigidos; (2) as RPCs de recovery usam identidade e session_id do JWT, RLS, uma linha por usuário/sessão, e o pruning da migration aditiva remove expirados apenas do usuário autenticado; (3) erros ambíguos após iniciar verify TOTP resultam em reautenticação e a rota descarta cookies staged. Existem testes de regressão no worktree, mas não foram executados nesta revisão. Revisão estática não equivale a revisão independente ou validação runtime. Nenhum código ou serviço remoto foi alterado.

## Auditoria 1187 — revalidar estado conectado de DEV e Preview (2026-12-09)
Conectores somente leitura confirmaram Supabase `ACTIVE_HEALTHY`, 4 migrations, tabela privada de recovery com RLS e 0 linhas, sem tabelas `public`, e checagens security/performance/health completas sem issues. Vercel `amigosolidariosofc` segue `live=false`, deployment mais recente READY em `staging`, cinco recentes em `staging`, e único alvo Production está `CANCELED`. GET anônimo no deployment/alias estável redireciona para autorização Vercel (302); domínio `amigosolidariosofc.vercel.app` retorna 404. Atualizei o checklist simples para refletir isso. Sem escrita remota, autenticação, email, POST ou deploy.

## Auditoria 1188 — reconciliar configuração Vercel com pré-requisito do login de teste (2026-12-09)
Leitura sem descriptografar valores confirmou três variáveis públicas do Supabase DEV em Preview, nenhuma em Production e ausência de `SIGS_DEV_AUTH_TEST_USER_ID` no Preview. Atualizei o checklist para explicar que o login de teste só pode ser habilitado após a conta sintética ser criada por fluxo administrativo aprovado e seu ID ser cadastrado em Preview. Nenhuma variável foi criada/alterada; nenhum valor secreto foi lido/exibido; sem testes ou requisições Auth.

## Auditoria 1189 — conferir contagens e histórico de testes do checklist (2026-12-09)
Extraí os 524 IDs únicos de `PLANO_DE_TESTES.md`, usando a última ocorrência de cada ID: 68 PASS e 456 TODO; não há conflito de PASS/TODO entre linhas duplicadas. O plano registra 339/339 testes de aplicação e 122/122 pgTAP como últimas execuções em 2026-12-09. Ajustei o checklist para marcar esses valores como resultados registrados e não repetidos nesta revisão, e para distinguir testes de implementação dos casos de aceite pendentes. Não executei testes.

## Auditoria 1190 — revisar rastreamento de configuração local (2026-12-09)
A verificação de estado do Git confirmou `.env.local` presente, ignorado e não rastreado; `.env.example` e `.gitignore` rastreados. A regra `.env*` ignora ambientes locais e libera explicitamente o exemplo. No `.env.example`, os campos de URL/chave Supabase, host DEV/produção, ID sintético, caixa de recuperação e chave HMAC estão vazios; nenhum valor foi impresso. Esta checagem não executou Gitleaks nem inspecionou o conteúdo de `.env.local`; sem alteração de arquivos ou testes.

## Auditoria 1191 — revalidar a conexão local e o repositório GitHub (2026-12-09)
O `origin` local é `https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS.git`, na branch local `codex/sigs-foundation-preview`, que contém alterações staged, unstaged e arquivos ainda não rastreados. GitHub confirmou o repositório público, tamanho 0, sem branches encontradas por pesquisa de `main` e sem PRs. Portanto o código local não está no GitHub; a frase do checklist permanece correta. Não fiz commit, push ou outra escrita remota.

## Auditoria 1192 — publicar e conferir a Preview atual (2026-12-09)
Deployment `dpl_EGqciCjuadSLmkcNCJ7WZFLp2WgF` do projeto Vercel `amigosolidariosofc` ficou `READY` em `staging`; o projeto segue `live=false` e o único deployment Production listado está cancelado. `/` e `/api/health` retornaram 200; o login mostra que falta configurar a conta sintética; `/api/ready` retorna 503 porque o signup público do Supabase DEV está habilitado. Sem sessão, `/workspace` e `/mfa` trazem shell com redirect para `/`, `private, no-store`, `x-vercel-cache=HIT`, sem conteúdo protegido nem `Set-Cookie`; nonces HTML conferem com CSP. Links temporários de leitura foram revogados. O código não foi enviado ao GitHub e Production permaneceu intocada.

## Auditoria 1193 — confirmar o diagnóstico atualizado da Preview (2026-12-09)
A Vercel confirma o deployment `dpl_3VBtLEByGZjdJDw7NcUibd6KxpU4` como `READY` em `staging`, com SSO ativo e projeto `live=false`. `/api/ready` retorna 503, `Cache-Control: no-store`, Auth/REST alcançáveis, `publicSignupPolicy=enabled` e `syntheticAuthAllowlist=unconfigured`. O projeto Supabase DEV está `ACTIVE_HEALTHY`. Isso confirma configuração e diagnóstico, não login ou MFA real. As ferramentas Supabase conectadas não oferecem criação de usuários Auth e nenhuma alteração foi feita no painel, em Production ou no GitHub.

## Auditoria 1194 — verificar conta sintética e configuração Preview (2026-12-11)
No Supabase DEV, consulta somente leitura encontrou uma conta Auth, email confirmado, sem bloqueio e criada nas últimas 24 horas. Não consultei nem registrei email, senha ou ID. Cadastrei o ID da conta como variável sensível `SIGS_DEV_AUTH_TEST_USER_ID` em Preview somente; a listagem confirma que não existe em Production. A implantação atual `dpl_3VBtLEByGZjdJDw7NcUibd6KxpU4` continua READY em `staging`, mas é anterior à variável. Login real ainda não foi testado; cadastro público e URLs de retorno no DEV continuam pendentes. Sem alteração em Production ou GitHub.

## Auditoria 1195 — validar novo deploy com allowlist de teste (2026-12-11)
O redeploy `dpl_J1vN9Fhx1sWs666tCo8gV2LcJ2nh` está `READY` em `staging`. Smoke HTTP: `/` 200 com controles de login, CSP nonce presente; `/mfa` e `/workspace` retornam shell com sinal de redirect do Next e `private, no-store`; GET em `/api/auth/sign-in` retorna 405, como esperado para handler POST-only. `/api/ready` permanece 503 e 
o-store`: Auth/REST alcançáveis, `syntheticAuthAllowlist=configured`, `publicSignupPolicy=enabled`. Isso confirma que o env de Preview foi carregado, mas não valida login, navegação real ou sessão. A próxima ação remota depende de desativar signup público e cadastrar URLs de retorno no Supabase DEV; não há ferramenta conectada de escrita Auth nem sessão de Dashboard/browser. Production e GitHub não foram alterados.

## Auditoria 1196 — revisão Auth e dependências (2026-12-11)
Revisão direcionada de sign-in, sessão, MFA TOTP, recovery PKCE/OTP, atualização de senha e limites de entrada não encontrou um defeito explorável confirmado nesta rodada; não fiz alteração de código sem hipótese comprovada. 
pm audit --audit-level=moderate` encontrou 0 vulnerabilidades. Validação local atual: 29 arquivos, 341/341 testes, lint em 69 arquivos e TypeScript passaram. Supabase CLI 3.5.0 está no WSL; não há token (`supabase whoami`) nem subcomando `auth`, embora `config push` aceite configuração Auth remota. O MCP não oferece escrita Auth. Não enviei a config local: ela usa Site URL `http://127.0.0.1:3000` e allowlist vazia, então um push integral poderia quebrar os callbacks do DEV. Signup público e redirect URLs seguem dependendo de configuração Dashboard ou token com escopo autorizado e diff remoto revisado. Nenhuma alteração remota, Production ou GitHub.

## Auditoria 1197 — revisar acessibilidade e fluxo da tela de login (2026-12-11)
Revisão do componente confirmou rótulos vinculados aos campos, estado assíncrono anunciável, foco no título ao trocar entre login/recuperação, erros genéricos e controles bloqueados quando a configuração falta. Não encontrei falha confirmada que justificasse mudança. 
pm test -- src/app/login-form.test.ts` passou 13/13. Isso cobre componente e fluxos simulados; não substitui navegação visual/browser nem autenticação real.

## Auditoria 1198 — evitar inicialização Auth em visitantes anônimos (2026-12-11)
O Proxy criava um cliente Supabase e chamava `getClaims()` em toda requisição mesmo sem cookie de sessão. A implementação agora verifica o cookie padrão derivado do host e suas partes numeradas antes de inicializar Auth; visitantes sem sessão mantêm CSP validada e não passam pelo cliente. RED reproduziu a chamada desnecessária; GREEN incluiu cookie base e chunked. A primeira suíte ampla encontrou três mocks de teste sem cookie que assumiam o comportamento antigo; ajustados para enviar uma sessão expirada, mantendo a asserção fail-closed. Validação final: 29 arquivos, 343/343; lint, typecheck e build passaram; `git diff --check` e verificação staged passaram sem erros. O Supabase Auth não foi chamado por tráfego real; Preview e Production não foram alterados.

## Auditoria 1199 — revalidar dependências e segredos versionados (2026-12-11)

pm audit --audit-level=low` encontrou 0 vulnerabilidades. Gitleaks 8.30.1, executado pela imagem fixada por digest no Docker da WSL, encontrou 0 achados nos arquivos rastreados e não ignorados do worktree. A análise de histórico encontrou 2 `generic-api-key` em fixtures: uma chave de teste explicitamente marcada como falsa e um UUID usado como dado sintético em teste pgTAP, ambos no commit `00bb3e05db311e51078fbe15216e490b9de1c54b`. Não foram identificadas credenciais reais nesses achados. `.env.local` e `.next` são ignorados e não fazem parte do scan de fonte; a varredura inicial do worktree completo os sinalizou, então nenhum valor foi exibido ou registrado. CI/GitHub remoto não foi executado. O resultado vale para o worktree e referências locais atuais; não comprova commits inacessíveis nem substitui a verificação remota de CI.

## Auditoria 1200 — revalidar estado de deploy e Supabase DEV (2026-12-11)
Consulta de leitura confirmou o projeto Vercel `amigosolidariosofc` com `live=false`; a implantação mais recente `dpl_HV7BTKrN3h9CuSzWRzdQTnGRTP2x` está `READY`, protegida por SSO e sem alvo Production. O smoke de `/api/ready` respondeu 503 
o-store`: URL/configuração Auth/REST alcançáveis, `publicSignupPolicy=enabled` e allowlist sintética configurada. O Supabase `ephujmowttoqckmlizpm` está `ACTIVE_HEALTHY`; Advisor mantém um aviso: proteção de senha vazada desativada. Nenhuma configuração ou dado remoto foi alterado. Login real, MFA e recuperação ainda não foram validados.

## Auditoria 1201 — revisão estática da recuperação de senha (2026-12-11)
Revistos `recover`, callback PKCE/OTP, assinatura HMAC e validade dos cookies/grants, validação de origem, limite/parse de JSON, `update-password` e testes existentes. A rota só envia email ao destinatário sintético aprovado; callback vincula conta/sessão verificadas e exige grant temporário, e resultado incerto ao atualizar senha encerra o fluxo. Não encontrei falha explorável confirmada para corrigir nesta leitura. Não executei testes nem alterei código. Login, recuperação de email, MFA e sessão continuam sem validação ponta a ponta; essa revisão não equivale a homologação independente.

## Auditoria 1202 — isolamento local das tabelas institucionais (2026-12-11)
Na migration local 01B, `organizations`, `units` e `user_unit_assignments` têm RLS habilitada, privilégios revogados de `PUBLIC`, `anon`, `authenticated` e `service_role`, e nenhuma policy de acesso. Os testes pgTAP verificam RLS e negação aos papéis da API. Resultado: estado local fechado por padrão, mas os módulos não podem ler ou gravar esses dados; políticas só devem ser abertas após aprovar a matriz explícita de permissões. A migration não foi aplicada ao Supabase remoto e não executei pgTAP nesta revisão.

## Auditoria 1203 — revalidar ACLs padrão no Supabase DEV (2026-12-11)
Consulta read-only confirma 0 tabelas/views permanentes em `public`; as únicas funções `public` executáveis por papéis da API são `sigs_recovery_issue/claim/consume`, todas apenas por `authenticated` e `SECURITY INVOKER`. Porém, `pg_default_acl` segue concedendo privilégios padrão de tabelas, sequências e funções a `anon`, `authenticated` e `service_role` para objetos futuros criados por `postgres` e `supabase_admin`. O Supabase documenta essas grants como comportamento de projetos existentes; RLS continua sendo controle separado por linha. As migrations locais revogam defaults de `postgres`, mas não constam no histórico remoto. D00-24 limita a autorização remota atual a Auth técnico/conta sintética; 01B segue local por D00-23. Não apliquei mudanças remotas; tratar como hardening DEV pendente de autorização específica antes de criar objetos de negócio. Fonte: [Supabase — Securing your API](https://supabase.com/docs/guides/api/securing-your-api).

## Auditoria 1204 — revalidar grants e RLS de recuperação no DEV (2026-12-11)
Inspeção read-only do catálogo remoto conferiu a tabela `private.sigs_auth_recovery_grants` com RLS ativa e acesso de tabela apenas a `authenticated`; policies limitam SELECT/INSERT/UPDATE/DELETE ao `auth.uid()` e `session_id` da sessão, com transições de grant restritas. `sigs_recovery_prune_expired()` é `SECURITY DEFINER`, `search_path` vazio, exige usuário autenticado e elimina expirados apenas desse usuário; só `authenticated` executa. As três RPCs públicas são `SECURITY INVOKER`, também apenas `authenticated`, e os corpos observados correspondem às migrations remotas registradas. Não encontrei drift de privilégio nesta revisão; nenhum teste E2E ou escrita foi realizado.

## Auditoria 1205 — executar pgTAP de privilégios padrão no DEV local (2026-12-11)
`supabase test db supabase/tests/database/public_default_privileges.test.sql --workdir /mnt/c/Users/User/.codex/workspaces/AMIGOSOLIDARIOS` usou a stack local `127.0.0.1:26170`: 1 arquivo, 21/21 assertions PASS. O teste confirma que objetos públicos de prova não recebem grants de Data API não aprovados, que objetos de prova estão protegidos por RLS e que funções não aprovadas não ficam executáveis. A transação do teste foi rollback; nenhum objeto de prova persistiu. Não usei `--remote` nem alterei o projeto hospedado.

## Auditoria 1206 — executar pgTAP da Parte 01B local (2026-12-11)
`supabase test db supabase/tests/01b_organization_units.test.sql --workdir /mnt/c/Users/User/.codex/workspaces/AMIGOSOLIDARIOS` usou a stack local `127.0.0.1:26170`: 1 arquivo, 53/53 assertions PASS. Validou raiz institucional única e protegida, constraints de unidades/códigos/estados, vínculos explícitos e negação de acesso dos papéis API. Isso valida o schema local, mas não autoriza nem testa policies de leitura/gravação funcionais; a matriz RBAC segue pendente. Sem `--remote` e sem alteração hospedada.

## Auditoria 1207 — executar suíte pgTAP completa local (2026-12-11)
`supabase test db --workdir /mnt/c/Users/User/.codex/workspaces/AMIGOSOLIDARIOS` executou na stack local `127.0.0.1:26170`: 6 arquivos, 122/122 assertions PASS. Cobriu 01B, privilégios padrão, recuperação Auth, limites de grant, deduplicação e políticas/RLS. Não usou `--remote`; nenhum banco hospedado foi alterado. Login, MFA e recuperação por email continuam sem prova ponta a ponta.

## Auditoria 1208 — smoke HTTP local do login (2026-12-11)
Servidor Next local foi iniciado e encerrado nesta sessão. `GET /` retornou 200, HTML com um campo email, um campo senha e dois labels; CSP, `X-Content-Type-Options: nosniff` e `Cache-Control: no-store` presentes. `GET /api/health` retornou 200. Playwright não está instalado e a sessão CUA retornou “Local browser access is unavailable”; portanto a verificação visual, teclado, mobile/hidratação e autenticação real não foram executadas. Nenhuma credencial foi enviada e nenhum ambiente remoto foi acessado.

## Auditoria 1209 — concluir validação visual e alinhar o estado da Parte 01 (2026-12-11)
Consulta read-only no Supabase DEV encontrou um usuário confirmado e não removido; o UUID foi configurado somente no `.env.local` ignorado para habilitar a conta local. Playwright 1.65.2/Edge headless confirmou desktop e mobile, foco visível, botão Entrar ativo, sem overflow ou erros de página/console; destinos externos bloqueados e nenhum formulário enviado. A recuperação local continua desativada. Vercel reporta `live=false`, deployment mais recente READY na branch Preview e `SIGS_DEV_AUTH_TEST_USER_ID` sensível no target `preview`; o deployment foi criado depois da variável. Nenhuma escrita remota, deploy, push ou alteração de Production.
## Auditoria 1210 — publicar Preview e verificar o acesso Auth sem credenciais (2026-12-11)
Deployment direto de 42 arquivos do worktree em `amigosolidariosofc`: `dpl_449uMV8PF1Dw3hs2j9dgtVygyqfh`, `READY`, target Preview (
ull`); nenhum `.env`, teste, documento ou migration foi enviado. Vercel autenticado confirmou `/` 200 com Entrar ativo e `/api/health` 200; sem sessão SIGS, `/workspace` e `/mfa` retornam `private, no-store` com sinal de redirect e sem conteúdo protegido. `/api/ready` 503 por `publicSignupPolicy=enabled`; configuração Supabase válida, Auth/REST alcançáveis e allowlist configurada. Projeto `live=false`; Production e GitHub não alterados. Sem POST/login, senha, sessão, MFA ou recuperação E2E.
## Auditoria 1211 — verificar estado visual desativado no build local (2026-12-11)

pm test -- src/app/login-form.test.ts`: 15/15 PASS, incluindo assertions das classes disabled/enabled; 
px biome check src/app/login-form.tsx src/app/login-form.test.ts`: PASS; 
pm run build`: exit 0. O CSS gerado contém regras para `disabled:cursor-not-allowed`, `disabled:bg-slate-200`, `enabled:hover` e `enabled:active`. `git diff --check` sem erros. Chrome local em desktop confirmou inputs e ações desativados, aviso de conta de teste ausente e aparência neutra do botão Entrar; a allowlist foi invalidada apenas no processo local, sem editar `.env.local`. Nenhuma credencial ou formulário foi enviado. Mobile não foi revalidado após esta mudança de estilo. Servidor local encerrado. Nenhum deployment, GitHub, Production ou alteração remota.

## Auditoria 1212 — publicar e verificar a Preview do login (2026-12-11)
Deployment `dpl_6GJUMqCQqbK41eu1YAd7UVTsNNxE` do projeto `amigosolidariosofc`: `READY`, target padrão Preview (
ull`), 39 arquivos de app/config; `.env`, testes, documentação e migrations não foram enviados. `GET /` 200 com título SIGS, Entrar ativo e recuperação desativada; o CSS servido inclui os seletores disabled/enabled corrigidos. `/api/health` 200. `/api/ready` 503 com `publicSignupPolicy=enabled` (configuração Supabase válida, Auth/REST alcançáveis, allowlist configurada). Sem sessão, `/workspace` e `/mfa` retornam 200, `private, no-store`, marcador `NEXT_REDIRECT;replace;/;307;` e nenhum conteúdo protegido. Projeto segue `live=false`; nenhum login, POST, email, MFA, Production ou GitHub foi alterado.

## Auditoria 1213 — desativar controle de mostrar senha e revalidar localmente (2026-12-11)
`src/app/login-form.tsx` agora desativa o controle Mostrar quando o login não está configurado, e os estilos de hover/cursor/cor só indicam interação quando habilitado. O novo teste reproduziu falha antes da correção e passou depois. Verificação atual: 
pm test` 29 arquivos/346 testes PASS; 
pm run lint` (69 arquivos), 
pm run typecheck` e 
pm run build` PASS. A Preview `dpl_WQz4eDLwJK1W7HzStJjr8P2hiajm` terminou `READY`, target 
ull` (Preview), usando 40 arquivos sem `.env`, testes, documentos ou migrations. Smoke: `/` 200 com formulário/controle Mostrar; `/api/health` 200; `/api/ready` 503 por cadastro público habilitado no Supabase DEV; `/workspace` e `/mfa` sem sessão não expõem conteúdo e levam ao redirect para `/`. Projeto `live=false`; Production e GitHub não alterados. Nenhum login ou credencial foi testado.

## Auditoria 1214 — reconciliar pendências Auth 01C e estado remoto (2026-12-11)
O plano mantém abertos os redirects Auth no Supabase DEV e os testes reais de login/refresh/logout/TOTP. Estado lido agora: Supabase `ephujmowttoqckmlizpm` `ACTIVE_HEALTHY`, quatro migrations; Vercel `amigosolidariosofc` latest Preview `dpl_WQz4eDLwJK1W7HzStJjr8P2hiajm` READY, target 
ull`, SSO ligado e `live=false`. Smoke atual: `/` e `/api/health` 200; `/api/ready` 503 por `publicSignupPolicy=enabled`; rotas protegidas sem sessão não retornam conteúdo. A versão da Preview foi criada após a allowlist sensível de Preview; root indica login configurado, mas isso não prova sessão. Ferramentas conectadas não oferecem escrita de configuração Auth e CUA informou que não há acesso ao navegador local nesta conversa. Nenhuma configuração Auth/banco/Production ou conteúdo GitHub foi alterado; a limitação permanece explícita.

## Auditoria 1215 — reconciliar links e estados resumidos do checklist (2026-12-11)
Revisei os estados apresentados como atuais: a frase de redefinição de senha e os links da Preview ainda apontavam para deployments anteriores. Corrigi para o deployment `dpl_WQz4eDLwJK1W7HzStJjr8P2hiajm` READY e esclareci que o fluxo de recuperação real continua sem teste E2E. A API GitHub confirmou o repositório esperado `dinheirodegraca013-spec/AMIGOSOLIDARIOS`, `size=0`; checklist agora diz que não há código versionado no remoto. Nenhuma escrita, push, alteração de deployment ou teste de código nesta rodada.

## Auditoria 1216 — revisão de segurança focada de login e sessão (2026-12-11)
Leitura estática focada de validação CSRF/origem, parser JSON, login, Proxy e gate do workspace não encontrou falha confirmada. 
pm test -- src/app/api/auth/sign-in/route.test.ts src/lib/auth/http.test.ts src/proxy.test.ts src/app/workspace/page.test.ts`: 4 arquivos/60 testes PASS. 
pm audit --audit-level=low`: 0 vulnerabilidades. Limitações: login, sessão, logout e MFA reais, recovery email e isolamento de cache com sessão autenticada seguem sem validação E2E. Nenhum código ou serviço remoto foi alterado.

## Auditoria 1217 — respostas Auth sem método agora são privadas (2026-12-11)
O smoke da Preview revelou que GET em `/api/auth/*` retornava 405 sem `private, no-store`. RED: seis casos novos falharam; GREEN: o Proxy agora define `private, no-store` para todo `/api/auth/*`. Testes incluem GET nas seis rotas e HEAD/OPTIONS/POST no Proxy. Suíte completa: 29 arquivos/355 testes PASS; lint (69 arquivos), typecheck e build PASS. Preview `dpl_5KsUNjw2BfiDbwH84u1bqjCrxxDz` READY; GET nos seis endpoints Auth retornou 405, `private, no-store`, sem `Set-Cookie`, `x-vercel-cache: MISS`. Em servidor local de produção, HEAD retornou 405 e OPTIONS 204, ambos privados/sem cache e sem cookies. A raiz retornou 200 duas vezes, com 13 nonces CSP consistentes por resposta. Projeto continua `live=false`; nenhum login real, POST remoto, Production, Supabase ou GitHub alterado.

## Auditoria 1218 — corrigir política de referência do callback Auth (2026-12-11)
O callback inválido local redirecionava com `303`, `private, no-store` e sem cookie, mas recebia `Referrer-Policy: strict-origin-when-cross-origin`, apesar da rota definir 
o-referrer`. Causa: a regra global de headers vinha depois da regra específica. Regra `/auth/callback` movida após a global e smoke HTTP ampliado para validar status, destino, cache, referrer, cookie e corpo. RED reproduzido antes da correção; GREEN após 
pm run build` e 
ode scripts/ci/verify-csp-http.mjs`. 
pm test -- src/app/auth/callback/route.test.ts`: 22/22 PASS; 
pm run lint`: 69 arquivos PASS. Nenhum fluxo de recuperação real, ambiente remoto, banco, deploy ou Production foi testado/alterado.

## Auditoria 1219 — publicar correção do callback na Preview (2026-12-11)
Deployment `dpl_DY6MenS4D3Acfhj6w3N7AuymLQrj` do projeto `amigosolidariosofc`: `READY`, target padrão (
ull`, Preview), criado com 38 arquivos de app/configuração; sem `.env`, testes, documentos, migrations ou alteração GitHub. Build Vercel compilou Next.js 16.4.6 e reportou 0 vulnerabilidades. Leitura autenticada: `/` 200, `/api/health` 200/no-store, `/api/ready` 503/no-store por cadastro público habilitado. Fetch do callback segue redirect same-origin e termina na tela inicial 200; o smoke local de produção confirmou 303, `private, no-store`, 
o-referrer`, sem cookie/corpo. O projeto segue `live=false`; Production e Supabase não foram alterados; login real não foi testado.

## Auditoria 1220 — confirmar bloqueio de prontidão e aviso de build (2026-12-11)
A rota `/api/ready` consulta `/auth/v1/settings`; o retorno remoto atual informa `publicSignupPolicy=enabled`, enquanto Auth e REST estão alcançáveis. Isso corresponde ao bloqueio esperado até desativar cadastro público no Supabase DEV. O conector tem ferramentas de banco/projeto, mas nenhuma de edição da configuração Auth; não houve mudança remota. A [documentação oficial do Supabase](https://supabase.com/docs/guides/auth/general-configuration) indica que, desativando novos cadastros, somente usuários existentes podem entrar. Vercel também reportou 
pm warn Unknown env config "cache-dir"` durante instalação; não há chave correspondente no `.npmrc` local/projeto nem variável NPM/CACHE do projeto Vercel; a origem permanece desconhecida. Build continuou e deployment ficou READY. Sem alteração de código, Auth, banco ou Production.

## Auditoria 1221 — especificar URLs Auth para previews rotativas (2026-12-11)
Inspecionei `getAuthRedirectOrigin()`: desenvolvimento usa `http://127.0.0.1:3000`; Preview usa o `VERCEL_URL` gerado, restrito ao slug deste projeto/equipe, e envia `redirectTo=/auth/callback`. O deployment atual não possui aliases Vercel. Atualizei o checklist com a URL local e o padrão glob restrito ao host Vercel deste projeto, no caminho `/auth/callback`. A [documentação Supabase de Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) permite `*` para hosts de Preview e recomenda padrões específicos em produção. Não pude comparar com o `Site URL` atualmente configurado, pois o conector não expõe leitura da configuração Auth; nenhuma alteração remota.

## Auditoria 1222 — leitura Auth direta no Supabase DEV (2026-12-11)
GET somente leitura para `https://ephujmowttoqckmlizpm.supabase.co/auth/v1/settings`, autenticado com chave publishable (não exibida), retornou `disable_signup=false`. A resposta não contém `site_url` nem `uri_allow_list`; não dá para confirmar esses valores por essa API pública. Isso confirma que `/api/ready` 503 é causado pelo cadastro público ativo, não por indisponibilidade Auth/REST. Nenhuma escrita ou envio de credenciais; produção intocada.

## Auditoria 1223 — auditar cobertura atual do Supabase DEV (2026-12-11)
`supabase_get_issues` com severidade `info` confirmou checks de segurança, desempenho e saúde como completos; único achado: `auth_leaked_password_protection` warning. Organização `amigosolidarios` está no plano `free`; a documentação oficial informa que a proteção exige Pro+. `supabase_list_migrations` retornou quatro migrations hospedadas. `supabase_list_tables` não encontrou tabelas de aplicação em `public`; existe apenas `private.sigs_auth_recovery_grants` do SIGS com RLS e 0 linhas. O schema 01B segue somente no worktree local. Atualizei checklist; não apliquei migrations, upgrade ou alteração remota.

## Auditoria 1224 — endurecer privilégios padrão do Supabase DEV (2026-12-11)
A execução anterior de `harden_public_default_privileges` não retornou confirmação legível; verifiquei antes de qualquer retry. A migration `20261211211621` está registrada e restringe defaults de objetos criados por `postgres`. A consulta inicial filtrava apenas essa role. A auditoria ampliada encontrou defaults permissivos de tabelas, sequências e funções para objetos criados por `supabase_admin`; nenhum SQL adicional foi aplicado. A revisão 1225 esclarece que esses defaults se aplicam somente a objetos criados pela role gerenciada, sem exposição atual confirmada. O conector executa como `postgres`, não superuser e sem membership em `supabase_admin`, portanto não pode revogá-los. Migrations de negócio devem criar objetos como `postgres` e seguir D00-23. Production e 01B não foram alteradas.

## Auditoria 1225 — auditar todas as roles de privilégios padrão (2026-12-11)
Consulta read-only a `pg_default_acl` para todas as roles confirmou: defaults de `postgres` em `public` só mantêm grants ao próprio `postgres`; defaults de `supabase_admin` ainda concedem acesso a `anon`, `authenticated` e `service_role`. `supabase_admin` é gerenciado pela plataforma, e o conector opera como `postgres` sem membership; não pode alterar aqueles defaults. Eles valem para objetos criados por `supabase_admin`; não há exposição atual confirmada. Migrations de negócio devem criar objetos como `postgres` e continuar respeitando D00-23. Nenhuma nova escrita remota ou teste foi executado.

## Auditoria 1226 — revalidar funções públicas e grants no Supabase DEV (2026-12-11)
Consulta somente leitura confirmou quatro funções em `public`: `rls_auto_enable()` sem EXECUTE para papéis da API, e três RPCs recovery executáveis apenas por `authenticated`; `anon`, `service_role` e `PUBLIC` não têm EXECUTE em nenhuma delas. A primeira forma da consulta falhou porque PostgreSQL não reconhece `PUBLIC` como role nomeada em `has_function_privilege`; repeti usando `aclexplode`, sem alterar dados. A tabela institucional ainda não existe no DEV; o resultado limita-se ao catálogo atual.

## Auditoria 1227 — aplicar hardening local e repetir pgTAP (2026-12-11)
A stack Supabase local correta (`9b3656b4`, `127.0.0.1:26170`) estava saudável; `migration list` mostrou apenas `20261211211621_harden_public_default_privileges` pendente. Apliquei essa migration apenas no banco local; a lista posterior confirmou 10/10 migrations alinhadas. `supabase test db --stack 9b3656b4 --workdir /mnt/c/Users/User/.codex/workspaces/AMIGOSOLIDARIOS`: 6 arquivos, 122/122 PASS. Nenhum comando `--remote`; Supabase DEV hospedado, Production, Vercel e GitHub não foram alterados.

## Auditoria 1228 — conferir contagem e proveniência da matriz Q001–Q250 (2026-12-11)
Validação local com `Import-Csv -Delimiter ';'` confirmou 250 linhas, 250 IDs e RequirementIDs únicos, sequência Q001–Q250 sem lacunas, grupos X01–X16 totalizando 250. Q001–Q215 estão como `BASELINE_PENDING_HOMOLOGATION` e com origem iniciada por `Derivada`; Q216–Q250 estão como `PROPOSAL_PENDING_HOMOLOGATION` e origem iniciada por `Proposta`. As 250 linhas continuam `TODO_STAGE_00`, com mapeamento candidato; nenhuma é PASS. A checagem não altera documentos nem homologa requisitos.

## Auditoria 1229 — validar formulário vazio em navegador local (2026-12-11)
No Chrome em `http://127.0.0.1:3000`, GET `/` respondeu 200 com CSP e `Cache-Control: no-store`. Clique em Entrar com campos vazios exibiu a validação nativa “Preencha este campo”; o log do Next mostrou somente GET `/`, sem chamada POST ao Auth. Nenhuma credencial foi inserida. A recarga inicial apresentou `ERR_CONNECTION_REFUSED`; causa confirmada: servidor Next local não estava rodando. Iniciei 
pm run dev`, confirmei HTTP 200 e restaurei a tela limpa; o processo continua ativo para inspeção local. Nenhum Supabase ou Vercel hospedado foi alterado.

## Auditoria 1230 — melhorar nome acessível do controle de senha e revalidar acesso ao Dashboard (2026-12-11)
O botão mostrava “Mostrar”/“Ocultar” sem explicitar o objeto no nome acessível. Um teste regressivo falhou antes da correção; agora o nome acessível é “Mostrar senha”/“Ocultar senha” e `aria-controls` aponta para o campo. Não foi usado `aria-pressed`, pois a ação e o nome mudam. Verificação final: formulário 16/16, suíte completa 355/355, lint (69 arquivos), TypeScript, 
ext build`, Biome focado e `git diff --check` PASS. A tentativa de abrir diretamente a configuração Auth do Supabase DEV redirecionou à tela de login do Dashboard; nenhuma credencial foi inserida/enviada nem configuração modificada. A mudança de código é local e ainda não foi publicada na Preview. Production permanece intocada.

## Auditoria 1231 — publicar e conferir a correção acessível na Preview (2026-12-11)
Criei a Preview `dpl_6A1LSEt2ww9x9ySVNWqcagbzu3A3` no projeto Vercel `amigosolidariosofc`, com 38 arquivos de runtime/configuração, sem `.env`, testes, documentos, migrations ou push GitHub. Build ficou `READY`. Smoke autenticado: `/` 200 e HTML contém `aria-label="Mostrar senha"`/`aria-controls="password"`; `/api/health` 200/no-store; `/api/auth/sign-in` por GET 405, `private, no-store`, corpo vazio; `/api/ready` 503 porque o cadastro público no Supabase DEV permanece habilitado. Projeto continua `live=false`, `target=null`; Production e Supabase não foram alterados. Nenhum POST de login/credencial foi enviado.

## Auditoria 1232 — revalidar CSP por resposta e páginas protegidas na Preview (2026-12-11)
Duas leituras GET da home retornaram 200 com `x-vercel-cache=HIT`; cada resposta trouxe nonce CSP diferente e consistente entre header/HTML daquela resposta. Sem sessão, `/workspace`, `/mfa` e `/update-password` retornaram 200 com `private, no-store`, sem conteúdo protegido e com sinal interno `NEXT_REDIRECT` para `/` (307). A leitura confirma o HTML/headers; não foi usado navegador com sessão nem enviada credencial.

## Auditoria 1233 — revalidar capacidade local para configurar Auth DEV (2026-12-11)
O conector Supabase expõe SQL, migrations e gestão do projeto, sem ferramenta de escrita para configurações Auth. A tentativa de abrir a URL de configuração no Dashboard redirecionou à tela de login e não houve envio de credenciais. `supabase whoami` via WSL retornou “Access token not provided”; portanto o CLI local também não pode aplicar configuração Auth nesta sessão. Nenhuma alteração remota; cadastro público ainda ativo. A rota de prontidão permanece corretamente em 503 até o gate externo ser resolvido.

## Auditoria 1234 — reforçar foco de teclado nas ações MFA e publicar Preview (2026-12-11)
RED/GREEN: teste novo reproduziu ausência de `focus-visible:ring-2` no botão inicial da MFA; foram adicionados indicadores de foco e estados `hover`/`disabled` aos botões, foco claro ao link e altura mínima de 44px. Teste MFA 9/9; suíte 356/356; lint 69 arquivos, TypeScript e 
ext build` PASS. Nova Preview `dpl_FpVf3SDeM4UBhM1ad3kC31pzLVKR` ficou READY com 38 arquivos runtime/config, sem `.env`, testes, documentos, migrations ou GitHub. Smoke: `/` 200, `/api/health` 200/no-store, `/api/ready` 503 por signup ativo, GET `/api/auth/mfa/enroll` 405/private/no-store; `/mfa` sem sessão permanece privado com sinal de redirect. A tela autenticada não foi aberta no navegador; MFA real não foi testado. `live=false`, Production/Supabase inalterados.

## Auditoria 1235 — mover o foco ao campo TOTP após iniciar enrollment (2026-12-11)
O teste de fluxo reproduziu que, após o botão inicial desaparecer, o foco caía no `body`. Adicionei foco automático ao input TOTP quando o enrollment é carregado. Teste MFA 9/9; suíte 356/356, lint (69 arquivos), TypeScript e build PASS. Preview `dpl_4bk7WW4gCeB26cmfkSJi8Mz13KrT` READY, target Preview; smoke sem sessão: `/` 200, `/api/health` 200, `/api/ready` 503 por signup ativo, GET enrollment 405 privado/sem cache e `/mfa` privado com redirect. Não foi possível verificar foco remoto sem sessão autenticada; o comportamento é coberto pelo teste do componente. Production/Supabase/GitHub intactos.

## Auditoria 1236 — manter foco na próxima ação após resposta MFA (2026-12-11)
RED/GREEN: após confirmação MFA, o foco caía no `body`; agora vai ao link de continuidade. A mesma referência serve à ação de entrar novamente quando Auth exige reautenticação. Teste MFA 9/9; suíte 356/356; lint (69 arquivos), TypeScript e 
ext build` PASS. Preview `dpl_6W4YJ9GpnsUaLBRMn9xq73oJKsus` READY, target padrão Preview. Smoke: `/api/health` 200/no-store; `/api/ready` 503 por cadastro público ativo; `/mfa` anônimo não revela conteúdo autenticado, mantém `private, no-store` e inclui sinal de redirect. `live=false`; sem credenciais/sessão real e sem alterações de Supabase, Production ou GitHub.

## Auditoria 1237 — preservar foco ao encerrar redefinição de senha (2026-12-11)
RED/GREEN: os resultados terminais de sucesso e falha removiam o formulário e deixavam o foco no `body`. Agora o foco segue para “Voltar para entrar” e o link tem indicador visual de teclado. Formulário 6/6; suíte 356/356; Biome nos dois arquivos, TypeScript e build PASS. Preview `dpl_2VjEwmPJ47pK7n5mf8afHca22E3g` READY; smoke: `/api/health` 200/no-store, `/api/ready` 503 por signup habilitado, GET no endpoint update-password 405/private/no-store, tela sem sessão `private, no-store` com redirect. Sem validação real de sessão; `live=false`, Supabase, Production e GitHub intocados.

## Auditoria 1238 — esclarecer HIT do shell das rotas protegidas (2026-12-11)
O smoke da Preview mostrou `x-vercel-cache=HIT`/`age`, apesar de `private, no-store`. O manifesto do build local classifica `/mfa` e `/update-password` como `PARTIALLY_STATIC`, com `response=empty`, `compute=blocking` e `htmlSize=0`; o GET remoto anônimo não contém formulário protegido e inclui redirect. A evidência indica que o HIT é do shell vazio e que o conteúdo continua condicionado ao render sob demanda; nenhuma exposição de conteúdo protegido foi observada. Isso não substitui um teste real com sessão autenticada. Nenhuma alteração de código ou ambiente externo.

## Auditoria 1239 — alinhar resumos ativos ao estado Auth atual (2026-12-11)
Revalidação read-only do Supabase DEV confirmou `ACTIVE_HEALTHY`, cinco migrations, zero tabelas `public`, uma tabela privada de recovery com RLS e zero linhas, e um usuário Auth confirmado/ativo. Vercel confirmou Preview `dpl_2VjEwmPJ47pK7n5mf8afHca22E3g` READY e projeto `live=false`. Corrigi os resumos atuais em README, baseline, Etapa 00 e arquitetura, que ainda diziam que não existia conta. Login real continua sem teste; `/api/ready` 503 por cadastro público habilitado. Nenhum dado pessoal exibido; nenhum serviço foi alterado.

## Auditoria 1248 — conferir tela publicada de login no Preview (2026-12-11)

Fetch autenticado da Vercel Preview retornou `/` 200 com CSP, campos de email/senha, ação de mostrar senha e região de status acessível; não há opção de criar conta. Recuperação está desativada pela configuração ausente. `/api/health` 200 e `/api/ready` 503 por signup DEV ativo. Nenhuma credencial foi enviada; smoke não prova login.

## Auditoria 1247 — revisar formulário de login (2026-12-11)

Revisão do formulário não encontrou falha reproduzível: validação nativa, autocomplete, alternância de senha, mensagens `aria-live`, erros genéricos e limpeza da senha estão cobertos. Teste focado `src/app/login-form.test.ts`: 16/16 PASS. Nenhum login real foi tentado; não houve mudança de código.

## Auditoria 1246 — verificar alternativa manual do MFA (2026-12-11)

Revisão da tela confirmou opção de chave manual quando o QR não puder ser lido; a chave é removida após confirmar TOTP. 
px vitest run src/app/mfa/page.test.ts --reporter=dot`: 9/9 PASS. Nenhuma mudança de código ou chamada a Auth real.

## Auditoria 1245 — reconciliar estado remoto da Parte 01 (2026-12-11)

| 01 | Fundação, autenticação, perfis, unidades, RLS e auditoria; execução sequenciada em 01A–01G em `PARTE_01_M01.md` | 01A verificada localmente. 01B segue apenas local, com API fechada até aprovação da matriz RBAC; 01C implementa login, recuperação controlada, troca de senha, TOTP/AAL2, workspace e logout, mas falta homologação real da sessão. O Supabase DEV tem um usuário confirmado; a allowlist sintética só é aceita em DEV/Preview. A Preview mais recente `dpl_7b1WcUPNfcnoGK8vcUHq2tchw1F2` está READY; a readiness é 503 por cadastro público habilitado. As URLs de retorno Auth e o login, refresh, logout, MFA e recuperação reais seguem pendentes. Production permanece intocada. Supabase DEV não tem tabelas públicas de negócio; defaults de `postgres` foram endurecidos e validados localmente/DEV; defaults de `supabase_admin` são geridos pela plataforma e não há exposição atual confirmada. |

## Auditoria 1249 — revisar atomicidade e escopo dos grants de recuperação (2026-12-11)

Revisão estática das migrations, políticas RLS, RPCs e rota de troca de senha: emissão é única por usuário/sessão, claim é atômico por `UPDATE ... RETURNING`, o grant expirado não pode ser usado, e falhas incertas encerram a sessão local. A função `SECURITY DEFINER` usa `search_path` vazio, exige usuário autenticado e só remove grants expirados do próprio usuário; a revisão não identificou falha confirmada. Não alterei código nem banco e não executei pgTAP nesta revisão. E2E real de Auth continua pendente.

## Auditoria 1250 — reexecutar pgTAP local após revisão dos grants (2026-12-11)

`supabase test db --workdir /mnt/c/Users/User/.codex/workspaces/AMIGOSOLIDARIOS`: stack local `127.0.0.1:26170`; 6 arquivos e 122/122 PASS, incluindo recuperação e RLS. Os testes executam com rollback; não foi usado `--remote` e nenhum serviço hospedado foi alterado. Resultado confirma as asserções automatizadas, não autenticação nem email ponta a ponta.

## Auditoria 1251 — revisar gates e cookies do fluxo MFA (2026-12-11)

Leitura estática da inscrição TOTP, desafio, callback de login, gate de `/mfa` e proteção do workspace: apenas a conta sintética aprovada com método de senha inicia MFA; a saída da inscrição não divulga segredo existente; o desafio exige fator pertencente ao usuário e confirmação de claims AAL2 da mesma conta/sessão antes de enviar cookies atualizados. Falhas de verificação/refresh descartam cookies enfileirados. Nenhuma falha confirmada; sem alteração de código, sessão Auth real ou teste de navegador autenticado.

## Auditoria 1252 — revisar configuração e ciclo de cookies Supabase no servidor (2026-12-11)

Revisão estática de `config.ts`, clientes Server Component/Route Handler e Proxy: URL exige HTTPS e host aprovado (ou porta loopback permitida em DEV), chave privilegiada é rejeitada, produção permanece fechada sem projeto confirmado, cookies são host-only/HttpOnly/SameSite=Lax e atualizações propagam headers de cache. Proxy só chama Auth quando encontra cookie de sessão ou quando a rota privada exige resposta sem cache; sem falha confirmada no escopo revisado. Nenhuma alteração de código ou teste executado nesta revisão.

## Auditoria 1253 — revalidar vulnerabilidades de dependências (2026-12-11)


pm audit --audit-level=low` terminou com código 0 e informou zero vulnerabilidades no lockfile consultado. A checagem não audita código próprio, segredos ou dependências fora do lockfile; nenhuma atualização de pacote foi feita.

## Auditoria 1254 — revalidar configuração pública de Auth DEV (2026-12-11)

GET read-only de `/auth/v1/settings` no projeto `ephujmowttoqckmlizpm`, com publishable key pública: `disable_signup=false`, provedor de email habilitado; a resposta pública não contém `site_url` nem `uri_allow_list`. Isso confirma que o cadastro público segue aberto e impede prontidão da Preview; endereços de retorno ainda não podem ser confirmados por essa API. Nenhum cadastro, login, envio de email ou alteração remota foi executado.

## Auditoria 1255 — risco de crescimento de recovery grants com signup aberto (2026-12-11)

Evidência: Auth DEV aceita cadastro público; no catálogo remoto, `authenticated` pode executar `sigs_recovery_issue()` e `anon` não. A RPC grava um grant próprio por par usuário/sessão e a limpeza remove expirados somente do usuário chamador. Portanto, contas autenticadas podem criar grants próprios fora da UI e deixar linhas expiradas; cadastro público aberto amplia a superfície para crescimento de armazenamento. Não há leitura/escrita de dados de outras contas pela função. Severidade provisória: disponibilidade/armazenamento, não acesso indevido confirmado. Mitigação antes de ampliar usuários: fechar signup e projetar quota/limpeza limitada, com teste; nenhuma mudança remota foi feita.

## Auditoria 1256 — conferir preenchimento e status da matriz Q001–Q250 (2026-12-11)

Leitura do CSV com seus cabeçalhos atuais confirmou 250 linhas sem campos vazios entre as 16 colunas, incluindo pergunta, origem, aceite candidato e evidência. Os status estão coerentes com a etapa: 215 `BASELINE_PENDING_HOMOLOGATION`, 35 `PROPOSAL_PENDING_HOMOLOGATION` e 250 `TODO_STAGE_00`. Isso confirma preenchimento documental, não a correção/homologação do conteúdo nem a execução dos casos de teste.

## Auditoria 1257 — fechar lacunas de identificadores na matriz de testes (2026-12-11)

Conferência comparou cada `AcceptanceAndTest` com os IDs do plano TC001–TC524. Antes, 13 requisitos não tinham ID algum; acrescentei `TC-Qxxx reservado, não escrito nem executado` a Q019, Q020, Q024, Q030, Q031, Q041, Q042, Q049, Q050 e Q056–Q059. Após a correção, 250/250 requisitos têm referência: 105 IDs reservados e 145 requisitos citando 58 IDs canônicos presentes no plano; nenhuma referência canônica ausente. Os 105 placeholders seguem sem casos escritos e todos os 250 requisitos seguem TODO, sem PASS ou homologação.

## Auditoria 1258 — automatizar integridade dos vínculos de teste na matriz (2026-12-11)

O validador `validateRequirementDocuments()` agora exige ID de teste em cada requisito, confere `TC-Qxxx` com a própria pergunta e confirma que cada `TCnnn` citado existe como caso detalhado no plano. Testes regressivos foram vistos falhar antes da implementação e passar depois. Verificação: suíte 364/364, lint (69 arquivos), TypeScript e `git diff --check` PASS. Os placeholders `TC-Qxxx` permanecem reservados; todos os requisitos seguem TODO.

## Auditoria 1259 — concluir build após a validação de rastreabilidade (2026-12-11)


pm run build` compilou com Next.js 16.4.6, checou TypeScript, gerou 16 páginas e terminou com código 0. Isso valida a compilação da aplicação; não executa/homologa os requisitos da matriz nem muda o estado dos módulos.

## Auditoria 1260 — revisar respostas de login e encerramento local de sessão (2026-12-11)

Leitura estática do login, logout e handlers: falhas Auth mantêm respostas genéricas; a senha é apagada após tentativa; logout retorna 503 se a revogação remota falhar, mas informa separadamente se o cookie local foi removido, e a interface distingue os dois estados. Não encontrei falha confirmada. Sem alteração ou teste Auth real nesta revisão.

## Auditoria 1244 — revisar o fluxo de recuperação de conta (2026-12-11)

Revisão estática do endpoint e do callback: resposta pública uniforme, envio externo restrito ao email de teste aprovado, redirect same-origin com PKCE, cookies `HttpOnly` e grant de recuperação vinculado a usuário/sessão, curto e de uso único. Não foi reproduzida falha no escopo revisado. Testes focados: 3 arquivos/40 testes PASS. Nenhum email, sessão real ou credencial foi usado; isso não comprova a recuperação E2E.

## Auditoria 1243 — revalidar condições do Auth DEV (2026-12-11)

Vercel Preview tem quatro variáveis: ID sintético, URL/chave pública do Supabase DEV e host permitido; não há chave administrativa nem variáveis de email de recuperação. A senha da conta Auth não está disponível. O conector Supabase não edita Auth e a automação do navegador está indisponível. Login/MFA e recuperação E2E não podem ser homologados com o estado atual; nenhuma alteração externa foi feita. `/api/ready` segue 503 por cadastro público habilitado.

## Auditoria 1242 — revalidar acesso à configuração Auth DEV (2026-12-11)

O conector Supabase não oferece edição de Auth e a automação do navegador está indisponível nesta sessão. `.env.local` aponta para a stack local e não contém credencial administrativa do Supabase hospedado; o código continua sem projeto Supabase Production aprovado. Nenhuma tentativa de escrita remota foi feita. `/api/ready` permanece 503 por `disable_signup=false`; a etapa continua pendente de acesso autenticado ao Dashboard ou credencial administrativa DEV autorizada.

## Auditoria 1241 — restringir allowlist sintética ao DEV/Preview (2026-12-11)

| 01 | Fundação, autenticação, perfis, unidades, RLS e auditoria; execução sequenciada em 01A–01G em `PARTE_01_M01.md` | 01A verificada localmente. 01B segue apenas local, com API fechada até aprovação da matriz RBAC; 01C implementa login, recuperação controlada, troca de senha, TOTP/AAL2, workspace e logout, mas falta homologação real da sessão. O Supabase DEV tem um usuário confirmado; a allowlist sintética só é aceita em DEV/Preview. A Preview mais recente `dpl_7b1WcUPNfcnoGK8vcUHq2tchw1F2` está READY; a readiness é 503 por cadastro público habilitado. As URLs de retorno Auth e o login, refresh, logout, MFA e recuperação reais seguem pendentes. Production permanece intocada. Supabase DEV não tem tabelas públicas de negócio; defaults de `postgres` foram endurecidos e validados localmente/DEV; defaults de `supabase_admin` são geridos pela plataforma e não há exposição atual confirmada. |

## Auditoria 1240 — foco visível no botão de saída (2026-12-11)
RED/GREEN: o teste detectou que o botão Sair não declarava indicador de foco; agora tem ring visível, altura mínima de 44px e estados hover/desabilitado coerentes. Logout 2/2; suíte 356/356, Biome 69 arquivos, TypeScript e build PASS. Preview `dpl_J3fgSgaACmL6u3N3sr4tYPByVBVQ` READY. Smoke anônimo: `/api/health` 200/no-store, `/api/ready` 503/no-store, GET `/api/auth/sign-out` 405/private/no-store, `/workspace` sem sessão `private, no-store`. Projeto `live=false`; Supabase, Production e GitHub inalterados; logout real não testado.


## Auditoria 1281 — tentativa de inspeção visual da tela de login (2026-12-12)

**BLOCKED:** cua.getState() confirmou que o navegador local não está disponível nesta sessão; nenhuma captura ou interação visual foi feita. Isso não invalida os smoke tests HTTP 200 da página e health na Preview, mas não cobre layout, teclado ou leitor de tela. Próxima ação: repetir a inspeção visual em uma sessão com navegador habilitado. Sem mudança adicional de código, deployment, Auth ou Production.

## Auditoria 1282 — corrigir rótulos de teste exibidos em Production (2026-12-12)

A tela de Production ainda mostrava rótulos de teste e referências à conta sintética em quatro áreas. Teste RED reproduziu a inconsistência; a UI agora mostra copy institucional em Production e mantém texto da conta sintética somente em DEV/Preview. Verificação: login form 19/19; suíte 378/378 em 30 arquivos; lint (70 arquivos), typecheck, build e `git diff --check` PASS. Preview `dpl_7AUcUtZpBsPy6P4pAu44xw9GiNvX` READY, sem alias/target; `/` e `/api/health` 200, `/api/ready` 503 por signup público habilitado em DEV. Production e Auth não foram alterados. Ramo Production validado por teste automatizado; nenhuma sessão Production foi usada.
## Auditoria 1283 — ocultar diagnóstico de prontidão em Production (2026-12-12)

`/api/ready` agora retorna apenas status e nome do serviço em Production; os detalhes técnicos permanecem nos ambientes de desenvolvimento/Preview. Teste RED reproduziu a exposição de `supabaseConfiguration`; GREEN: route tests 14/14. Suíte 378/378, lint (70 arquivos), typecheck e build PASS. Preview `dpl_4TtJmVYfWbhf68fWXDLAkBfu4vM7` READY: `/` e `/api/health` 200; `/api/ready` 503 com diagnóstico detalhado, conforme ambiente Preview protegido. O risco de chamadas repetidas sem rate limit continua como gate antes de Production. Nenhum recurso remoto Auth/DB ou Production foi alterado.
## Auditoria 1284 — revalidar GitHub, Vercel e Supabase DEV (2026-12-12)

GitHub `dinheirodegraca013-spec/AMIGOSOLIDARIOS` continua público e vazio (`size=0`); as alterações locais não foram publicadas. Vercel `amigosolidariosofc` mantém `live=false`; último deployment é `dpl_4TtJmVYfWbhf68fWXDLAkBfu4vM7` READY, `target=null`. Supabase DEV está `ACTIVE_HEALTHY`, tem 5 migrations e nenhuma tabela em `public`; o worktree contém 13 arquivos de migration local. Consultas somente leitura; sem push, alteração remota ou Production.



## Auditoria 1357 — E2E de navegador, CSP e refresh Auth (2026-12-13)

Playwright local comprovou login no navegador sob CSP, bloqueio de conexão externa, logout por Server Action e remoção dos cookies. No viewport móvel 390×844, controles do login permanecem visíveis sem overflow horizontal. E2E comprovou refresh Proxy→RSC e Route Handler com token/cookie renovados, `Expires: 0`, `Pragma: no-cache` e Cache-Control anti-cache; logout via Route Handler confirmou esses cabeçalhos. O Proxy deixa `/api/auth/*` sob controle dos Route Handlers; revisão das oito rotas não encontrou bypass. CI instala Chromium; YAML validado. `npm test` 422/422 + Node 1/1, lint 78 arquivos, build e typecheck PASS; E2E Auth/MFA/recovery limpou conta/Mailpit (200). TC472 segue TODO por falha de escrita em runtime e homologação Preview/Production e gates institucionais. Nenhuma escrita remota, Production ou credencial real usada.

## Auditoria 1358 — reconciliar status ativo da Etapa 00 (2026-12-13)

`ESCOPO_BASELINE.md` e `ETAPA_00.md` ainda afirmavam que login, MFA e recuperação não tinham teste E2E. Atualizei os resumos para distinguir: login/logout da conta candidata contra Supabase DEV; E2E completo de conta descartável somente na stack local; e homologação da conta institucional/Preview/Production ainda pendente. As datas do snapshot remoto (12/12) e os registros históricos permaneceram explícitos. Nenhuma regra de acesso foi relaxada nem serviço remoto alterado.

## Auditoria 1343 — conta indicada para primeiro SUPER_ADMIN (2026-12-12)

O solicitante indicou uma conta confirmada no Auth DEV como candidata ao primeiro `SUPER_ADMIN`; a consulta não encontrou claim `role` em `app_metadata` ou `user_metadata`. Uma senha temporária foi compartilhada para teste, mas não foi copiada para documentação, código, `.env.local`, Notion ou memória. Naquele momento não houve login nem atribuição de papel; o teste de login/logout posterior está registrado na Auditoria 1346. Os gates D00-14/15/16/24, identidade verificada, MFA e bootstrap auditável continuam pendentes; ferramenta/canal Auth Admin suportado não está disponível.



## Auditoria 1360 — corrigir lockfile e publicar Preview direta (2026-12-13)

A primeira implantação Preview falhou no `npm ci`: o lockfile não incluía duas dependências opcionais Linux requeridas pelo pacote Tailwind Oxide. Reproduzi com `npm ci --dry-run --ignore-scripts`, atualizei somente `package-lock.json` via `npm install --package-lock-only --ignore-scripts` e validei a instalação limpa em dry-run. O deployment `dpl_BQBQKhVGYTbT8p656SCeHExiTcT8` concluiu READY na Vercel `amigosolidariosofc`, sem target/alias confirmado. Smoke autenticado: página, assets e health 200; readiness 503 por cadastro público ainda habilitado no Supabase DEV. Projeto `live=false`; nenhuma promoção, alteração Supabase ou push GitHub. Login hospedado permanece sem teste. Próximos bloqueios: encerrar cadastro público após revisão institucional, homologar sessão/MFA, concluir gates D00 e planejar Production separada.


## Auditoria 1361 — reconciliar resumos de TC472 e Preview (2026-12-13)

Auditoria independente de readiness/Auth confirmou que o 503 permanece fail-closed até desativar cadastro público no Supabase DEV por canal administrativo; nenhuma correção local deve mascarar essa configuração. Corrigi os resumos ativos de `PLANO_DE_TESTES.md`, `PARTE_01_M01.md` e `AUDITORIA_DOCUMENTAL.md`: E2E Auth/MFA/recovery local e smoke da Preview direta foram distinguidos de homologação institucional/Production. Em `OPERACAO_AUTONOMA.md`, snapshots antigos e tentativas de deployment foram marcados como históricos. Sem mudanças de código, Supabase, GitHub ou Production. Próxima dependência externa: acesso administrativo para desativar signup no DEV e testar sessão hospedada; gates D00 continuam necessários para promoção de papel e acesso de negócio.


## Auditoria 1362 — validar cache PPR, nonces CSP e Supabase DEV (2026-12-13)

Leituras atuais confirmaram Supabase DEV `ACTIVE_HEALTHY`, cinco migrations e o advisory `auth_leaked_password_protection` (desativado). Vercel confirma `dpl_BQBQKhVGYTbT8p656SCeHExiTcT8` READY, `target=null`, `live=false`, SSO ativo. Smoke: raiz/health 200, readiness 503 por signup público. Duas consultas independentes de cada rota protegida sem sessão retornaram `private, no-store`, shell PPR com marcador de redirect e sem conteúdo de sessão; embora o shell apareça como `x-vercel-cache=HIT` com `Age`, o nonce CSP do header coincidiu com o HTML e mudou em cada resposta. A evidência é compatível com cache do shell e renderização dinâmica, mas não homologa sessão autenticada. Vercel documenta que PPR serve shell estático do cache e transmite partes dinâmicas por requisição ([guia Next.js na Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)). Nenhuma alteração remota ou de código.
## Auditoria 1363 — reforçar E2E de rotas privadas anônimas e proteger credencial (2026-12-13)

O solicitante forneceu uma senha temporária e reiterou a intenção de atribuir `SUPER_ADMIN`. A senha não foi usada nem copiada para documentação, código, Notion ou memória; credenciais não serão mantidas em documentação comum. A conta já havia sido autenticada no Supabase DEV em teste anterior, mas o workspace negou acesso institucional. Não foi concedido papel: D00-14/15/16/24, identidade, MFA e bootstrap auditável continuam pendentes; não há operação Auth Admin disponível pelo conector e nenhum serviço remoto foi alterado. No E2E local, acrescentei navegação anônima por `/workspace`, `/mfa` e `/update-password`: redirects 307 `no-store`, sem conteúdo autenticado, com nonce CSP por resposta; login/MFA/recuperação/logout completos passaram e conta sintética/Mailpit foram limpos (200). `npx biome check scripts/e2e/local-auth-mfa.mjs` passou após formatação. TC472 segue TODO enquanto faltam homologação hospedada/institucional e cenários restantes.

## Auditoria 1364 — fechar lacuna pgTAP no ciclo de vínculo 01B (2026-12-13)

Revisão independente encontrou cobertura faltante, sem defeito na migration: encerramento direto de vínculo sem ator e imutabilidade separada de `ended_at`/`ended_by`. Acrescentei quatro assertions no arquivo 01B para ator obrigatório (42501), preservação do estado após recusa e ambas as mutações proibidas (23514). Validação: arquivo 01B 76/76; suíte completa 148/148 em sete arquivos. CLI confirmou alvo local `127.0.0.1:26170`; todos os testes fazem rollback. Nenhuma migration, policy, grant, banco remoto ou Production foi alterado. Próximas dependências funcionais da 01B seguem gates D00/RBAC.

## Auditoria 1365 — revalidar deployment direto e domínio principal (2026-12-13)

Leitura da Vercel confirma `amigosolidariosofc` com deployment `dpl_BQBQKhVGYTbT8p656SCeHExiTcT8` READY, `target=null`, `live=false` e SSO habilitado. O conector Vercel consultou `/` 200 (shell estático em cache), `/api/health` 200 e `/api/ready` 503 com cadastro público habilitado, Auth/REST alcançáveis e allowlist sintética configurada. `/workspace`, `/mfa` e `/update-password` retornaram shell PPR anônimo, `private, no-store`, marcador de redirect e nenhum conteúdo autenticado; nonces CSP do header correspondem ao HTML. O domínio fornecido `amigosolidariosofc.vercel.app` retornou 404. Supabase DEV permanece `ACTIVE_HEALTHY`, cinco migrations e sem tabelas de negócio em `public`. Nenhuma alteração remota; Production não foi implantada nem promovida.

## Auditoria 1366 — endurecer runner E2E Auth local (2026-12-13)

Auditoria independente encontrou validação incompleta das URLs, risco de conta sintética órfã após resposta de criação inválida e chamadas sem timeout. Corrigi os três pontos: rejeição de userinfo/path/query/hash, timeouts por requisição e prazo global de cleanup, busca paginada pelo email UUID exato sem falso sucesso após os primeiros 10 mil usuários. Teste focal RED/GREEN 5/5, com usuário na página 11; E2E local completo PASS com cleanup 200/200, `npm test` 422/422 e Biome PASS. Nenhuma mudança ou requisição remota. Próxima prioridade: resolver gates institucionais e acesso de publicação; `SUPER_ADMIN` e acesso de negócio permanecem fechados.

## Auditoria 1367 — revisar paginação de cleanup E2E (2026-12-13)

Revisão independente detectou que o cleanup podia declarar sucesso sem encontrar a conta aleatória após 10 mil registros. Removi o teto silencioso de dez páginas; a busca agora percorre as páginas até encontrar o email exato, alcançar o fim real ou exceder o prazo, situação registrada como falha. O fake HTTP exercita usuário na página 11. Teste focal 5/5, E2E Auth local completo PASS (cleanup 200/200), suíte 422/422 e Biome PASS. Nenhuma alteração remota.
## Auditoria 1368 — vincular chaves do runner à stack Supabase local (2026-12-13)

Uma revisão independente encontrou risco residual: a URL Admin poderia apontar para outro serviço loopback se a validação dependesse apenas de host. O runner agora consulta `supabase status` em toda execução; confere protocolo, porta e origem de API/Mailpit, exige coincidência das chaves fornecidas e obtém a chave administrativa diretamente do status. Teste focal 9/9 (inclui parser/status, divergências, paginação após 10 mil contas e timeout); `npm test` 422/422, Biome PASS e E2E local completo PASS com cleanup 200/200. Nenhuma alteração remota. `SUPER_ADMIN` segue não concedido; gates institucionais continuam pendentes.

## Auditoria 1369 — reexecutar corrida de vínculo/inativação 01B (2026-12-13)

Reexecutei, após confirmar por `supabase status` que o banco ativo era o Supabase local em `127.0.0.1:26170`, `bash scripts/e2e/01b-assignment-inactivation-race.sh`. As duas ordens de lock passaram: inserção primeiro foi encerrada com autoria da inativação; inativação primeiro fez o INSERT aguardando ser rejeitado. Saída 0 confirmou cleanup das fixtures sintéticas sem resíduos. Duas revisões independentes não encontraram falhas no harness ou na migration. Nenhum banco hospedado foi acessado ou alterado; TC448 segue TODO até completar os demais cenários e a homologação.

## Auditoria 1370 — confirmar rollback da inativação rejeitada (2026-12-13)

O teste 01B confirmava que a unidade permanecia ativa quando a inativação sem ator falhava, mas não conferia o vínculo associado. Acrescentei uma assertion para exigir que o vínculo continue vigente (`ended_at IS NULL`) após o erro 42501. A primeira execução identificou apenas o plano pgTAP desatualizado (76 declarados, 77 observados); ajustei para `plan(77)` e repeti. O teste focal passou 77/77; `supabase test db` passou 149/149 em sete arquivos na stack local `127.0.0.1:26170`, com rollback. Revisão independente confirmou que a fixture prova a atomicidade; nenhuma migration, policy, grant ou ambiente hospedado foi alterado.

## Auditoria 1371 — explicitar alçada/auditoria de inativação sem vínculos (2026-12-13)

Revisões do trigger e da governança confirmaram que a aplicação permanece fechada por RLS/grants, portanto não há mutação de unidade disponível a usuários comuns. Porém, quando nenhum vínculo está ativo, o trigger atual não exige `auth.uid()`; D00-15 não declara se a mudança de estado ainda deve ter ator e evento de auditoria, enquanto 01F exige autoria para alterações de unidade. Registrei a decisão pendente em D00-15 e acrescentei cobertura condicional a TC448/TC058. Nenhuma migration foi alterada; definir comportamento e exceções técnicas cabe à homologação institucional.

## Auditoria 1372 — falha de persistência de cookie na rota de login (2026-12-13)

Adicionei regressão que faz a gravação do cookie de sessão falhar por nome de cookie inválido, exercitando o `catch` real do Route Handler sem hook de produção. A rota retorna 503 genérico, sem `Set-Cookie`, com `Cache-Control: private, no-store`. O teste focal passou 31/31; `npm test` passou Vitest 424/424 em 33 arquivos e runner Node 10/10; Biome no arquivo passou. O plano/checklist/operação foram atualizados. TC472 segue TODO para runtime e homologações/gates; nenhuma mudança remota.

## Auditoria 1373 — incluir helper de cleanup no lint do CI (2026-12-13)

A revisão paralela encontrou que o comando `npm run lint` omitia `scripts/e2e/local-auth-runner-support.mjs`, helper que valida endpoints e remove contas sintéticas. Incluí o arquivo no script do Biome; `npm run lint` passou em 79 arquivos, sem correções. Atualizei o checklist; nenhum workflow remoto, segredo, banco ou deployment foi alterado.
## Auditoria 1374 — alinhar smoke HTTP ao contrato público de Production (2026-12-13)

O smoke falhava porque exigia `checks` internos que a rota de readiness oculta em Production. Atualizei o script para validar HTTP 503, corpo público exato `{status: "not_ready", service: "sigs-web"}` e `Cache-Control: no-store`, mantendo as verificações de headers de segurança e CSP. `node scripts/ci/verify-csp-http.mjs` passou; `npm run lint` passou em 79 arquivos. Revisão independente confirmou que respostas abertas ou com campos extras continuam reprovadas. Typecheck, builds Preview/Production e `npm audit --audit-level=low` passaram; zero vulnerabilidades. Nenhum serviço remoto alterado.
## Auditoria 1375 — reconciliar evidências de release e estado Auth (2026-12-13)

A suíte executada nesta rodada passou 424/424 Vitest e 10/10 Node; smoke HTTP/CSP, lint (79 arquivos), typecheck, builds Preview/Production e `npm audit --audit-level=low` também passaram (zero vulnerabilidades). Revisões independentes de Auth e 01B não acharam defeito novo no código auditado, mas confirmaram gates abertos: Auth de Production não está habilitado, a Preview ainda não tem sessão SIGS homologada, bootstrap `SUPER_ADMIN` permanece fechado e D00-15 ainda precisa decidir autoria da inativação de unidade sem vínculos. Corrigi divergência de contagem no checklist, distingui fetch autorizado pela Vercel de autenticação SIGS e acrescentei estado atual no plano 01C/operação autônoma. Nenhum serviço remoto foi alterado; Production não foi promovida.
## Auditoria 1376 — confirmar restrição de plano para proteção de senha vazada (2026-12-13)

Consulta ao Supabase confirmou projeto DEV `ACTIVE_HEALTHY` e organização `amigosolidarios` em plano Free. Documentação oficial atual do Supabase informa que leaked-password protection via HaveIBeenPwned só está disponível no Pro ou superior e não está incluída no Free ([guia](https://supabase.com/docs/guides/auth/password-security), [preços](https://supabase.com/pricing)). O alerta do Advisor não é corrigível no plano atual; mudança exige aprovação de custo. Configuração local de comprimento/complexidade não altera DEV. Nenhum upgrade, cobrança ou configuração remota foi realizado. Production permanece separada.
## Auditoria 1377 — reconciliar resumos da Etapa 00 e Parte 01 (2026-12-13)

Auditoria independente encontrou rótulos que podiam sugerir autenticação SIGS na Preview, embora o fetch fosse apenas autorizado pela Vercel, e uma referência de Supabase DEV a 12/12 apesar da revalidação de 13/12. Corrigi os rótulos, atualizei o plano Free/proteção Pro+ e marquei dois estados de 09/12 como históricos supersedidos. A checagem de rastreabilidade confirmou os totais 739 (524 canônicos + 215 candidatos), 671 TODO e 68 PASS; requisitos seguem TODO/PASS sem alteração. Nenhum código, banco, deployment ou configuração remota mudou.
## Auditoria 1378 — corrigir snapshot Auth contraditório no checklist (2026-12-13)

A revisão encontrou um snapshot datado de 12/12 que ainda dizia que login/sessão reais não tinham validação, embora a própria evidência atual registre login e logout técnico da conta candidata contra DEV. Corrigi para manter separadas essas etapas: login/logout DEV passou; MFA/recuperação institucional e login na Preview continuam pendentes. Rotulei verificações locais de 12/12 como snapshots, sem apagar resultados históricos. Revisão de status não alterou requisitos, código ou serviços.
## Auditoria 1379 — revalidar GitHub e Vercel sem publicação (2026-12-13)

Consulta read-only confirma o repositório `dinheirodegraca013-spec/AMIGOSOLIDARIOS` continua `size=0`, branch padrão `main`. Vercel selecionada `amigosolidariosofc`: `live=false`, último deployment `dpl_BQBQKhVGYTbT8p656SCeHExiTcT8` READY, `target=null`, nenhum alias; SSO ativo. Projeto irmão `amigosolidarios`: `live=false`, sem deployment. O estado local contém alterações staged/unstaged/untracked; nenhum commit/push/deployment foi feito nesta etapa.
## Auditoria 1380 — restaurar alerta de Production Vercel (2026-12-13)

O monitor device-only documentado antes (ID `3195ead9-3aba-4b42-b184-287f0fa31f51`) não foi encontrado na lista atual de automações. Recriei, conforme o pedido anterior do usuário, a checagem horária para o projeto `amigosolidariosofc`: consulta `live` e alvo do deployment mais recente; avisa uma vez quando qualquer um indicar Production e encerra, sem criar/alterar deployments. `automation_update` retornou status `ACTIVE` e o cartão do ID `1be601be-66f3-46a7-b8c6-091b31431870` foi aberto para confirmação. Nenhuma configuração Vercel foi alterada.
## Auditoria 1381 — validar cabeçalhos de refresh TC472 em E2E (2026-12-13)

Reexecutei `npm run test:e2e:local-auth`: `status=PASS`, login/CSP, navegação anônima, Proxy→RSC, Route Handler, TOTP, recovery/Mailpit, troca de senha, rejeição da senha anterior e logout passaram. Nos dois refreshes reais o runner observou `Expires: 0`, `Pragma: no-cache`, cache restrito, `Set-Cookie`, token diferente e expiração renovada. Cleanup da conta e Mailpit retornou 200/200. O teste usou somente conta descartável e Supabase local. TC472 continua TODO para Preview/Production, gates e demais limites; nenhum serviço hospedado foi alterado.
## Auditoria 1382 — revalidar Auth DEV e frentes desbloqueadas (2026-12-13)

Consulta read-only no Auth DEV confirmou a conta indicada, email confirmado e `raw_app_meta_data.role=null`; não houve escrita nem uso da senha compartilhada. Estado externo revalidado: Supabase DEV `ACTIVE_HEALTHY`; GitHub `dinheirodegraca013-spec/AMIGOSOLIDARIOS` segue vazio (`size=0`, `main`); Vercel `amigosolidariosofc` segue `live=false`, último deployment READY com `target=null` e SSO ativo. Quatro agentes fizeram revisões somente leitura de Auth, E2E/CI, readiness/documentação e desenho do seam; não acharam falha reproduzível em Auth nem inconsistência entre readiness/CI/documentação. Foi confirmada uma lacuna de cobertura/testabilidade: os endpoints simulados cobrem helpers do cleanup, não o runner E2E completo. Sem falha funcional reproduzida, mantive as guardas existentes; a viabilidade de uma integração fake que atravesse essas guardas segue em análise. Nenhuma alteração de código ou serviço remoto. Próxima tarefa de produto depende dos gates D00-14/15/16/24; seguir apenas com melhoria local que tenha falha reproduzível e preserve RBAC fechado.
## Auditoria 1383 — datar resumos históricos do checklist/operação (2026-12-13)

Revisão independente encontrou no checklist um título que chamava resultados até 12/12 de “resumo atualizado”, embora o resumo atual com dados de 13/12 esteja no topo. A seção foi renomeada como histórico de resultados datados. Na operação autônoma, marquei a execução 422/9 como snapshot e deixei explícito que a conexão dos dois projetos Vercel ao mesmo repositório é a última observação registrada e precisa ser reconfirmada antes de push. Dois revisores independentes não encontraram contradições materiais adicionais; estado Auth/TC472/produção permanece coerente com a Auditoria 1382. `requirements.test` passou 49/49; `git diff --check` passou nos resumos alterados. Sem mudança de código ou serviço remoto.
## Auditoria 1384 — eliminar monitor Vercel duplicado e revalidar publicação (2026-12-13)

A leitura somente leitura revalidou Supabase DEV `ACTIVE_HEALTHY`, conta confirmada sem `raw_app_meta_data.role`, GitHub `AMIGOSOLIDARIOS` vazio (`size=0`) e dois projetos Vercel ligados ao mesmo repositório. O projeto selecionado segue `live=false`; deployment mais recente `READY`, `target=null`, SSO ativo; não há isolamento demonstrado para push e não houve publicação. Encontrei duas automações horárias para o mesmo aviso de Production: pausei a antiga pela ferramenta oficial e mantive ativa a mais nova, confirmando `PAUSED`/`ACTIVE` nos arquivos locais. Atualizei checklist/operação; validação documental `requirements.test` 49/49 e `git diff --check` passaram. Nenhum serviço remoto de aplicação foi alterado.

## Auditoria 1385 — vincular Auth E2E à stack local e rejeitar redirects (2026-12-13)

Ajustei o runner local para criar contas sintéticas por helper que exige URL de loopback e porta correspondentes ao status real da stack, além da service key exata desse status. A criação, a busca paginada e a exclusão recusam redirects; testes RED/GREEN confirmaram que o destino de uma resposta 307 não recebe requisição. `npm test` passou 424/424 Vitest e 15/15 Node, lint (79 arquivos) e typecheck passaram, E2E Auth local passou (login, CSP, refresh, TOTP, recovery, logout, cleanup conta/Mailpit 200/200); revisor independente sem achados. A cobertura nova testa o helper com status sintético, não o runner completo, e não remove sua leitura/validação da stack ativa. Reconsulta Vercel: projeto `amigosolidariosofc` `live=false`, deployment READY sem target, SSO ativo. Nenhum serviço hospedado, banco, deployment, GitHub ou credencial real foi alterado.

## Auditoria 1386 — publicar Preview direta e validar runtime (2026-12-13)

Como o repositório GitHub está vazio e conectado também ao projeto Vercel irmão, publiquei diretamente apenas no projeto autorizado `amigosolidariosofc`, sem push ou trigger cruzado. O pacote continha 42 arquivos de aplicação/configuração (290.531 bytes), sem `.env`, testes, documentos ou migrations. Deployment `dpl_BM1HaoFC7VzQvooWnXsFc8Fhs9Fc` ficou `READY`; URL isolada: `https://amigosolidariosofc-h9rsb5p2f-dinheirodegraca013-specs-projects.vercel.app`. Smoke sem sessão: `/` 200 com formulário e-mail/senha sem cadastro público, `/api/health` 200/no-store, `/api/ready` 503/no-store por `publicSignupPolicy=enabled`; `/workspace`, `/mfa` e `/update-password` retornaram 200 com `private, no-store` e CSP, sem conteúdo autenticado. Não submeti credenciais na Preview. Reconsulta: sem alias, `target=null`, SSO ativo, `live=false`; Production e projeto irmão sem alterações.

## Auditoria 1387 — revalidar barreira SSO e registrar estado seguro de superadmin (2026-12-13)

Auditoria independente somente leitura confirmou o deployment `dpl_BM1HaoFC7VzQvooWnXsFc8Fhs9Fc` READY, sem alias (`target=null`), projeto `live=false` e SSO ativo. HTTP público anônimo retorna 302 para SSO; via conector Vercel, `/` e `/api/health` responderam 200, `/api/ready` 503 por `publicSignupPolicy=enabled`, e rotas privadas sem sessão SIGS responderam `private, no-store`, CSP e redirect RSC 307 para `/`, sem conteúdo autenticado. Consulta Auth DEV confirmou email verificado e `raw_app_meta_data.role=null`. O usuário reiterou `guicabanas13@gmail.com` como conta pretendida para `SUPER_ADMIN` e autorizou usar a credencial enviada para teste; por segurança, a senha não foi gravada em arquivos/documentação nem usada. O papel permanece não atribuído: o Supabase DEV continua sem bootstrap/RBAC institucional e a conexão disponível não tem operação Auth Admin. Revisões independentes do CI/runner Auth, Auth/MFA/recovery e rastreabilidade não encontraram falha local concreta ainda aberta. Nenhum serviço remoto ou Production foi alterado.

## Auditoria 1388 — revalidar classificação do Preview (2026-12-13)

`vercel_open_deployments` confirma o deployment `dpl_BM1HaoFC7VzQvooWnXsFc8Fhs9Fc` como Preview/READY no projeto `amigosolidariosofc`. `vercel_get_deployment` retorna `target=null`, sem aliases; o projeto continua `live=false`. Isso distingue o ambiente Preview reconhecido pelo listador da ausência de alias/domínio de produção. Nenhuma configuração remota mudou.

## Auditoria 1389 — reconciliar contagens e rótulos ativos (2026-12-13)

`npm test -- --reporter=dot` passou com Vitest 424/424 e Node 15/15. Revisão independente confirmou que testes de API falsa usam servidor local e que o runner E2E real exige o status da stack Supabase ativa; nenhuma guarda foi relaxada. Corrigi o checklist para rotular `dpl_6grWju41Vpg1HKub6dQTgxziUii3` como snapshot de 12/12, alinhei os contadores Node ativos e atualizei o resumo Vercel. Sem alteração de código, credenciais ou serviços remotos.

## Auditoria 1390 — confirmar limite das migrations remotas (2026-12-13)

Consulta read-only listou cinco migrations no Supabase DEV; as três migrations de grants recovery já constam como aplicadas no plano 01C. O plano 01B determina que migrations de unidade e vínculo permaneçam apenas na stack local, sem autorização remota específica. Duas revisões independentes não identificaram migração pendente que possa ser aplicada agora sem mudar o escopo. Mantive PROD e DEV hospedado sem alteração; depende de decisão institucional D00-15 e autorização específica para eventual schema remoto.

## Auditoria 1391 — confirmar cobertura do corpo bruto de redirects anônimos (2026-12-13)

Inspeção atual confirmou que o E2E local usa `fetch` com `redirect: manual` para `/workspace`, `/mfa` e `/update-password`, validando 307, `no-store`, `Location` same-origin, nonce CSP novo e ausência do texto privado conhecido no corpo bruto. As três páginas redirecionam antes de renderizar seus formulários. Duas revisões independentes confirmaram que a cobertura já existe. Nenhum código ou serviço foi alterado; não repeti o E2E sem mudança.

## Continuidade das auditorias 1392–1397 (2026-12-13)

As evidências detalhadas de 1392–1396 e 1397 constam no registro vivo `OPERACAO_AUTONOMA.md`. Neste ciclo, confirmei integridade/concorrência local de 01B, corrigi a recuperação para exigir o e-mail da conta sintética allowlisted, validei o fix em revisão independente e atualizei somente Preview com a versão corrigida. O build ficou READY; `/` e `/api/health` deram 200 e `/api/ready` segue 503 por cadastro público habilitado. Supabase DEV segue saudável sem tabela pública; 01B permanece local. Nenhuma sessão SIGS foi autenticada, nem migrations hospedadas, Production ou GitHub foram alterados. O deployment de Production anterior está cancelado e não tem alias ativo; bootstrap/RBAC ainda depende de D00-14/15/16/24.

## Continuidade da Auditoria 1398 (2026-12-13)

E2E Auth local passou após substituir uma espera `networkidle` que expirava no Next dev por `domcontentloaded` e uma espera explícita pelo título do login. Suíte atual registrada: Vitest 426/426, Node 15/15; lint 79 arquivos; limpeza de conta/Mailpit 200/200. Sem mudança hospedada. O item seguinte segue sendo fechar D00-14/15/16/24 para liberar a homologação institucional e o bootstrap.

## Auditoria 1399 — alias Vercel de staging (2026-12-13)

O projeto tem um alias ativo para `dpl_EK67aAyniFY5qG2fMubD2xhHZchr` (`target=staging`). O Preview mais recente `dpl_HpTkCtwSGWUmXSsfDPW9zxAkoEu8` está READY sem alias próprio; `live=false` e o único deployment com `target=production` está CANCELED. Atualizei checklist e histórico para distinguir alias de staging do Preview e de Production. Nenhuma configuração ou deployment foi alterado.

## Auditoria 1400 — acesso ao Dashboard Auth (2026-12-13)

O painel Supabase DEV exigiu sign-in e não havia sessão aberta. A conexão disponível permite SQL/migrations, mas não editar Auth settings; não inseri credenciais nem alterei signup. Revisão do setting exige acesso administrativo ao Dashboard do projeto DEV.

## Auditoria 1401 — configuração Auth pela CLI (2026-12-13)

A documentação oficial confirma `supabase config diff/pull/push`. A consulta remota somente leitura falhou porque não existe `SUPABASE_ACCESS_TOKEN` no ambiente da CLI. A configuração local usa URL localhost; enviá-la inteira ao DEV substituiria opções hospedadas. Próxima ação segura exige token administrativo ou sessão do Dashboard, seguida de diff/pull e revisão de mudanças antes de qualquer push.

## Auditoria 1402 — draft privado da trilha 01F (2026-12-13)

Adicionada migration local `20261213080000_sigs_security_audit_draft.sql`, com tabela privada mínima e append-only, sem payload, texto livre, IP, user-agent ou conteúdo de negócio. Revisão independente encontrou risco de ator forjado quando `auth.uid()` era NULL; corrigido para sempre derivar `actor_id`, e foram acrescentados testes de tentativa de forjar ator/ID/horário. `supabase migration up` aplicou somente à stack local e `supabase test db` passou 268/268 em 13 arquivos. A tabela não tem rota, policies ou grants; não constitui auditoria operacional. Taxonomia, finalidade, retenção e homologação permanecem pendentes em D00-03/14/15/16/18. Sem reset, Supabase hospedado, Vercel, GitHub ou Production.

## Auditoria 1403 — edição mínima de identidade M03 (2026-12-13)

Implementado PATCH local para nome completo/nome social, com same-origin, AAL2, permissão candidata por unidade, filtro simultâneo de beneficiário e unidade e resposta genérica. A UI só apresenta edição quando `canUpdate` é verdadeiro e permite remover nome social enviando `null`; o caso foi reproduzido antes da correção. Revisão independente sem bypass. Validação integrada: Vitest 631/631, Node 15/15, Biome em 108 arquivos, typecheck e build aprovados. Nenhum papel, grant ou policy foi criado; Supabase DEV hospedado, Production, GitHub e Vercel não foram alterados. D00-03/14/15/16 e homologação seguem bloqueando o uso institucional.
## Implementação candidata M01 — criação de unidade e evento de auditoria (13/12)

Implementada em candidato local a criação de unidade: GET resolve `canCreate` fail-closed; POST valida same-origin/transporte, JSON estrito, AAL2 e autorização explícita `institution.units.metadata.create` antes de consultar ou gravar dados; a organização singleton é derivada no servidor. UI só exibe o formulário quando o servidor retorna a capacidade explícita. A migration `20261213090000_sigs_unit_creation_audit_draft.sql` grava evento fixo `institution.unit.created` por trigger privado, sem payload. A revisão independente encontrou que a trigger podia registrar ator nulo; a regressão RED reproduziu e a migration `20261213100000_require_actor_for_unit_creation_audit.sql` agora rejeita criação sem Auth ator, na mesma transação. O contrato de estado da unidade também passou a aceitar somente `active|inactive` no API/UI. As fixtures pgTAP configuram ator sintético. Migrations aplicadas somente na stack Supabase local. Nenhuma role/usuário recebeu permissão; RLS, policies e grants da API continuam fechados, portanto a operação institucional permanece bloqueada.

Validação integrada: API/UI 41/41; `npm test` 661 Vitest + 15 Node; lint (108 arquivos), typecheck e build passaram. Supabase local `supabase test db`: 278/278 em 14 arquivos. Revisão independente não encontrou bypass; a recomendação de exigir ator foi aplicada e o pgTAP confirma rollback da unidade e ausência de evento adicional. Nenhum serviço hospedado, Production, Vercel ou GitHub foi alterado. A verificação global `git diff --check` ainda aponta trailing whitespace histórico em alterações documentais preexistentes; não foi introduzido pelo pacote de código.

## Checkpoint frontend SIGS — 2026-12-21

M01–M37 passaram no smoke E2E com Turbopack/CSS real em 375 px: rota, H1, aviso demonstrativo, controles nomeados, ausência de overflow e ausência de chamadas de API; M24 teclado passou. Corrigidos cabeçalhos acessíveis em tabelas M01/M19/M21 e hierarquia H1 em 13 módulos. Build, lint, typecheck e testes completos passaram. A maturidade geral segue 35%: o checkpoint não prova aceites completos, persistência ou integração de negócio.
