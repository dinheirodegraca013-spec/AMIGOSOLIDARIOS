## Checkpoint — 2026-12-15 05:33 UTC

- PR #4 continua Draft, head 90dfe5994a1e547a6672e9cec6051693f20f4f96, 56 arquivos alterados; main permanece em 9c9dbf9.
- Smoke HTTP do Preview: 37/37 rotas M01–M37 responderam 200 e mostraram aviso de dados fictícios. Isso valida resposta das páginas, não todas as interações.
- Corrigido título/descrição por módulo. Build local gerou metadata correta em 37/37; Preview READY do commit 7297cdb confirmou M01 e M05 com títulos próprios.
- CI #137: aplicação e Gitleaks PASS; banco falhou ao iniciar Supabase local. Docker disponível, saída sanitizada unclassified, sem serviços Supabase reconhecidos; migrations, pgTAP, Auth/MFA e corridas não executaram.
- Workflow limita push a main e mantém validação de PR; uma única execução (#137) foi observada para o commit.
- Deployment do head 90dfe599 foi bloqueado pelo limite diário da Vercel (>100 deployments/dia). Preview pronto anterior permanece em 7297cdb; Production, Supabase hospedado e main não foram alterados.
- Agentes: 0 subagentes ativos neste turno. A onda anterior revisou M01–M37 (37/37 concluídos).

## Revisão interativa dos protótipos M01–M37 — 2026-12-15T04:51:14Z

- 37/37 módulos receberam uma revisão individual em paralelo; pico observado nesta rodada: 37 subagentes, todos concluídos e 0 ativos ao registrar.
- As 37 rotas demonstrativas já existiam; este checkpoint adiciona correções de interação e testes em 24 módulos (telas ajustadas: 18; testes sem mudança de tela: 6). 13 módulos foram revisados sem alteração necessária.
- Commit de código: b3dc0d74a0e2fa84427afa667893028a9730bf5b. Validação da branch candidata: Vitest 1219/1219 em 131 arquivos; testes Node 39/39; Biome 332 arquivos; TypeScript PASS; build Next.js PASS com 69 caminhos, incluindo M01–M37; git diff --check PASS.
- Os protótipos continuam com dados sintéticos/estado local. Nenhuma API, banco, permissão ou Production foi habilitada. CI #133 [run](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49467153599) para o commit de código: aplicação e Gitleaks passaram; o job de banco falhou na inicialização do Supabase local; migrations, pgTAP, Auth/MFA e corridas foram ignorados.
- PR #4 segue em rascunho e baseado na branch de aceleração (PR #2). Sem merge em main, mudança no Supabase hospedado ou homologação institucional.
## Checkpoint UI/CI — 2026-12-15 04:29 UTC

- Draft PR #4 (871f562) melhora a entrada pelo login às demonstrações M01–M37, habilita busca M03 por nome/ID interno completo via API existente e corrige o estado da prévia M04.
- Validação local: Vitest 1195/1195, Node 39/39, Biome 331, TypeScript, diff-check e build Webpack (69 rotas) PASS.
- CI #131: aplicação SUCCESS, Gitleaks SUCCESS; job do banco falhou ao iniciar Supabase local. Migrations, pgTAP, Auth/MFA e corridas não executaram. Causa permanece unclassified; sem saída bruta acessível.
- M04 continua sem persistência autorizada; M03 continua candidato e CPF/telefone bloqueados. Protótipos não equivalem a módulos operacionais/homologados.
- Agentes nesta rodada: 3 iniciados, 3 concluídos, 0 ativos ao encerrar; pico real 3.
- Sem mudança em main, Production, Supabase hospedado, grants, RLS ou acesso institucional.

## Resultado do CI #119 e Preview — 15/12/2026

- CI [run 49448856756](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49448856756) terminou: aplicação SUCCESS, Gitleaks SUCCESS e job de banco FAILURE ao iniciar a stack Supabase local.
- Resumo sanitizado: exit code 1, Docker disponível, categoria unclassified; snapshot capturado, mas não havia containers Supabase reconhecidos. Migrations, pgTAP, Auth/MFA e corridas não rodaram. A causa-raiz segue desconhecida.
- Vercel amigosolidariosofc: Preview READY para e6efd3d. O projeto secundário amigosolidarios falhou em deployment de Preview. Production não foi alterada.
- Próximo passo: obter diagnóstico da etapa anterior à criação do primeiro container, mantendo logs brutos ocultos; repetir CI antes de marcar testes de banco como aprovados.

## Checkpoint de interações M01/M02/M07 — 15/12/2026

- Melhorias candidatas em três telas demonstrativas: ciclo local de inativação/reativação e vínculo em M01; orientação para parâmetros institucionais ainda pendentes em M02; transição demonstrativa de estados em M07 sem ciclo reverso.
- Testes focados: 5/5; suíte completa: Vitest 1.141/1.141 e testes Node 39/39; Biome 299 arquivos, typecheck e build de 69 rotas aprovados; `git diff --check` aprovado.
- Escopo da entrega: interação em memória e dados sintéticos. Nenhuma API, persistência, permissão institucional ou produção foi alterada. CI remoto aguardando publicação deste checkpoint.

## Resultado do CI #121 — 15/12/2026

- Run [49452708679](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49452708679): aplicação SUCCESS, Gitleaks SUCCESS e job de banco FAILURE em “Start isolated local Supabase stack”. Migrations, pgTAP, Auth/MFA e testes de concorrência foram ignorados.
- O resultado repete o bloqueio de inicialização; causa-raiz continua não determinada. A falha não foi causada pelas alterações demonstrativas de M01/M02/M07, pois o job de aplicação passou.


## Checkpoint local de recuperação do CI e acessibilidade — 2026-12-15

- **Entrega candidata ainda não publicada:** após falha no `supabase start`, CI agora captura estado restrito e sanitizado dos containers Supabase. O helper aceita apenas serviços/estados conhecidos e não revela logs ou texto arbitrário.
- **Acessibilidade compartilhada:** diálogos de demonstração recebem foco, mantêm Tab/Shift+Tab dentro do diálogo, fecham com Escape e devolvem foco ao acionador.
- **Verificações locais:** Vitest 1136/1136 (95 arquivos), testes Node 39/39, Biome 296 arquivos, typecheck e build Webpack com 69 rotas passaram. `diff --check` e CI remoto ainda pendentes neste registro.
- **Agentes desta rodada:** 2 subagentes de implementação concluíram; zero ativos ao encerrar. A capacidade de 100 continua sendo limite anunciado, não atividade comprovada.
- **Limites:** sem novas rotas de módulo neste checkpoint; as demonstrações continuam sem persistência. CI #116 não foi diagnosticado retroativamente; a nova instrumentação aguarda execução remota. `main`, Production, Supabase hospedado e acessos institucionais não foram alterados.

## Estratégia frontend-first — estado atual (2026-12-15T02:13:00Z)

- **Fase visual:** 37/37 telas demonstrativas dedicadas e rotas M01–M37 publicadas no Draft PR #2. A revisão de código encontrou controles/estado local nas 37 jornadas (M05 tem fluxo próprio F01–F08).
- **Validação de interação:** 0/37 jornadas foram verificadas clique a clique em navegador nesta revisão. O build e o smoke HTTP já registrados confirmam compilação/resposta, não a jornada completa.
- **Integração:** protótipos usam exemplos sintéticos em memória. A camada de backend existente é parcial (33 arquivos de rota API); o inventário lista M01–M08 em desenvolvimento/bloqueados, M36–M37 especificados e M09–M35 planejados. Nenhum módulo consta como integrado, testado ou homologado no snapshot.
- **Próxima prioridade:** integração progressiva dos fluxos M01–M08 e recuperação do CI de banco. Não duplicar telas existentes com 74 atribuições; módulos seguintes continuam navegáveis no protótipo e entram no backend conforme dependências e decisões aprovadas.
- **CI #116:** aplicação e Gitleaks SUCCESS; startup Supabase FAILURE sem causa identificada. Os testes de banco foram ignorados; o diagnóstico segue como bloqueio.
- **Agentes desta revisão:** 3 análises somente leitura concluídas; 0 subagentes ativos ao encerrar. O limite de 100 anunciados não foi usado como medida de trabalho.
- Prazos de 24h/24–72h são metas de planejamento, não previsões medidas. Nenhuma alteração em main, Production, Supabase hospedado ou acessos institucionais.

## Snapshot atual — 2026-12-15 02:02 UTC

- **Front-end:** 37/37 demonstrações dedicadas já estão publicadas no PR #2. Build Webpack local após a auditoria passou, compilou TypeScript e gerou 69 páginas; demos continuam sintéticas e sem persistência.
- **CI:** commit 711e6c62b1afd77eb8c8a439f0ce39c7bd70ed07 no PR #2; CI #116 (run 49443180694) concluiu: aplicação/Gitleaks SUCCESS; Supabase startup FAILURE unclassified. O log bruto foi removido, então a causa continua desconhecida.
- **Causa raiz:** não recuperável no #115: workflow remove o log de 4.271 bytes e publicou somente unclassified. O classificador ampliado passou 8/8 testes e Biome, mas não reconheceu a assinatura desta falha; será necessário aprimorar a captura sanitizada.
- **Agentes:** 0 subagentes ativos após a análise de CI; 1 agente principal ativo.
- **Gates:** sem acesso institucional, migration hospedada, mudança em main, Production ou dados reais.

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

# Snapshot do checkpoint frontend — 2026-12-15T01:00:00Z

- **Frente visual:** 37/37 módulos têm tela demonstrativa dedicada e rota `/prototype/m01` a `/prototype/m37`; M05 usa o fluxo próprio F01–F08. Publicado no Draft PR #2, commit `10640451f70670c6f7b0497dfc833165a07dbe30`.
- **Validação local:** 1.157/1.157 Vitest; 44/44 testes focados; 33/33 Node; Biome em 40 arquivos; typecheck aprovado; build Webpack aprovou e gerou 69 rotas.
- **Limite funcional:** protótipos usam dados sintéticos e estado local; nenhum deles está conectado ao backend ou persiste dados. Não equivalem aos módulos operacionais nem à homologação institucional.
- **CI #106 anterior (histórico):** #106 no commit `55061f7`: aplicação SUCCESS e Gitleaks SUCCESS; falha ao iniciar Supabase local. Migrations, pgTAP, Auth/MFA e corridas não executaram; causa `unclassified`. [CI #106](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49430309256).
- **Estado observado às 01:00 UTC (histórico):** CI #109 e Preview estavam em andamento naquele snapshot; os resultados finais constam abaixo. [CI #109](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49435075055).
- **Agentes:** 37 tarefas individuais foram concluídas; 0 subagentes ativos no snapshot. O pico simultâneo não foi medido; não afirmar 37 trabalhando ao mesmo tempo.
- **Proteções:** `main`, Supabase hospedado, dados reais, acessos institucionais e Production não foram alterados. Preview anterior está protegido por login; às 01:00 UTC, o Preview novo ainda não estava pronto.

## Operação SIGS — Aceleração 09, revisão M01–M37 e CI #85 — 2026-12-14T19:29:57Z

- **Agentes:** um agente foi direcionado para cada módulo M01–M37; os 37 retornaram. Não há subagentes ativos agora e o pico simultâneo não está medido. A regra de 1 agente por módulo foi atendida como atribuição, sem afirmar que os 37 executaram simultaneamente.
- **Mudanças locais desta rodada:** testes M01 (negação antes de acesso ao banco em atualização combinada), M03 (duas gravações com a mesma versão: 200/412), M04 (canal não substitui origem), M13 (negação de acesso clínico sem grant explícito) e correção M18 (rejeita caracteres de controle nas extremidades). M02/M05 e demais módulos foram rechecados; não houve mudança adicional quando já estavam completos ou dependiam de homologação.
- **Verificação desta integração local:** Vitest focal 5 arquivos, 88/88; Biome nos 6 arquivos alterados, passou; `npm run typecheck`, passou; `git -c core.whitespace=cr-at-eol diff --check`, passou. Nenhum teste de banco/pgTAP foi executado nesta rodada.
- **Módulos prontos:** nenhum pode ser declarado homologado com base nesta rodada. Foram fortalecidos testes/contratos candidatos; os módulos funcionais permanecem parciais ou bloqueados conforme `MODULE_STATUS.json`. M13 continua sem fluxo clínico e M18 sem integração operacional.
- **Checkpoint externo:** commit [`6734985`](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/commit/6734985e67a6b694d798b9af3ff0cca8b82fa42f) publicado no Draft PR #2; os 11 blobs foram comparados por SHA local/remoto e coincidem.
- **CI #83:** [workflow 49371359404](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49371359404) — aplicação e Gitleaks passaram; falhou em “Start isolated local Supabase stack”. Migrations, pgTAP, Auth/MFA e corridas foram ignorados. A causa permanece não identificada pelo resumo sanitizado.
- **Diagnóstico do CI:** commit [`84a2d20`](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/commit/84a2d20bcb7c56416401de7721e257f4f4917efa) adiciona pré-checagem silenciosa de `docker info`; só emite `available/unavailable`. CI #85 está em andamento para validar. [Run #85](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49373071277).
- **Vercel:** Preview do commit 84a2d20 está BUILDING (`target=null`). A Preview anterior 6734985 estava READY; `/api/ready` respondeu 503 por `publicSignupPolicy=enabled`. A produção não foi alterada.
- **Proteções:** Production, `main`, permissões/RLS hospedadas e dados reais permanecem intocados.

## Operação SIGS — Aceleração 09, onda de responsáveis por módulo — 2026-12-14T18:34:21Z

- **Agentes:** um responsável foi designado para cada M01–M37. Os 37 relatórios chegaram; 17 módulos tiveram uma entrega candidata local de código/teste e 20 não receberam alteração porque falta superfície executável ou homologação. Agora há 0 subagentes ativos. O pico simultâneo desta onda não está disponível e não será inferido.
- **Verificação local:** `npm test` passou (1.074 Vitest/89 arquivos + 31 testes Node); `npm run lint` (208 arquivos), `npm run typecheck` e `npm run test:integrity` (16/16) passaram. `npm run build -- --webpack` passou. O build Turbopack padrão não resolveu Next.js por causa do `node_modules` junction deste worktree; a build anterior do CI remoto passou.
- **CI remoto mais recente:** run [49347560223](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49347560223), no head `fba5e72`. Aplicação SUCCESS; Gitleaks FAILURE com três falsos positivos de UUIDs sintéticos na fixture pgTAP; job de banco FAILURE em `Start isolated local Supabase stack`, categoria sanitizada `unclassified`. Migrations/pgTAP/Auth/MFA e corridas não foram executados. A causa do startup não é recuperável do log descartado.
- **Correções locais ainda não publicadas:** Gitleaks passa a gerar relatório temporário e expor apenas regra/caminho/linha/commit, com teste para nunca imprimir `Secret`/`Match`; as três ocorrências históricas têm fingerprints exatos na allowlist e as fixtures atuais têm comentários `gitleaks:allow`. A corrida M03 exige senha local fornecida pelo runtime; o workflow valida host/porta do `DB_URL`, mascara a senha e não a imprime. O status real do próximo CI ainda está pendente.
- **Módulos:** M03 conserva auditoria mínima e versionamento; M04/M09/M10/M15/M17/M18/M21 receberam parsers/contratos candidatos, não integrados à API/banco. M01/M02/M05–M08/M12/M14/M19 receberam testes; suas limitações permanecem registradas no `MODULE_STATUS.json`. M11 e vários módulos posteriores seguem sem implementação por gates institucionais.
- **Publicação/gates:** o PR #2 remoto segue Draft no head `fba5e72`; o checkpoint local está em integração. `main`, Supabase hospedado, grants/RLS, acessos institucionais e Production não foram alterados. F01–F08 continuam sem persistência operacional; readiness DEV não foi revalidada (última medida 503).

## Operação SIGS — Aceleração 09, continuação — 2026-12-14T17:14:31Z

- Trabalho local preparado sobre o Draft PR #2, branch `codex/sigs-acceleration-09-2026-12-14`, cujo último HEAD remoto verificado era `72c1dd11fffbd2ccdf9e6b959d4e8d6af70880db`. Este novo checkpoint ainda não foi publicado.
- CI #75 permanece a última execução remota: aplicação e Gitleaks passaram; a stack Supabase falhou ao iniciar, então migrations/pgTAP/Auth/MFA/01B não rodaram. A causa desta falha segue indisponível; o próximo CI emitirá somente categorias allowlisted, sem log bruto.
- Integrado harness de duas sessões para M03 e etapa correspondente no workflow. `bash -n` passou; a corrida real e o pgTAP aguardam o CI, pois o ambiente local não tem PostgreSQL/Supabase CLI/Docker.
- Adicionado preflight de publicação que faz fetch antes/depois, verifica SHA de base/ref remoto e compara tamanho, SHA-256, OID Git e bytes. Testes de integridade: 13/13, incluindo branch avançada, truncamento, Unicode/CRLF e arquivo alterado durante a leitura.
- Regressão local: Vitest 1001/1001 (79 arquivos), Node 28/28, Biome PASS (189 arquivos), typecheck PASS e diff-check PASS com CRLF preexistente tratado. M01/M02/M03/M05/M06, Auth, readiness e F01–F08 ganharam testes adicionais; não foram abertas permissões.
- F01–F08 seguem sem envio/persistência operacional; M09–M11 e decisões institucionais continuam pendentes. Preview anterior READY, mas `/api/ready` retorna 503 enquanto `publicSignupPolicy=enabled`. Nenhuma mudança em Production, main, Supabase hospedado, grants ou RLS.
- 20 tarefas delegadas concluídas nesta continuação; o pico simultâneo não foi medido. A onda de 30 não foi aberta sem 30 tarefas independentes úteis sob os gates atuais.

## Operação SIGS — Aceleração 09 — 2026-12-14T16:53:55Z

- Draft PR #2: [39ecd91](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/pull/2), branch `codex/sigs-acceleration-09-2026-12-14`, base `15967aa`. `main` permanece intacta.
- M03 ganhou `profile_version`, ETag/If-Match e proteção contra atualização obsoleta (HTTP 412). A interface mostra o conflito junto ao editor e permite recarregar a lista. Auditoria mínima, cadastro central e gates RBAC/RLS/grants foram preservados.
- Integridade: 9 blobs foram criados sem referência; OIDs Git e conteúdo de cada readback coincidiram com os bytes locais antes de criar a branch. Após a publicação, os 9 arquivos foram novamente comparados com o GitHub.
- Verificação local: 122 testes focados, typecheck, Biome focal, `git diff --check` e 4 testes do verificador de publicação passaram.
- CI #75 / [run 49339373437](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49339373437): **falhou duas vezes ao iniciar a stack Supabase local**. Aplicação e Gitleaks passaram; migrations, pgTAP, Auth/MFA e 01B não foram executados. A workflow oculta o log do CLI; causa exata indisponível. Sem Docker/Supabase CLI/psql/pg_prove localmente, o SQL continua sem validação.
- Vercel `amigosolidariosofc`: deployment `dpl_8bqn2cVcPFGnSJKkyxnrgdpoG2ce` ficou **READY** para o commit de código `39ecd91`; `target=null` (Preview). Nenhuma promoção para Production; API readiness não foi revalidada e a última medição segue 503.
- CI #73 foi o último CI integral aprovado no commit-base `070f307`; CI #67 de `4c9ce8b` é histórico e não valida mudanças posteriores.
- 15 tarefas independentes de revisão foram concluídas; não há medição confiável do pico simultâneo. A onda de 30 não foi aberta sem 30 tarefas independentes úteis.
- M03 continua candidata e não homologada. Sem migrations hospedadas, grants/RLS, acesso institucional, mudança em Production ou merge.

## Checkpoint de publicação íntegra — 2026-12-14T16:05:41Z

- Draft PR #1, branch `codex/sigs-2.2-checkpoint-2026-12-14`, atualizado no commit `070f307ea794b71f7ef8663569b43ee382b88c62`; `main` não foi alterada.
- CI #73 / run `49328920523`: **SUCCESS**. Aplicação, testes, lint, typecheck, dependências, builds Preview/Production, headers/CSP, migrations/pgTAP e Gitleaks passaram. [Execução #73](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49328920523).
- Commit adiciona preflight de publicação: SHA-256/tamanho/OID Git, comparação entre arquivo e blob do commit, UTF-8 estrito, divergência da base remota e readback do ref remoto. Readback por GitHub foi comparado byte a byte antes de mover a branch e repetido depois.
- Testes locais: 975/975 Vitest, 19/19 Node, Biome e `git diff --check` passaram; o teste de integridade cobre Unicode, CRLF, conteúdo longo, truncamento, UTF-8 inválido e branch remota.
- CI #67 em `4c9ce8b` confirmado como SUCCESS histórico; não confundir com CI #73 atual.
- A candidata M03 de atualização cadastral com auditoria mínima foi preservada no worktree existente. Não foi integrada por este checkpoint. O PATCH ainda precisa de controle otimista contra atualização concorrente; grants/RLS permanecem fechados.
- F01–F08 continuam em prévia, sem coleta/envio/persistência operacional; M09–M11 seguem preparação e TC135–TC183 permanecem TODO. Readiness DEV não foi revalidada nesta rodada.
- Foram delegadas 16 tarefas de revisão/preparação; o pico simultâneo não foi medido de forma confiável, então este checkpoint não afirma que 15 ou 30 agentes estavam ativos. O limite de slots não representa utilização real.
- Nenhum acesso institucional, migration hospedada, grant/RLS, `main` ou Production foi liberado.

## Snapshot verificado — 2026-12-14T15:36:16Z

- Draft PR #1 permanece aberto em `codex/sigs-2.2-checkpoint-2026-12-14`; código atual `41289d9e0ca31ba95e2154faf594d4f876b46122` (GitHub: 15:32:03Z). `main` continua em `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`.
- CI atual #71 / run `49322911175`: **SUCCESS** neste commit. Aplicação, migrations/pgTAP/Auth/MFA/01B e Gitleaks passaram. [Execução #71](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49322911175).
- CI #69 / run `49318657126` é histórico no commit `1986636`; confirmou 01j com 22 assertions. Os snapshots continuam restritos a `name`, `code`, `status`; actor/tempo são do servidor; grants/policies continuam fechados; falha de auditoria reverte a alteração. A correção 01j não removeu controles.
- M06: POST/PATCH de associação serviço–setor usam RPCs transacionais com AAL2, permissão específica, atribuição exata vigente, escopo ativo e controle de versão. PgTAP 01o/01v/01y local 50/50 e concorrência em duas sessões; CI #71 passou. A tabela e RPCs seguem inacessíveis às roles da API até homologação.
- Verificação local: 975/975 Vitest com quatro workers; 15/15 testes Node; typecheck, Biome focal e diff-check passaram. A primeira suíte completa, com 78 workers, teve um timeout; repetida com quatro workers, passou. Build local não repetido; CI #71 validou aplicação.
- M03: normalização CPF/telefone e novo teste do parser de patch passaram (52 testes focados). Escrita/uso operacional continua bloqueado. F01–F08 permanecem em prévia sem envio nem persistência completa; protocolo legível não homologado; M09–M11 em preparação.
- Nesta rodada, cinco subagentes simultâneos foram observados; sete tarefas delegadas distintas concluíram; zero ativos no snapshot final. O runtime anuncia 100 slots de subagentes, mas esse máximo não foi testado.
- Nenhuma migration hospedada, grant/RLS aberto, homologação institucional, alteração de `main` ou Production.

## Snapshot verificado — 2026-12-14T15:15:58Z

- Draft PR #1 permanece aberto; código atual 19866368f22d86760218f6a19daa8ab3b04a9f5a na branch `codex/sigs-2.2-checkpoint-2026-12-14` (105 arquivos). `main` continua em `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`.
- CI #69 / run 49318657126: **SUCCESS** neste commit. Aplicação/testes/lint, migrations/pgTAP, Auth/MFA, corrida 01B e Gitleaks passaram. 01j passou com seu plano de 22 assertions; a auditoria manteve snapshots restritos e rollback.
- CI #67 também passou integralmente no commit `4c9ce8b8296b27756c7d95cf1a407d8e9e1ad411`. CI #63 e #65 foram cancelados após lint de fim de arquivo; não contam como validação completa. CI #21 em `21102b5` é baseline histórica, não a execução atual.
- F01–F08 continuam em prévia: envio do formulário desabilitado e handler sem chamada de criação; teste parametrizado cobre os oito IDs. Vitest local 20/20 e Biome passaram; CI #69 passou.
- O bloqueio aplica-se ao envio dos formulários. Busca de beneficiários e check-in/check-out são fluxos separados, com suas próprias rotas e gates; esta atualização não os declara desligados.
- M03 possui normalização candidata de CPF/telefone e testes, mas coleta/persistência operacional segue bloqueada. Protocolo legível segue não homologado. M08 permanece fail-closed; M09–M11 seguem preparação/planejamento.
- Nenhuma migration hospedada, grant/RLS aberto, homologação institucional, alteração de `main` ou Production. Readiness DEV continua na última medição HTTP 503 por cadastro público habilitado, sem revalidação.
- Nesta onda, 3 subagentes simultâneos foram usados e concluíram; zero ativos observados. O runtime anuncia até 100, mas esse máximo não foi testado.

## Snapshot operacional — 2026-12-14T14:44:13Z

- Código corrigido publicado no Draft PR #1: dbccd01a554d761a09e5ee67a980c8a35beb2d52 (14:40:33Z); main continua em 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a.
- CI #61 / run ID 49311826378: SUCCESS. Aplicação/lint/typecheck/build, migrations/pgTAP/Auth/MFA/01B e Gitleaks passaram. pgTAP: 691 assertions em 32 arquivos; 01j (22), 01r (32) e 01x (21) passaram.
- CI #60 / run ID 49311809165 também passou no evento push do mesmo commit.
- #57 falhou por fixtures/expectativas; #59 falhou porque o blob 01x foi truncado na transferência Base64. A cópia local era válida; o blob foi reenviado integralmente em dbccd01 e validado no #61.
- Vitest local 946/946, guard Node 15/15, typecheck/build e Biome focal passaram no checkpoint anterior; app não mudou nesta correção.
- Nesta onda, cinco subagentes simultâneos observados; zero ativos às 14:44:13Z. Runtime anuncia 100 subagentes, não testados integralmente.
- F01–F08 ainda sem coleta/persistência operacional integral. Escrita M03, RBAC/RLS e M08 seguem fechados; protocolo legível candidato depende de homologação.
- Readiness DEV está sem revalidação desde a última medição HTTP 503. Sem migrations hospedadas, acesso institucional, merge, mudança em main ou Production.

## Snapshot operacional — 2026-12-14T14:29:31Z

- Draft PR #1; código remoto atual: 974839849450f75132c5370975b38aa321eb1421. main permanece em 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a.
- CI run ID 49307635485 (run #57) terminou FAILURE às 14:21:38Z: app e Gitleaks passaram; pgTAP falhou em 01h/01i (schema atual com 11 campos, testes esperavam 9), 01r (CEP de fixture não canônica) e 01x (ator sintético ausente).
- Quatro correções somente em testes estão locais; planos/assertions mantidos. Revisão independente não encontrou enfraquecimento da auditoria. git diff --check PASS. Novo CI pendente; CLI/Docker não existem localmente.
- CI histórico #55 no commit 232be5c segue SUCCESS e inclui 01j com 22 assertions. Não confundir com CI atual falho.
- Vitest 946/946, guard Node 15/15, typecheck/build e Biome focal passaram no checkpoint. Lint completo Windows limitado por CRLF preexistente.
- Pico observado nesta operação: 5 subagentes simultâneos; zero ativos às 14:29:31Z. Runtime anuncia 101 slots incluindo o principal; 100 subagentes não foram testados.
- F01–F08 ainda não coletam/persistem todos os campos pessoais. M03 write, RBAC/RLS e endpoints permanecem fechados; protocolo legível candidato não homologado. Readiness DEV: última medição HTTP 503 às 12:32:41Z, sem revalidação.
- Sem migration hospedada, acesso institucional, merge, mudança em main ou Production.

# SIGS — acompanhamento externo

Atualizado: 2026-12-14T13:46:14Z (checagem remota).
Draft PR #1 permanece aberto. HEAD remoto `f69666150f4424589e7ab07e70a310d5801d32e2` é ledger-only; último código `232be5c6aa3fe28410cffefae1d082d4aca3c0a5`. `main` permanece em `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`.

## CI
- #55 SUCCESS em `232be5c`: aplicação, lint/typecheck/build; migrations/pgTAP/Auth/MFA/recuperação/01B; Gitleaks. [Execução](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49299882751).
- #53 SUCCESS em `c0aac9f`; #47/#46 em `7eccf35`; #45 em `2a23119` também passaram integralmente.
- #49 foi falha somente de EOF lint, corrigida e validada em #53.
- 01j mantém 22 assertions, snapshots restritos a name/code/status, seleção code=null inequívoca e rollback em falha da auditoria; passou em #45/#53/#55.
- 01r tem 32 assertions; migration CPF usa verificador de checksum. Revisão independente aprovou algoritmo, search_path vazio e ACL revogada.
- Nenhum CI de código pendente; HEAD posterior é documentação [skip ci].

## Verificação
- Vitest focal anterior: 97/97 em 7 arquivos; Biome 11 arquivos; diff-check aprovado.
- pgTAP 01r validado no CI #55. Execução local de pgTAP indisponível.

## Estado funcional
- M03 normaliza CPF/telefone e valida checksum no schema candidato. A busca/escrita de CPF/telefone continua sujeita aos gates; sem grants ou acesso operacional.
- M05/F01–F08 vinculados à identidade central, sem duplicação de PII em requests. Persistência operacional permanece bloqueada até homologação de finalidade, auditoria before/after, retenção e permissões.
- M07 formatter legível continua isolado até homologação.
- M06 grants fechados; M08 API fail-closed (403); M09–M11 em preparação documental.
- Readiness DEV: última medição HTTP 503 por cadastro público habilitado; não revalidada.

Sem migration hospedada, grants/RLS abertos, acesso institucional, alteração de main ou Production.
## Atualização de verificação local — 2026-12-14T18:49:43Z

- Candidato local `ae40bb3`, baseado no head remoto `fba5e72` do Draft PR #2. A revisão de CI não encontrou vazamento de senha ou log; revisão do diff não encontrou credenciais/dados reais. O PR ainda não recebeu este commit.
- Verificações: 1.074/1.074 Vitest, 31/31 Node, Biome (208 arquivos), typecheck, integridade (16/16) e build Webpack passaram. SQL/pgTAP não foi executado localmente.
- CI remoto mais recente continua sendo o run 49347560223, com falha no startup do Supabase e no Gitleaks; o novo CI só começa após publicar o checkpoint.
## CI #79 e diagnóstico do startup — 2026-12-14T19:03:15Z

- Commit publicado: `ad49a0a6b3f38d866268ddb2306a6cb6997f2bef`; PR #2 segue Draft. Preflight confirmou os 40 arquivos remotos por bytes/OID.
- CI #79: aplicação e Gitleaks SUCCESS; stack Supabase falhou no startup com categoria `unclassified`. Migrations, pgTAP, Auth/MFA e corridas não executaram. [Execução #79](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49366583910).
- Instrumentação local agora invoca `supabase --debug`, mantendo a saída capturada e sanitizada; teste de rastreabilidade 49/49, lint, typecheck e diff-check passaram. Aguarda novo CI para identificar a causa; não há correção de raiz confirmada.

# SIGS — status executivo — 2026-12-15T01:10:00Z

- **Frente visual:** 37/37 rotas demonstrativas publicadas no Draft PR #2, commit `10640451f70670c6f7b0497dfc833165a07dbe30`; dados sintéticos e estado local, sem persistência/backend.
- **Validação local:** Vitest 1.157/1.157, Node 33/33, focados 44/44, Biome 40 arquivos, typecheck e build Webpack aprovados (69 rotas).
- **CI #109:** aplicação SUCCESS e Gitleaks SUCCESS; job DB falhou ao iniciar Supabase local (exit 1, Docker disponível, diagnóstico `unclassified`). Migrations, pgTAP, Auth/MFA e corridas foram ignorados. [Run #109](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49435075055).
- **Vercel:** Preview READY em [https://amigosolidariosofc-aw9g6rv5w-dinheirodegraca013-specs-projects.vercel.app](https://amigosolidariosofc-aw9g6rv5w-dinheirodegraca013-specs-projects.vercel.app); target Preview, Deployment Protection habilitada. A interface não foi validada sem sessão.
- **Agentes:** atribuições individuais M01–M37 concluídas; 0 subagentes ativos agora, simultaneidade histórica não mensurada.
- **Limite e proteção:** protótipo não é sistema operacional; backend/persistência e homologação pendentes. `main`, Production, Supabase hospedado e acessos institucionais não foram alterados.

## Atualização — CI #112/#113, Preview e divergência DEV (2026-12-15T01:39:00Z)

- Commit `5e5e2f73d874220c75775c0d784b36ce8a7cdf38` atualizou Supabase CLI para 3.6.0 e `experimental.stack.enabled`. CI #112 e #113 ainda falharam ao iniciar Supabase local. Aplicação e Gitleaks passaram; migrations, pgTAP, Auth/MFA e corridas foram pulados. O diagnóstico sanitizado continua `unclassified`; causa-raiz não confirmada. [CI #113](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49438404567)
- `supabase stack outdated` CLI 3.6.0: `stale=0`, `failed=0`; lock desatualizado não explica a falha observada.
- Preview do projeto escolhido `amigosolidariosofc`: READY no commit 5e5e2f7. `/prototype` e `/prototype/m05` responderam HTTP 200; a página M05 contém os formulários demonstrativos. Não houve validação visual clique-a-clique.
- Supabase DEV `ephujmowttoqckmlizpm`: `ACTIVE_HEALTHY`; o conector lista 5 migrations hospedadas, última `20261211211621`, versus 51 arquivos locais. A diferença segue pendente de validação; nenhuma migration foi aplicada.
- O protótipo M01–M37 continua separado da operação real: sintético, sem persistência. Nenhuma permissão institucional ou Production foi liberada.

## Onda de interações do frontend M01–M37 — 2026-12-15T03:22:38Z

- 33 subagentes concluíram atribuições por módulo; 0 ativos ao fechar a onda. Alterações de M01/M02/M07 vieram da onda anterior; M31 foi revisado sem modificação.
- Melhorias locais em seleção central, formulários, filtros, detalhes, estados e avisos de bloqueio; testes focados cobrem 36/37 módulos (M31 teve revisão de código sem novo teste focal).
- Verificação integrada: Vitest 1188/1188 em 130 arquivos, Node 39/39, Biome 331 arquivos, TypeScript e build de 69 rotas PASS; diff-check PASS.
- As telas permanecem protótipos sintéticos sem persistência/API. O CI #121 ainda falha na inicialização da stack Supabase; banco não validado.

## Publicação do frontend M01–M37 — 2026-12-15T03:27:42Z

- Commit `1880199820d01f84aac1042941fe87c5a76aea75` publicado no Draft PR #2. Vercel Preview lookup do projeto `amigosolidariosofc` retornou READY para esse commit.
- CI #125 [49454912363](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49454912363): aplicação SUCCESS e Gitleaks SUCCESS; banco FAILURE em `Start isolated local Supabase stack`. Migrations/pgTAP/Auth/MFA/corridas foram ignorados; causa-raiz não identificada.
- Production, `main`, acesso institucional e Supabase hospedado não foram alterados.

## Checkpoint M01 read gate — 2026-12-15T08:10:00Z

- Correção local: GET de departamentos exige `institution.departments.read`; ator sem leitura recebe `items=[]` sem consulta SQL, mesmo quando pode gerenciar status. Teste focal 10/10; suíte integrada 1247/1247 Vitest, Node 39/39, Biome 332 arquivos, typecheck e build de 69 rotas PASS.
- Commit local em worktree isolada baseada no head remoto `faf975a94d339ba7cf365c68a1abba039834cf87`; push ao PR #4 recebeu 403 e a atualização de ref pelo conector GitHub falhou. Head remoto segue inalterado; CI pós-patch pendente.
- CI #138 no head anterior: aplicação e Gitleaks SUCCESS; startup Supabase FAILURE; pgTAP/Auth/MFA não executados. Vercel havia informado limite diário superior a 100 deployments.
- 0 agentes ativos; pico observado nesta rodada: 7 simultâneos. Protótipos seguem sem API/persistência. `main`, Production, Supabase hospedado, policies e grants não foram alterados.

## Checkpoint de integração 2026-12-15
- M03→M05 protegido por teste cruzado focal 25/25. Suíte local completa: 1271 Vitest/132 arquivos e 39 Node; Biome, TypeScript e build/69 rotas passaram.
- CI #139: aplicação e Gitleaks passaram; Supabase falhou antes das migrations/pgTAP. Causa não identificada; nenhuma repetição sem hipótese.
- PR #4 Draft remoto d896124; integração local ainda não publicada. Sem deployment ou alteração em ambiente hospedado, main ou Production.

## Hipótese CI — 2026-12-15
- Restabelecida localmente a combinação Supabase CLI 3.5.0 + experimental.stack=true do último CI verde (#73). Logs atuais permanecem protegidos; validação aguarda a execução do checkpoint consolidado.

## Incrementos locais M02/M05 — 2026-12-17T09:17:41Z

- M02: diálogo candidato agora recebe foco, confina Tab/Shift+Tab, fecha com Escape e devolve foco ao acionador.
- M05: 401/403 na leitura ou check-out limpa visitas e paginação já carregadas.
- Vitest focal combinado 39/39; TypeScript, Biome (4 arquivos) e diff-check PASS.
- Registrado na fila e scorecard; ainda candidato local sem publicação. Sem alterações Supabase hosted, Production ou deployment.

## CI #220 — checkpoint M02/M05 — 2026-12-17T09:28:25Z

- Commit `8849052a046f897189e8b606f0edb67cb96c70ce` no PR #4; aplicação, Supabase local/migrations/pgTAP/Auth/MFA/corridas, Gitleaks e bundle M01–M07 passaram.
- M02: foco confinado e restaurado no diálogo; M05: lista/cursor são limpos após 401/403. Testes focais 39/39; TypeScript, Biome e diff-check PASS.
- Validação em stack isolado, sem provar persistência hospedada. PR Draft; Production e hosted DEV inalterados.

## Acessibilidade dos fluxos M02–M04/M07 — 2026-12-17

- M02 valida nomes só com espaços; M03/M04 anunciam status por regiões persistentes; M07 anuncia UUID inválido e associa mensagens aos campos.
- Verificação focal combinada: 25/25; TypeScript, Biome e `git diff --check` passaram. Instalação local usou `npm ci --ignore-scripts`; nenhuma migration ou segredo foi alterado.
- Candidato ainda local; sem alteração no Supabase hosted, Production, grants/RLS ou deployment. PR #4 permanece Draft.

## CI #222 — acessibilidade M02–M04/M07 — 2026-12-17

- CI #222 (run 50025152477) concluiu SUCCESS nos quatro jobs: aplicação; bundle M01–M07; migrations/pgTAP/Auth/MFA/corridas; Gitleaks. [Execução #222](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/50025152477).
- O checkpoint `7a8b4d1` valida as correções M02/M03/M04/M07 e a sincronização dos registros de execução. Validação local completa: Vitest 1.356/1.356, Node 39/39, TypeScript, Biome (337 arquivos) e diff-check PASS.
- CI isolado; sem escrita hosted, mudança em Production, grants/RLS/Auth ou deployment manual. PR #4 continua Draft; o Preview da Vercel está limitado por quota.
## Checkpoint operacional — 2026-12-21
- Estado observado em `codex/sigs-pr4-ui-integration-20261221` / `38cfffcfdb7ffafc01f02a0b3247ebc17df2e2a2`: working tree sem alterações funcionais pendentes após revisão M03.
- DEV Supabase `ephujmowttoqckmlizpm`: Auth e REST respondem; `disable_signup=false`; zero tabelas públicas de negócio e cinco migrations remotas. Advisor reporta proteção contra senhas vazadas desabilitada. Nenhum dado de negócio consultado/escrito.
- `db push --dry-run` continua sem conseguir inicializar login de banco (403); nenhuma migration aplicada. Ambiente local sem Docker, Supabase CLI ou psql detectáveis, portanto validação de stack depende de CI ou ferramenta instalada.
- M07: candidata local de GET lista/histórico implementada com DTO de metadados, validação AAL2 e grants aprovados por unidade; 49/49 testes focados, TypeScript e diff-check passaram. Migration pgTAP (18 assertions) está escrita, mas sem execução local; não aplicada em DEV.
- `/api/ready` exige Auth seguro e signup desligado; 15/15 testes focados aprovados. Alteração de signup no DEV aguarda confirmação específica do solicitante.
- Squads deste checkpoint: 3 frentes delegadas/realizadas (M03, M07 API, M07 contrato SQL), zero agentes ativos ao fechar; implementação integrada pelo agente principal. Não houve alteração em Production ou deployment.

## Checkpoint SIGS — M07/M09 local candidates — 2026-12-21
- GitHub development branch `codex/sigs-pr4-ui-integration-20261221` advanced to `b0965ab06d905b31626b3ef567a8027781caae1c` (`fed106f` M07 + `b0965ab` M09). Direct Git push returned 403, then the connected GitHub API published the exact reviewed trees; remote compare shows only the intended 12 M07 and 3 M09/status files changed.
- M07 list/history API + UI + metadata-only candidate migration: 49/49 focused tests, TypeScript and diff-check PASS. pgTAP 18 assertions authored but not run; CI did not start from branch push, and nothing was applied to DEV/Production.
- M09 candidate rejects malformed/non-UTC timestamps and requires end > start: 13/13 focused tests, TypeScript, Biome and diff-check PASS. No API/persistence added; approved model and transitions remain gates.
- M08 remains gated by canonical handoff fields/states and permissions; no speculative contract added. Two other delegated module reviews found no independent safe change; zero active agents at checkpoint closure.
- GitHub Actions query returned no push-triggered run. Next: obtain isolated CI evidence for M07 pgTAP, then continue one independently executable vertical slice; keep hosted access closed pending institutional gates.

## CI M07/M09 — 2026-12-21
- PR #5 (draft) CI #50731412369 identified that the authenticated EXECUTE grant on the M07 RPCs violated `public_default_privileges.test.sql`; the grant was removed.
- CI #50731856653 passed the isolated database suite: 39 files / 814 assertions, including M07 read-history pgTAP. Overall CI failed only because the local preflight bundle rejected the new migration as unlisted.
- CI #50732733956 passed all checks: application; isolated DB suite 39 files/814 assertions including M07 pgTAP; local mixed-history preflight with 57 versions and M08 excluded; secret scanning; both Vercel preview statuses. The candidate migration remains local-only in this preflight; no hosted DEV/Production change or merge occurred.
