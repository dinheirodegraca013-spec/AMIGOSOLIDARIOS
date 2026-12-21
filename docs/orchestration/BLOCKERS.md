## Checkpoint — 2026-12-15 05:33 UTC

- PR #4 continua Draft, head 90dfe5994a1e547a6672e9cec6051693f20f4f96, 56 arquivos alterados; main permanece em 9c9dbf9.
- Smoke HTTP do Preview: 37/37 rotas M01–M37 responderam 200 e mostraram aviso de dados fictícios. Isso valida resposta das páginas, não todas as interações.
- Corrigido título/descrição por módulo. Build local gerou metadata correta em 37/37; Preview READY do commit 7297cdb confirmou M01 e M05 com títulos próprios.
- CI #137: aplicação e Gitleaks PASS; banco falhou ao iniciar Supabase local. Docker disponível, saída sanitizada unclassified, sem serviços Supabase reconhecidos; migrations, pgTAP, Auth/MFA e corridas não executaram.
- Workflow limita push a main e mantém validação de PR; uma única execução (#137) foi observada para o commit.
- Deployment do head 90dfe599 foi bloqueado pelo limite diário da Vercel (>100 deployments/dia). Preview pronto anterior permanece em 7297cdb; Production, Supabase hospedado e main não foram alterados.
- Agentes: 0 subagentes ativos neste turno. A onda anterior revisou M01–M37 (37/37 concluídos).

## CI #119 — Supabase local ainda bloqueado

- Run [49448856756](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49448856756) falhou em Start isolated local Supabase stack; Docker disponível, exit code 1, categoria unclassified.
- Snapshot sanitizado foi capturado com zero containers Supabase reconhecidos. Isso delimita a falha antes de containers reconhecíveis, mas não determina a causa.
- Migrações, pgTAP, Auth/MFA e testes de concorrência foram pulados. Não contabilizar como validados.
- A Preview do projeto escolhido amigosolidariosofc está READY; o projeto secundário teve erro em Preview. Production intacta.

## Atualização — matriz oficial F01–F08 refinada (2026-12-15T00:34:20Z)

- A prévia M05 agora lista os campos de cada formulário conforme a matriz recebida: F02 inclui RG/CPF/Cartão SUS/CEP; F04–F07 incluem os mesmos campos e profissional designado. Todos aparecem explicitamente como bloqueados e sem coleta. F08 exige a seleção de uma categoria fictícia de equipamento.
- Indicação usa categorias demonstrativas predefinidas, sem campo livre para nomes reais. Solicitações de demonstração registram essa categoria e continuam temporárias.
- Validação local desta revisão: 45 testes focados, 1.156 testes Vitest/94 arquivos + 33 Node, typecheck, lint 256 arquivos, diff-check e build Webpack passaram.
- CI #104 do checkpoint anterior: aplicação SUCCESS e Gitleaks SUCCESS; startup Supabase FAILURE com exit code 1, Docker disponível e `unclassified`. Migrations, pgTAP, Auth/MFA e corridas não executaram. [CI #104](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49394339930).
- CI deste checkpoint ainda aguardando o push. Protótipo sem API/persistência; M01–M37 ainda não são módulos integrados ou homologados.

## Atualização — fluxo dedicado de recepção M05 (2026-12-14T21:13:47Z)

- M05 agora tem interface própria de demonstração: busca apenas exemplos fictícios, seleção obrigatória do cadastro antes do formulário, seleção entre F01–F08, campos cadastrais reaproveitados sem exibição/cópia, restrições clínicas sinalizadas e categoria do equipamento em F08.
- A sessão permite gerar protocolos fictícios e múltiplas solicitações para o mesmo exemplo; os dados existem somente em memória e nenhum botão envia ao servidor.
- Testes locais após a alteração: 45 testes focalizados; suíte completa 1.156 Vitest/94 arquivos + 33 testes Node; typecheck, lint (256 arquivos), diff-check e build Webpack passaram. O CI do checkpoint novo aguarda a atualização do branch.
- Restante do front-end: outros módulos ainda compartilham o componente genérico; isto não representa conclusão visual/funcional dos 37 módulos. Nenhuma integração ou acesso institucional foi habilitado.

## Atualização — CI #99 concluído, causa Supabase ainda não classificada (2026-12-14T20:59:00Z)

- Checkpoint de código: `d69c327e4c639835a1b804f52df211509519399d` no Draft PR #2. O script Gitleaks foi conferido por SHA local/remoto; LF, sanitização de diagnóstico presente.
- CI #99: aplicação SUCCESS; Gitleaks SUCCESS; banco FAILURE ao iniciar Supabase local. Resumo sanitizado: exit code 1, Docker disponível, 4.271 bytes, categoria `unclassified`; migrations/pgTAP/Auth/MFA/corridas não executaram. [CI #99](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49390837115).
- Protótipo frontend: 37 rotas demonstrativas já existem; este checkpoint não acrescentou telas. A integração real/persistência e homologação permanecem pendentes.
- Sem agentes ativos observados nesta atualização; pico histórico da onda de 37 continua desconhecido. Nenhum acesso, Production, migration hospedada ou main foi alterado.

# Bloqueios atuais — 2026-12-15T01:10:00Z

- **CI/Preview do front-end:** código publicado no Draft PR #2, commit `10640451f70670c6f7b0497dfc833165a07dbe30`. CI #109 concluiu: app/Gitleaks SUCCESS; falha ao iniciar Supabase local (unclassified). Preview Vercel READY, protegido.
- **CI de banco:** run #106 falhou em `Start isolated local Supabase stack`; aplicação e Gitleaks passaram. Migrations, pgTAP, Auth/MFA e testes de corrida foram ignorados. O resumo sanitizado não identifica a causa.
- **Readiness DEV:** último valor registrado é HTTP 503 por `publicSignupPolicy=enabled`; não revalidado nesta rodada.
- **Protótipo vs operação:** telas usam dados sintéticos e estado local; persistência, APIs e fluxos reais permanecem pendentes por módulo.
- **Homologação institucional:** acessos, papéis, permissões clínicas e Production permanecem bloqueados até aprovação humana.

# Bloqueios atualizados — Aceleração 09, CI #79 — 2026-12-14T19:03:15Z

- **Startup Supabase:** CI #79 falhou de novo com categoria `unclassified`; logs brutos não estão disponíveis e não podemos deduzir a causa. O app e o Gitleaks passaram. A próxima execução terá `--debug` capturado e sanitizado; migrations/pgTAP/Auth/MFA/races continuam sem resultado neste checkpoint.

- **CI do banco:** o run 49347560223 falhou ao iniciar a stack Supabase; diagnóstico sanitizado marcou `unclassified`. Migrations, pgTAP, Auth/MFA e corridas não rodaram. O log bruto foi descartado, então não há causa recuperável. Novo run precisa trazer diagnóstico de ambiente sem log cru.
- **Gitleaks:** três detecções `generic-api-key` são UUIDs sintéticos da fixture `01b_organization_units.test.sql`; não há evidência de credenciais operacionais. A correção local registra fingerprints exatos das ocorrências históricas e anota as fixtures atuais. O CI novo ainda precisa comprovar a supressão.
- **M03:** a corrida SQL de duas sessões ainda não foi executada. A etapa CI foi atualizada para buscar a senha apenas do `DB_URL` do Supabase local, depois de validar loopback/porta e aplicar mascaramento; nenhum valor está codificado no script.
- **Build local:** Turbopack não resolve a dependência Next.js através do junction `node_modules` deste worktree; `next build --webpack` passou. O CI anterior compilou Preview/Production no runner Linux.
- **Institucional/produção:** F01–F08 não persistem dados operacionais; RBAC/RLS/grants, migrations hospedadas, acessos institucionais e Production seguem fechados. Readiness DEV continua sem revalidação; última resposta registrada HTTP 503 por cadastro público habilitado.
- **Módulos:** 37 responsáveis concluíram relatórios; 17 entregaram teste/contrato candidato, 20 permaneceram sem alteração segura por gates/falta de superfície. Nenhum desses relatórios equivale a módulo homologado.

## Atualização — 2026-12-14T15:15:58Z

- Draft PR #1, código 19866368f22d86760218f6a19daa8ab3b04a9f5a; CI #69 SUCCESS (run 49318657126). CI #67 também SUCCESS. Execução completa no [CI #69](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49318657126).
- 01j passou: 22 assertions e controles de auditoria preservados. F01–F08 têm teste de submissão bloqueada em todos os oito formulários (20/20 local e CI #69).
- Escrita dos campos F01–F08 permanece bloqueada até aprovação de finalidade, auditoria/histórico, retenção e permissões. O status do formulário não equivale a um bloqueio global de busca/check-in/check-out, que possuem rotas e gates separados.
- CPF/telefone seguem normalizados como candidatos; protocolo legível segue sem homologação; M08 continua fail-closed; M09–M11 seguem em preparação.
- Readiness DEV: última medição registrada 503 por cadastro público habilitado; não revalidada. Nenhuma migration hospedada, mudança de grants/RLS, acesso institucional, main ou Production.
- Os workflows #63 e #65 foram cancelados após falha de lint de fim de arquivo; a correção por bytes exatos foi confirmada em #67/#69. Não misturar essas tentativas ao resultado verde atual.

## Estado do CI — 2026-12-14T14:44:13Z

- Falhas dos runs #57 e #59 corrigidas. CI #61 e #60 passaram integralmente; pgTAP 691 assertions em 32 arquivos. Evidências: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49311826378 e https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49311809165.
- 01j mantém 22 assertions; 01r tem 32; 01x tem 21. Auditoria, grants e RLS permanecem inalterados.
- Bloqueios funcionais/institucionais: persistência integral dos campos F01–F08, matriz RBAC, M08, TC073–TC084 e readiness DEV.
- Nenhuma migration hospedada ou Production alterada.

## Atualização — 2026-12-14T14:29:31Z

- CI run ID 49307635485 (#57) falhou às 14:21:38Z apenas no job DB/pgTAP. App e Gitleaks passaram.
- Causas: expectativas obsoletas em 01h/01i (9 vs 11 colunas), fixture CEP não canônica em 01r e claim do ator ausente em 01x.
- Correções locais concluídas nos quatro testes, sem alterar migration/grants/RLS e sem reduzir assertions. git diff --check PASS; novo CI depende de checkpoint.
- CI #55 SUCCESS em 232be5c segue histórico e inclui 01j 22/22; não é o CI corrente.
- Escrita de PII, RBAC/RLS, M08, readiness DEV e Production permanecem bloqueados/pendentes.

# Atualização de bloqueios — Aceleração 09 continuação — 2026-12-14T17:14:31Z

- **CI banco:** run #75 continua falho na inicialização Supabase. O log original foi descartado pelo workflow, então sua causa exata não pode ser recuperada. Um resumo sanitizado por categorias está integrado localmente; a próxima execução deve revelar a classe sem expor segredos. Banco/pgTAP, Auth/MFA e corrida 01B ainda não foram validados no código candidato mais novo.
- **M03 simultaneidade:** harness de duas sessões foi criado e ligado ao workflow; apenas `bash -n` foi executado localmente. A corrida SQL aguarda stack local/CI.
- **Readiness DEV:** consulta pública recente confirmou HTTP 503, `publicSignupPolicy=enabled`. Não foi alterada a configuração hospedada. Requer ação administrativa aprovada e revalidação depois.
- **Homologação e acesso:** F01–F08 continuam prévia sem persistência; grants/RLS, acessos institucionais, migrations hospedadas, main e Production permanecem fechados.
- **Próxima ação técnica:** publicar checkpoint íntegro sem force push e observar o novo CI. Se a inicialização voltar a falhar, usar somente a categoria sanitizada para escolher a correção; não imprimir log bruto.

# Bloqueios e pendências atuais

Atualizado: 2026-12-14T13:46:14Z.

- CI #55 SUCCESS em 232be5c; app, migrations/pgTAP, Auth/MFA/01B e Gitleaks passaram.
- 01j aprovado: 22 assertions, snapshots allowlist e rollback; 01r CPF: 32 assertions e checksum; CI #55.
- M03 candidata tecnicamente validada; nenhum grant nem escrita operacional liberados.
- Persistência operacional F01–F08 bloqueada até homologação institucional de finalidade, trilha before/after, retenção e permissões.
- Protocolo legível não aprovado; M08 API 403; TC073–TC084 e decisões institucionais pendentes.
- Readiness DEV último HTTP 503 por cadastro público habilitado, não revalidado.
- Sem migration hospedada, grants/RLS abertos, acesso institucional, main ou Production.

## Atualização — 2026-12-15T02:02:00Z

- CI #115: app e Gitleaks passaram; Supabase local falhou no startup. O log bruto não está disponível e o resumo foi `unclassified`, então causa específica não comprovada.
- Commit `711e6c62b1afd77eb8c8a439f0ce39c7bd70ed07` amplia o classificador com categorias sanitizadas; testes focais 8/8 e Biome passaram. CI #116 concluiu com a mesma falha: app/Gitleaks SUCCESS, Supabase startup FAILURE unclassified; a causa não foi recuperada.
- As 37 telas demonstrativas já estão publicadas; build local atual gerou 69 páginas. Não têm backend/persistência.

## Atualização — 2026-12-15T02:02:00Z

- CI #115: app e Gitleaks passaram; Supabase local falhou no startup. O log bruto não está disponível e o resumo foi unclassified, então causa específica não comprovada.
- Commit 711e6c62b1afd77eb8c8a439f0ce39c7bd70ed07 amplia o classificador com categorias sanitizadas; testes focais 8/8 e Biome passaram. CI #116 está em andamento.
- As 37 telas demonstrativas já estão publicadas; build local atual gerou 69 páginas. Não têm backend/persistência.

## Resultado CI #116 — 2026-12-15T02:09:00Z

- Aplicação e Gitleaks SUCCESS; `Start isolated local Supabase stack` FAILURE; migrations, pgTAP, Auth/MFA e corridas foram ignorados.
- Diagnóstico sanitizado: Docker disponível, log 4.271 bytes, categoria `unclassified`; o texto original foi removido pelo workflow. A mudança 711e6c6 não identificou a assinatura específica.
- A Preview selecionada `amigosolidariosofc` está READY; `/prototype` e `/prototype/m05` responderam HTTP 200. O deployment secundário `amigosolidarios` terminou ERROR por diretório `public` ausente; nenhum target Production foi alterado.

## Atualização operacional — 2026-12-15

- CI Supabase: sem causa reproduzida. A combinação CLI/config foi comparada com o último CI verde; a hipótese de regressão está em validação, sem logs brutos publicados.
- DEV: última leitura conhecida mostrou cinco migrações e nenhuma tabela operacional pública verificada. Nenhuma alteração hospedada nesta onda.
- Vercel: sem deployment manual; cota diária anteriormente atingida.

## Hipótese de recuperação do CI — 2026-12-15

- O último CI de banco verde observado (commit 070f307, run #73) usava Supabase CLI 3.5.0 e experimental.stack=true. O commit 5e5e2f7 mudou para CLI 3.6.0 e a forma de configuração experimental; falhas de startup vieram depois.
- Restaurado localmente o par conhecido como funcional. O restante do diagnóstico sanitizado permanece. A hipótese só será confirmada se o próximo job iniciar o Supabase; migrations/pgTAP seguem sem resultado.

## Checkpoint de integridade e CI — 2026-12-15 08:32Z

- A publicação inicial 6be1c35 truncou dois JSON; o fast-forward 411adbd os restaurou. A árvore local e remota foi verificada idêntica: 433c1186568455a3e3a99964a5b80c63e3f0e3d8.
- CI #141: aplicação e Gitleaks SUCCESS; Supabase local FAILURE antes de migrations. CLI 3.5.0 e Docker disponível; resumo sanitized: 4.271 bytes, UTF-8 válido, categoria unclassified, zero containers. Retorno à combinação CLI/config do último CI verde não resolveu; causa segue desconhecida. Sem pgTAP, Auth/MFA ou teste de corrida.
- Recurso de diagnóstico seguro: expandir taxonomia a partir de assinatura concreta, sem imprimir linhas brutas. Evitar nova repetição de CLI/config sem hipótese nova.
## Verificação DEV — 2026-12-15 08:34Z

- Consulta somente leitura ao Supabase `ephujmowttoqckmlizpm`: cinco migrations hospedadas e zero tabelas no schema público. Nenhuma migração, dado, grant ou policy foi alterado.
- Consequência: APIs M01–M07 existentes ainda não podem demonstrar persistência real neste DEV; o CI local Supabase também não iniciou. Manter a jornada E2E bloqueada até recuperar o CI/schema autorizado, sem inventar grants nem regras institucionais.

## Checkpoint funcional — 2026-12-15 08:55Z

- M07 recebeu prévia interativa de campos F01–F08 na área interna; campos restritos/sem autorização não aparecem. A tela não coleta valores, não envia POST e não grava dados; envio segue explicitamente bloqueado por decisões institucionais pendentes.
- Validação local: 4/4 testes focais; suíte 1274/1274 em 132 arquivos, Node 39/39, Biome 334 arquivos, TypeScript e build Webpack/69 rotas aprovados. CI #141 e DEV seguem bloqueados conforme evidências anteriores.
- Signup público continua habilitado no DEV; a conexão Supabase não oferece operação para alterar Auth, e a skill computer-use proíbe mudanças de configuração de segurança via UI sem confirmação no momento da ação.
## Checkpoint M02 UI auth denial — 2026-12-15 09:30Z

- Local candidate clears stale association data/actions after POST/PATCH 401/403. Focused tests 14/14 and lint/diff checks pass.
- No permissions or persistence were opened. CI #145 application/security PASS; Supabase startup failed before migrations/pgTAP.
## M03 cleanup e auditoria append-only — 2026-12-15 09:38Z

- A revisão encontrou que o script apagava evento imutável e falhava no cleanup. Alterado localmente para preservar auditorias e remover só fixtures de negócio; runtime PostgreSQL segue pendente.
- CI #146 falhou no startup Supabase antes de migrations/pgTAP. Sem mudança em grants, policies ou ambientes hosted.

## CI #151 — validação integrada local — 2026-12-15 10:22Z

- Aplicação, Gitleaks, Supabase isolado, verificação REST, migrations/seed, pgTAP, Auth/MFA/recovery E2E e corridas M01/M03: SUCCESS em [CI #151](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49516132244).
- A jornada candidata M03–M07 e concorrência M03 estão tecnicamente verificadas no CI local. Isso não demonstra persistência hosted: inventário DEV read-only segue com 5 migrations e 0 tabelas operacionais públicas; Production inalterada.
- Causa da falha de startup anterior segue desconhecida, embora #148–#151 tenham iniciado o stack; só reabrir diagnóstico se houver nova falha. Configuração de proteção de senha vazada permanece pendente; nenhum ajuste hosted foi feito.

## Estado verificado — checkpoint M01/M11 — 2026-12-17 05:42Z

- CI #201 passou aplicação, Supabase isolado (migrations/seed, pgTAP, Auth/MFA/recovery e corridas) e Gitleaks; CI #202 passou o checkpoint documental.
- M01 permanece candidato: o resolver da rota depende de leitura RBAC que segue sem grants/policies, e a RPC mantém EXECUTE revogado. Ativação também depende de decisão institucional sobre autoridade e allowlist de campos. Nenhum acesso hosted foi aberto.
- Última consulta read-only ao DEV registrada em 15/12: cinco migrations e zero tabelas públicas; não revalidada nesta rodada. Nenhuma escrita hosted/Production nesta rodada.
- A fila tem 65 tarefas, zero READY e dez BLOCKED por gates/dependências registrados. Não inventar permissões nem tratar CI local como persistência hosted.

## Checkpoint 2026-12-17 06:20Z

- PR #4 está aberto em Draft no head `e838cde`; o candidato de M08/M17 foi isolado em worktree baseada nesse head. CI do candidato ainda pendente.
- DEV hospedado responde `ACTIVE_HEALTHY`, mas não há tabelas públicas; não existe persistência operacional comprovada. A autorização DEV não define lote/versionamento de migrations nem abre RBAC/grants; não aplicar lote cego.
- Gates institucionais permanecem: caminho RBAC aprovado, autoridade/allowlist de campos e aprovação específica de migrations hospedadas. Production continua sem alteração.

## Revalidação de bloqueios e worktrees — 2026-12-17T07:06:00Z

- CI #205/#206/#207 SUCCESS; Supabase local inicializa, aplica migrations e passa pgTAP/Auth/MFA/corridas. A causa exata das falhas antigas de startup continua desconhecida e sem reprodução; tarefa movida para BLOCKED até nova falha, sem diagnóstico especulativo.
- DEV hospedado consultado somente leitura: `ACTIVE_HEALTHY`; 5 migrations até `20261211211621`; 0 tabelas em `public`, 1 em `private`. Advisory crítico: nenhum; aviso `auth_leaked_password_protection` permanece. Nenhuma alteração de configuração Auth.
- Aprovação para migrations hospedadas segue exigida por `DECISIONS.md`; o objetivo de persistência DEV não especifica lote/versionamento e não abre RBAC, grants ou RLS. SIGS-CORE-DEV-E2E segue bloqueado; Production inalterada.
- Recuperação das worktrees: M01 route/test e M08/M11/M17/unit-list examinados possuem blobs já iguais aos do PR. A variante M07 de `op-sigs-integration` diverge e é menos completa; nenhuma foi portada. Todas as worktrees antigas, inclusive sujas, foram preservadas.
- Agentes nesta onda: 3 tarefas de subagentes concluídas; pico observado 2 simultâneos (3 contando o orquestrador); ativos 0. Uso de 5h/semanal indisponível.

## Revalidação — 2026-12-18T08:38Z

- Supabase connector, somente leitura: DEV `ephujmowttoqckmlizpm`, 5 migrations até `20261211211621`, 0 tabelas públicas, 1 tabela privada (`sigs_auth_recovery_grants`, 0 linhas). Nenhuma escrita foi feita.
- CI #245 / run `50254759805` no commit `95039f798e105eedafa4d234638ded6f4090b675`: sucesso nos quatro jobs (aplicação, migrations/pgTAP, preflight de histórico DEV local e Gitleaks).
- Stack Supabase temporário via WSL, com identificador próprio e banco vazio sintético: 38 arquivos pgTAP / 798 testes passaram; o stack foi parado após a validação. O ponteiro `.git` Windows do worktree não é resolvido pelo CLI em WSL; a cópia temporária isolada evitou modificar o worktree.
- Worktrees candidatas M01/M02/M03 foram comparadas ao checkout ativo; as APIs, testes e fluxo de cadastro já estavam presentes. Outras diferenças revisadas eram demonstrativas ou divergentes; nenhum arquivo de código foi transplantado.
- **Bloqueio mantido:** migration operacional hospedada e grants/RBAC/EXECUTE dependem de autorização institucional específica. O task `SIGS-CORE-DEV-E2E-001` segue BLOCKED; Production e permissões permanecem inalteradas.

## Auditoria individual da fila BLOCKED — 2026-12-19 18:45 UTC

Escopo: 11 itens que estavam marcados `BLOCKED` no snapshot auditado. Estados abaixo refletem a triagem atual; nenhuma decisão institucional foi presumida. Reclassificações são administrativas e não abrem permissões.

| ID                                   | Estado após triagem   | Causa / dependências                                                                                                                                                                           | Responsável                                                                                       | Solução executável / gate                                                                                                                                                               | Impacto no caminho crítico                                                                         |
| ------------------------------------ | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `M08-001`                            | BLOCKED               | Encaminhamento segue fail-closed; depende de contrato M08, M07, M01/M02 e D00-02/03/16.                                                                                                        | Gate: governança institucional sem nome designado; após liberação: `m08_referrals_endpoint`.      | Aprovar evento/finalidade/campos/roles/escopo; então implementar e testar endpoint escopado sem habilitar grants antes do aceite.                                                       | Bloqueia M08/Parte 05 e encaminhamento para M09; não bloqueia M03–M07 local.                       |
| `GATES-001`                          | BLOCKED               | Faltam homologador (D00-14), papéis/autoridades/bootstrap (D00-15), matriz RBAC (D00-16) e evidências/regras de checkpoint (D00-18).                                                           | Patrocinador/homologador institucional não designado; RH/gestão, segurança e QA conforme decisão. | Designar aprovador e ratificar autoridade, matriz e critérios; até lá manter testes sintéticos isolados como técnicos, sem signoff.                                                     | Bloqueia homologação e acesso M01/M02; não impede trabalho local sem privilégios.                  |
| `M04-INDICATION`                     | BLOCKED               | Sem evento canônico de origem recebida; D00-02/03/16 e TC096 pendentes.                                                                                                                        | Dono institucional do processo M04 não identificado; privacidade/segurança e QA apoiam.           | Definir evento/categorias/campos mínimos/finalidade/retention e leitura por unidade; atualizar DER/RLS e executar TC096 após aceite.                                                    | Bloqueia M04 e parte dos critérios de M09; não bloqueia módulos independentes.                     |
| `M08-ENDPOINT`                       | BLOCKED               | Contrato de criação/leitura, estado, autorização, trilha e persistência não homologado; depende de M07/M01/M02 e D00-02/03/16.                                                                 | Gate institucional sem responsável nomeado; implementação posterior `m08_referrals_endpoint`.     | Após aprovação, entregar API autenticada e escopada, auditoria e testes negativos/positivos; manter endpoint fail-closed até então.                                                     | Bloqueia aceite de M08 e os passos seguintes que usam encaminhamento.                              |
| `READINESS-DEV`                      | BLOCKED               | Evidência histórica registra signup público habilitado e proteção contra senha vazada indisponível/desabilitada; preview atual protegido impediu revalidação e conector não expõe update Auth. | Administrador Supabase DEV; verificação posterior pelo responsável de release.                    | Administrador decide/configura signup fechado e confirma controle de senha suportado; só então revalidar `/api/ready`. Não mudar Auth pela UI/conector sem ferramenta/autoridade.       | Bloqueia prontidão DEV e caminho E2E hospedado; não bloqueia stack local.                          |
| `F01-F08-COLLECTION`                 | BLOCKED               | Formulários da equipe não aprovam coleta por si; faltam finalidade/base legal, necessidade por campo, papéis, acesso, retenção e trilha.                                                       | Governança/dono institucional de dados não designado.                                             | Opções: (1) aprovar formalmente campo a campo; (2) restringir ao conjunto já aprovado; (3) manter bloqueado. Recomendação: opção 2 para trabalho permitido, sem ativar coleta pendente. | Bloqueia cadastro integrado e homologação F01–F08; não bloqueia UI/fixtures sintéticas.            |
| `CI-STARTUP-DIAGNOSTIC-002`          | TECHNICALLY_ACCEPTED  | Sanitizador/classificador allowlisted coberto por 13/13 testes; CI atual passou. A causa histórica não é resolvida por isso.                                                                   | Orquestrador/CI.                                                                                  | Encerrado como item de implementação; causa histórica isolada permanece em `CI-SUPABASE-STARTUP-ROOT-CAUSE-001`, reabrir com nova assinatura.                                           | Remove duplicação de fila; nenhuma dependência funcional.                                          |
| `CI-STARTUP-DIAG-005`                | DONE                  | Critério alternativo satisfeito: CI `50274271904` iniciou stack e passou migrations/pgTAP/Auth/MFA/corridas; causa antiga do #119 continua desconhecida.                                       | Orquestrador/CI.                                                                                  | Fechado pelo critério operacional, sem declarar causa antiga corrigida; manter histórico e reabrir só diante de falha nova.                                                             | Desbloqueia validação local de banco; sem efeito em DEV hospedado.                                 |
| `CI-SUPABASE-STARTUP-ROOT-CAUSE-001` | BLOCKED               | Falha intermitente histórica não reproduzida; saída antiga foi sanitizada e não permite inferir a causa. CIs atuais passaram.                                                                  | Infraestrutura/orquestrador.                                                                      | Aguardar nova falha; inspecionar uma vez somente etapa/categoria permitida. Não especular nem publicar saída bruta.                                                                     | Não bloqueia CI atual ou desenvolvimento; somente investigação da causa histórica.                 |
| `CI-SUPABASE-START-ROOT-CAUSE`       | BACKLOG (condicional) | Não há falha ativa; critério operacional de migrations/pgTAP passou no CI atual. Causa histórica permanece desconhecida e tem item dedicado acima.                                             | Infraestrutura.                                                                                   | Reabrir somente se novo startup falhar; usar evidência sanitizada da execução nova.                                                                                                     | Retira trabalho duplicado da fila bloqueante; sem efeito no caminho crítico do produto.            |
| `SIGS-CORE-DEV-E2E-001`              | BLOCKED               | Persistência hosted depende de autorização específica de D-04, D-02/D-03, gates GATES-001 e readiness; inventário DEV: 5 migrations, zero tabelas públicas operacionais.                       | Decisor institucional para gates ainda não nomeado; integração executa após aprovação.            | Aprovar lote versionado M01–M07 e acessos/RPCs específicos; revisar preflight; aplicar apenas em DEV autorizado e executar jornada sintética.                                           | Caminho crítico de persistência operacional do MVP (M01–M11); Production permanece fora do escopo. |

### Decisões humanas ainda indispensáveis

1. **D-02/D-03:** aprovar finalidade/allowlist e matriz mínima de papéis, permissões e escopo por unidade? Alternativas: ratificar matriz mínima documentada com negação por padrão; revisar campo/operação específica; ou manter acesso fechado. **Recomendação:** ratificar apenas campos/operações essenciais, MFA/AAL2, RLS negativa por padrão e auditoria. **Impacto:** sem decisão, cadastro central e leitura/escrita operacional seguem fail-closed.
2. **D-04:** aprovar o plano enumerado de migrations M01–M07 (M08 excluído) e procedimento de reconciliação no projeto DEV `ephujmowttoqckmlizpm`? Alternativas: autorizar o bundle versionado após preflight; pedir revisão do lote; ou manter apenas teste local. **Recomendação:** autorizar somente após revisão do manifesto e dry-run. **Impacto:** sem isso não há persistência hospedada nem E2E DEV.
3. **D-08:** administrador pode desabilitar signup público e confirmar os controles Auth suportados? Alternativas: configurar e revalidar; manter DEV indisponível; ou avaliar plano compatível com proteção contra senha vazada. **Recomendação:** fechar signup e manter readiness 503 até controles comprovados. **Impacto:** bloqueia a prontidão hospedada, não o desenvolvimento local.
4. **D00-14/15/16/18 e F01–F08:** quem é o homologador/dono de dados e qual matriz de campos, responsabilidades e aceite? Alternativas: designar titulares e aprovar por item; aceitar subconjunto já aprovado; ou manter os fluxos bloqueados. **Recomendação:** designar donos e começar pelo subconjunto mínimo aprovado. **Impacto:** sem responsável e aceite, não há homologação nem coleta/uso real.

Enquanto essas decisões aguardam resposta, permanecem em andamento apenas tarefas locais sintéticas e isoladas. A jornada M05 browser foi adicionada como execução técnica condicionada a fixtures compatíveis com as políticas atuais; M06 paginação: teste pgTAP local 10/10 publicado e CI #259 (run 50525732662) passou 4/4 jobs; `DONE`.

### Bloqueio técnico encontrado durante a execução

| ID                          | Estado         | Causa / dependências                                                                                                | Responsável                                                           | Solução                                                                                                                                    | Impacto                                                                                          |
| --------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `M05-LOCAL-BROWSER-E2E-001` | BLOCKED (novo) | RLS forçada; papéis API sem policies/privilégios e RPCs de check-in/out sem EXECUTE; pgTAP confirma os fechamentos. | Engenharia/QA após aprovação específica de D-03 e grants da operação. | Manter fechado; após gate aprovado, criar fixture sintética com escopo permitido e executar E2E browser local. Nenhum acesso foi alterado. | Impede comprovação browser→persistência local para M05; não cria nem remove persistência hosted. |

## Revalidação de bloqueios e READY — 2026-12-19 19:19 UTC

- Snapshot da fila: 83 itens antes deste incremento; 9 BLOCKED, 63 TECHNICALLY_ACCEPTED, 9 DONE, 1 INTEGRATION e 1 BACKLOG. Os nove BLOCKED atuais correspondem individualmente às linhas da auditoria acima; nenhum é removido por decisão presumida.
- Causa/solução/impacto: os gates institucionais limitam M08/GATES/M04/READINESS/F01–F08 e a jornada hosted; os bloqueios de CI são históricos sem falha ativa; M05 browser local está fechado pelos privilégios/RLS. Esses itens não impedem correções locais sintéticas independentes.
- Reclassificações anteriores permanecem: dois diagnósticos CI encerrados e uma causa histórica duplicada em BACKLOG condicional. M23 foi acrescentado como INTEGRATION até o CI; M24 browser keyboard foi colocado READY, independente de backend e hospedagem, com critério de retornar a bloqueio se a rota exigir sessão indisponível.
- Nenhuma alteração em banco hospedado, credenciais, RBAC/RLS, DEV ou Production.

## Revalidação do andamento — 2026-12-19 19:25 UTC

- Snapshot atualizado da fila: 86 tarefas; 9 BLOCKED, 0 READY, 11 DONE, 1 INTEGRATION, 63 TECHNICALLY_ACCEPTED, 1 BACKLOG. Os nove itens BLOCKED seguem individualizados na auditoria anterior; nenhum gate foi removido.
- A tarefa M23 (abas ARIA/teclado) e o E2E M24 (Enter/Espaço em Chromium) foram concluídos localmente. O Playwright confirmou rota HTTP 200 sem sessão, ativação nativa de botões e zero chamadas /api/ com dados sintéticos.
- Foi adicionado à CI um passo E2E M24 antes do startup Supabase; a própria execução remota ainda está pendente. Sem alteração de permissões ou persistência; Production e DEV hosted inalterados.
- A fila não tem hoje outra tarefa READY comprovada; a próxima validação está em INTEGRATION. As atividades operacionais restantes dependem dos gates institucionais já listados ou de nova evidência técnica.

## CI final — 2026-12-19 19:37 UTC

- CI #50530431853 passou nos quatro jobs: aplicação (testes, lint, TypeScript e builds), M24 Playwright, banco (startup Supabase local, migrations/seed, pgTAP, Auth/MFA/recovery, corridas), Gitleaks e preflight DEV local.
- O CI atual está desbloqueado e o E2E M24 executa antes da etapa Supabase. A causa-raiz da falha histórica intermitente continua desconhecida; sem falha nova não há correção especulativa. Nenhuma escrita em DEV hosted ou Production.
- Fila: 86 tarefas, 9 BLOCKED, 12 DONE, 1 INTEGRATION, 63 TECHNICALLY_ACCEPTED, 1 BACKLOG e 0 READY. Sem novo item técnico independente comprovado; gates institucionais permanecem os mesmos.

## Regressão CI M24 — 2026-12-19

- Causa: o teste de teclado disparava após DOMContentLoaded, antes de a hidratação React conectar o evento; Chromium mantinha aria-pressed=false.
- Correção candidata: esperar networkidle. Reprodução manual confirmou falha com DOMContentLoaded e sucesso após networkidle; aguarda CI para aceite.
- Impacto: bloqueia somente a confirmação do E2E M24. Os demais jobs passaram. CLI ausente no cleanup tratada por guarda de disponibilidade.
- Responsável: CI. Próxima ação: verificar novo run; não repetir teste local enquanto a dependência Next estiver quebrada pelo junction.

## M05 AAL2 denial E2E — 2026-12-19

- Harness verifica que sessão sintética sem AAL2 recebe 403 ao consultar M05 e não dispara escrita; não prova ausência de associação à unidade.
- Node check, Biome e diff-check passaram. Execução local parou em local-supabase-status; CI do checkpoint deverá validar com stack descartável.
- Jornada M05 completa permanece bloqueada; RPCs/grants estão fechados e não foi criada fixture de aprovação institucional.

## CI #279 — correção de formatação

- E2E M05 de negação por AAL2 passou; falha única foi CR extra no EOF do script do harness. Arquivo normalizado e aguarda novo CI.

## Verificação atual — 2026-12-19T23:14:24Z

- CI #284 / run 50552149978 passou integralmente no SHA cf8644c7a28f8f68b588a617db52ba95744088a0, incluindo app, stack Supabase isolada, migrations/pgTAP, Auth/MFA, corridas, preflight local do histórico DEV e Gitleaks.
- O inventário somente leitura do Supabase DEV ephujmowttoqckmlizpm continua com as mesmas cinco migrations baseline; nenhuma escrita foi realizada.
- Permanecem bloqueios institucionais D-02 (campos/finalidade/retenção), D-03 (matriz RBAC/RLS) e D-04 (autorização explícita para reconciliar/aplicar M01-M07 em DEV). O endpoint de readiness também depende de configuração administrativa D-08.
- O teste de negação AAL2 em M05 agora tem CI verde confirmado; isso não comprova acesso atribuído, check-in persistido nem jornada operacional hospedada.

## M07 completeness gap — 2026-12-21

- **Revalidation:** the apparent migration mismatch was a false alarm. `20261215010100_m07_form_request_atomic_create.sql` adds `form_id`, `form_version`, `referral`, and `equipment_requested` and relaxes `description` to support the form RPC. No migration failure was established.
- **Actual gap:** the current M07 UI/API models F01–F08 form submission, while the approved catalog also requires category, service, entry channel, administrative description, unit/sector/responsible, priority, due date, pending documentation, history, result, and closure. This checkpoint implements a metadata-only list/history read candidate; it does not close those remaining fields or the end-to-end MVP journey.
- **Candidate evidence:** `20261221043129_m07_request_read_history_candidate.sql` and pgTAP plan 18 define AAL2, active unit assignment, approved unit-scoped request + beneficiary identity checks, and metadata-only outputs. CI `50731856653` ran the full isolated database suite successfully: 39 files/814 assertions, including M07 read-history pgTAP. The overall run failed only because the local release bundle manifest did not list this new candidate; the manifest and its 56→57 counts are now updated for a corrected run. M07 focused Vitest 49/49, M09 13/13, TypeScript/Biome/diff-check pass.
- **Owner:** requirements/schema/API. **Next action:** run corrected preflight against the isolated mixed-history fixture, then review remaining catalog fields and permission matrix. Keep Data API EXECUTE withheld and migration out of hosted DEV until D-03/D-04 gates are satisfied. Do not treat a form ID as a category/service substitute or open hosted access.
- **Impact:** M07 remains a candidate and cannot satisfy the full request/protocol requirement; no Production/DEV write was made.
