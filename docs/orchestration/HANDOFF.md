## Checkpoint — 2026-12-15 05:33 UTC

- PR #4 continua Draft, head 90dfe5994a1e547a6672e9cec6051693f20f4f96, 56 arquivos alterados; main permanece em 9c9dbf9.
- Smoke HTTP do Preview: 37/37 rotas M01–M37 responderam 200 e mostraram aviso de dados fictícios. Isso valida resposta das páginas, não todas as interações.
- Corrigido título/descrição por módulo. Build local gerou metadata correta em 37/37; Preview READY do commit 7297cdb confirmou M01 e M05 com títulos próprios.
- CI #137: aplicação e Gitleaks PASS; banco falhou ao iniciar Supabase local. Docker disponível, saída sanitizada unclassified, sem serviços Supabase reconhecidos; migrations, pgTAP, Auth/MFA e corridas não executaram.
- Workflow limita push a main e mantém validação de PR; uma única execução (#137) foi observada para o commit.
- Deployment do head 90dfe599 foi bloqueado pelo limite diário da Vercel (>100 deployments/dia). Preview pronto anterior permanece em 7297cdb; Production, Supabase hospedado e main não foram alterados.
- Agentes: 0 subagentes ativos neste turno. A onda anterior revisou M01–M37 (37/37 concluídos).

# Handoff — front-end M01–M37 — 2026-12-15T01:10:00Z

- Um componente demonstrativo dedicado por módulo foi integrado às rotas `/prototype/m01`–`/prototype/m37`; M05 usa o fluxo separado de recepção. Dados fictícios, sem API, persistência ou operação institucional.
- Publicado no Draft PR #2: `10640451f70670c6f7b0497dfc833165a07dbe30`; árvore remota confere com a árvore local do código. CI #109 concluiu: aplicação e Gitleaks SUCCESS; Supabase falhou no startup (unclassified). Preview está READY, protegido.
- Verificações: 1157 Vitest, 44 focados, 33 Node, Biome em 40 arquivos, typecheck e build Webpack com 69 rotas passaram.
- CI #109 no checkpoint publicado: aplicação e Gitleaks SUCCESS; Supabase local falhou no startup (Docker disponível; unclassified), então migrations/pgTAP/Auth/MFA/corridas não executaram.
- Próximo: acompanhar CI #109 e Preview, depois retomar integração backend e readiness DEV. Nenhum acesso institucional, Supabase hospedado, `main` ou Production foi alterado.

## Handoff — Aceleração 09, checkpoint local — 2026-12-14T18:34:21Z

- PR #2 permanece Draft no head remoto `fba5e72`; mudanças novas estão locais e ainda não publicadas.
- Local: 1.074/1.074 Vitest, 31/31 testes Node, Biome 208 arquivos, typecheck e integridade 16/16 passaram. `next build --webpack` passou; Turbopack local falhou por junction externo de `node_modules`.
- CI remoto 49347560223: aplicação SUCCESS; Gitleaks encontrou três UUIDs sintéticos de pgTAP; banco falhou no startup Supabase com categoria `unclassified`. SQL/Auth/MFA/corridas ficaram sem execução.
- Entregas locais: relatório Gitleaks sanitizado; allowlist de fingerprints exatos para os falsos positivos históricos; workflow M03 extrai e mascara senha somente do Supabase local; testes/candidatos de 17 módulos. Um responsável por cada M01–M37 concluiu o relatório; 0 ativos, pico simultâneo indisponível.
- Próximo: revisar e publicar checkpoint com comparação de bytes/OID/hash e avanço sem force push; atualizar o PR e Notion; aguardar CI completo. Não fechar bloqueio SQL antes da execução.
- Módulos e gates institucionais não foram homologados. Sem migrations hospedadas, grants/RLS, acesso institucional, `main` ou Production.

## Handoff atualizado — 2026-12-14T15:15:58Z

- Commit de código sincronizado no Draft PR #1: 19866368f22d86760218f6a19daa8ab3b04a9f5a.
- CI #69 SUCCESS: aplicação/testes/lint, pgTAP/migrations, Auth/MFA, corrida 01B e Gitleaks. O teste 01j (22 assertions) permanece íntegro.
- F01–F08: UI em prévia; envio bloqueado e teste parametrizado dos oito formulários. Vitest focal 20/20 e Biome PASS; CI #69 aprovou.
- Limitação funcional: campos centrais ainda não são coletados/persistidos no fluxo dos formulários; requer autorização e integração auditável. Busca e presença seguem fluxos separados.
- Snapshot multiagente: três subagentes simultâneos nesta onda; zero ativos. Capacidade máxima 100 anunciada, não testada.
- PR permanece Draft. Sem migrações hospedadas, grants, alterações em main, acesso institucional ou Production.

## Handoff — 2026-12-14T14:44:13Z

- Checkpoint de código publicado: dbccd01a554d761a09e5ee67a980c8a35beb2d52, criado às 14:40:33Z; PR #1 Draft, main intacta.
- CI #61 / 49311826378 SUCCESS: 691 assertions pgTAP em 32 arquivos; aplicação, Gitleaks e testes de banco passaram.
- CI #60 / 49311809165 SUCCESS no evento push do mesmo commit.
- #57 foi falha de expectativas/fixtures; #59 foi blob 01x truncado. Corrigido e confirmado no #61; nenhum CI pendente neste checkpoint.
- F01–F08 ainda sem persistência integral de PII; escrita M03 e RBAC/RLS seguem bloqueados até homologação; protocolo legível é candidato.
- Sem mudanças em Supabase hospedado, main ou Production.

## Handoff — 2026-12-14T14:29:31Z

- Branch Draft PR #1: HEAD remoto de código 974839849450f75132c5370975b38aa321eb1421; main 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a intacta.
- CI atual: run ID 49307635485 (#57) FAILURE às 14:21:38Z; app e Gitleaks SUCCESS; pgTAP FAILURE em 01h/01i/01r/01x.
- Correções locais test-only: 01h/01i esperam os 11 campos do schema; 01r usa CEP sintético 12345678; 01x define claim JWT antes da criação da unidade. Planos e controles preservados.
- Próximo passo: publicar somente diff revisado e aguardar CI integral. pgTAP indisponível localmente (CLI/Docker ausentes).
- CI #55 SUCCESS em 232be5c é evidência histórica, incluindo 01j 22 assertions.
- Nenhuma migration hospedada, concessão, merge ou mudança de Production.

# Handoff SIGS

Atualizado: 2026-12-14T13:46:14Z.

- Draft PR #1, último código 232be5c; ledgers [skip ci] no HEAD f696661.
- CI #55 SUCCESS em migrations/pgTAP (01r 32 assertions), aplicação, Auth/MFA/recuperação, corrida 01B e Gitleaks.
- #53 também SUCCESS; #49 falha de EOF lint foi corrigida.
- 01j 22 assertions confirmadas em CI #45/#53/#55; auditoria/rollback preservados.
- Quatro subagentes trabalharam em paralelo no pico observado; todos concluíram, zero ativos.
- M03 schema candidata valida CPF checksum; API/grants permanecem fechados.
- F01–F08 ainda sem persistência operacional PII até homologação. M08 403; protocolo não homologado.
- Readiness DEV último 503 não revalidado. Nenhuma migration hospedada, acesso institucional, alteração de main ou Production.
## Handoff — verificação local do checkpoint — 2026-12-14T18:49:43Z

- Candidato `ae40bb3` pronto para sincronização no Draft PR #2; remoto confirmado antes da publicação: `fba5e72`.
- Testes locais: Vitest 1074/1074, Node 31/31, Biome 208, typecheck, integridade 16/16 e build Webpack PASS.
- Revisão de CI e higiene sem achados bloqueantes. SQL/pgTAP e corrida Supabase continuam sem validação porque o runtime local não está instalado; aguardar o novo CI.
- Nenhum merge, mudança em main, migration hospedada, acesso institucional ou Production.
## Handoff — CI #79 — 2026-12-14T19:03:15Z

- CI #79 no commit `ad49a0a6`: aplicação e Gitleaks passaram; Supabase local falhou no startup com categoria `unclassified`. Nenhuma migration, pgTAP, Auth/MFA ou corrida rodou.
- Alteração diagnóstica local: `supabase --debug` com log privado em arquivo temporário e saída por allowlist; o teste de rastreabilidade passou 49/49. Ainda não publicado.
- Próximo passo: validar a instrumentação em novo CI; corrigir somente com base na assinatura identificada.

## Checkpoint de integração — 2026-12-15

- Branch local codex/op-sigs-integration-2026-12-15; commits 8b42a76, 8b04fe1, ed7ee4d, 8fc2aa1 e 1223bbe. PR #4 remoto permanece em d896124; alterações locais ainda não publicadas.
- M03→M05: deep link envia somente UUIDs; recepção valida e consulta a unidade por GET autorizado; nenhum POST/check-in automático. Teste cruzado focal 25/25.
- Local: 1271 Vitest/132 arquivos e 39 Node passaram; Biome 334 arquivos, TypeScript, build Webpack/69 rotas e diff-check passaram.
- O teste pgTAP M03–M07 está no branch, sem execução: CI #139 falhou no startup Supabase, classificação unclassified.
- 37/37 rotas continuam demonstrações; persistência operacional DEV comprovada 0/37. Sem migration/grant/policy hospedada, main ou Production alteradas.
- Telemetria: 38% usado em 5h e 21% semanal; restante de tokens indisponível. Cinco subagentes concluídos; pico simultâneo observado três.
- Próximo: publicar checkpoint fast-forward; validar hipótese do CI e executar pgTAP. Jornada DEV depende de schema/roles e gates institucionais autorizados.

## Teste de hipótese do CI — 2026-12-15
- Diff 070f307..HEAD mostrou que a combinação CLI/config mudou no commit 5e5e2f7 após o CI #73 aprovado.
- Alteração candidata local: CLI 3.5.0 + experimental.stack=true, combinação do checkpoint verde. Diagnóstico sanitizado permanece ativo.
- Resultado pendente: PR #4 e o único CI gerado pelo checkpoint consolidado.

## Checkpoint de integridade e CI — 2026-12-15 08:32Z
- A publicação inicial 6be1c35 truncou dois JSON; o fast-forward 411adbd os restaurou. A árvore local e remota foi verificada idêntica: 433c1186568455a3e3a99964a5b80c63e3f0e3d8.
- CI #141: aplicação e Gitleaks SUCCESS; Supabase local FAILURE antes de migrations. CLI 3.5.0 e Docker disponível; resumo sanitized: 4.271 bytes, UTF-8 válido, categoria unclassified, zero containers. Retorno à combinação CLI/config do último CI verde não resolveu; causa segue desconhecida. Sem pgTAP, Auth/MFA ou teste de corrida.
- Recurso de diagnóstico seguro: expandir taxonomia a partir de assinatura concreta, sem imprimir linhas brutas. Evitar nova repetição de CLI/config sem hipótese nova.
## Verificação DEV — 2026-12-15 08:34Z
- Consulta somente leitura ao Supabase `ephujmowttoqckmlizpm`: cinco migrations hospedadas e zero tabelas no schema público. Nenhuma migração, dado, grant ou policy foi alterado.
- Consequência: APIs M01–M07 existentes ainda não podem demonstrar persistência real neste DEV; o CI local Supabase também não iniciou. Manter a jornada E2E bloqueada até recuperar o CI/schema autorizado, sem inventar grants nem regras institucionais.
- Checkpoint M07 — 2026-12-15 08:55Z: prévia interna permite alternar F01–F08 e visualizar rótulos; não coleta conteúdo, não persiste nem envia solicitação. Botão de envio permanece bloqueado até autorização institucional.
- Testes após a alteração: 1274 Vitest em 132 arquivos; Node 39/39; Biome, TypeScript, build Webpack (69 rotas) e `git diff --check` aprovados. Primeiro typecheck concorrente com build falhou por `.next/types` em regeneração; repetição sequencial passou.
- Continuar integração M01–M11 sem declarar persistência real. DEV continua sem tabelas públicas operacionais e com signup público habilitado; CI #141 segue falhando antes das migrations.
## M02 UI denial handling — 2026-12-15 09:30Z
- POST/PATCH association requests now clear the cached panel, selected department and stale actions on 401/403; show a denial notice. APIs/RPCs, grants, policies and persistence behavior are unchanged.
- Focused test: 14/14; Biome and diff-check PASS. Local commit 19e03ad awaits integration.
## M03 race-test cleanup — 2026-12-15 09:38Z
- Corrigido localmente o cleanup do teste de duas sessões: eventos de auditoria ficam intactos; somente fixtures sintéticos de domínio/Auth são removidos. O teste verifica evento append-only de unidade e evento único de alteração de perfil.
- `bash -n` e `git diff --check` passaram. Não há Supabase CLI/psql/Docker locais; runtime aguarda CI com startup funcional.

## CI #151 — validação integrada local — 2026-12-15 10:22Z
- Aplicação, Gitleaks, Supabase isolado, verificação REST, migrations/seed, pgTAP, Auth/MFA/recovery E2E e corridas M01/M03: SUCCESS em [CI #151](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49516132244).
- A jornada candidata M03–M07 e concorrência M03 estão tecnicamente verificadas no CI local. Isso não demonstra persistência hosted: inventário DEV read-only segue com 5 migrations e 0 tabelas operacionais públicas; Production inalterada.
- Causa da falha de startup anterior segue desconhecida, embora #148–#151 tenham iniciado o stack; só reabrir diagnóstico se houver nova falha. Configuração de proteção de senha vazada permanece pendente; nenhum ajuste hosted foi feito.


## M05 privacy-safe reception search — 2026-12-15 21:04Z
- CPF/telefone deixaram de aparecer no seletor da recepção enquanto D00 não aprova esses modos; busca por nome e ID interno permanece disponível. O texto da tela comunica a restrição. Rota/API não foi alterada e mantém bloqueio de servidor.
- Verificações locais: ReceptionDesk 26/26, Biome nos dois arquivos, TypeScript e `git diff --check` PASS. CI remoto pendente de publicação.
- Nenhum dado hosted/permission foi alterado. Próximo: publicar no PR autorizado, observar CI e manter pesquisa restrita até aprovação institucional.

## Ponte M05→M06 — 2026-12-15 21:21Z
- Após check-in M05 bem-sucedido, a recepção apresenta link manual para a fila M06 com o UUID do beneficiário. O GET de detalhe unit-scoped revalida o beneficiário antes de preselecioná-lo; link inválido, resposta negada ou payload malformado falham fechados. Não há POST automático para criar entrada na fila.
- Commits locais: `56d05c0` (M06 prefill), `e5ad5f0` (link pós-check-in M05) e `980cd81` (tipagem de teste). Publicação/CI remoto pendentes.
- Verificação local: 41 testes focados M05/M06, Vitest 1283/1283, Node 39/39, Biome em cinco arquivos, TypeScript e `git diff --check` PASS.
- Squads: 1 subagente concluído, 0 ativos, pico simultâneo observado 1. Telemetria Codex: 4% da janela de 5h e 26% semanal usados no snapshot 21:21Z.
- Supabase DEV e Production não foram alterados. A ponte é candidata e não prova persistência operacional hosted nem homologação institucional.
- Próximo passo: publicar o checkpoint no PR #4 sem force-push; observar CI e continuar o núcleo M01–M11 em worktree isolada, respeitando os gates de hosted DEV.

## Jornada manual M03→M05→M06 — checkpoint local 2026-12-15 21:33Z
- Cadastro M03 oferece CTA à recepção somente quando o POST autorizado retorna `ok: true` e UUID válido. A rota M05 revalida o UUID por GET; check-in exige ação explícita.
- Correções M06: `beneficiaryId` inválido ou duplicado agora produz aviso na página real; GET tardio não substitui a seleção ou digitação manual.
- Commits locais após o checkpoint remoto: `76b5f59` (M03→M05), `99c656c` (M06 UX). Verificação combinada: focados M03/M05/M06 65/65; Vitest 1288/1288 em 132 arquivos; Biome (7 arquivos), TypeScript e diff-check PASS.
- CI #154 passou nos três jobs para o checkpoint anterior M05→M06. Estes novos incrementos locais ainda não foram publicados nem executados em CI remoto.
- Squads nesta onda: três subagentes concluídos, zero ativos, pico simultâneo observado dois. Telemetria às 21:33Z: 7% usado em 5h (renova 02:00:08Z) e 26% semanal (renova 22/12 00:33:26Z); sem ritmo observado, orçamento recomenda onda conservadora.
- Próximo passo: incorporar estes três arquivos de UI/testes e atualizar checkpoint em um único commit remoto; aguardar CI. Persistência hosted permanece 0/37, sem migrations/grants/policies ou dados reais alterados.

## Preparação segura do RPC de criação M03 — 2026-12-15 22:03Z
- O endpoint M03 deixou de inserir diretamente em `public.beneficiaries` e agora chama `public.sigs_beneficiary_create` com apenas unidade, nome e nome social; ID precisa ser UUID retornado pelo banco, erros falham fechados.
- A migration `20261215060000_m03_beneficiary_create_rpc_candidate.sql` cria helper/RPC atômicos com `SECURITY DEFINER`, `search_path=''`, AAL2, unidade ativa, assignment ativa e permissão exata unit-scoped aprovada; ator é derivado do JWT. Nenhum dado adicional ou evento ad hoc de auditoria é criado.
- Todos os privilégios de execução da função são revogados de PUBLIC, anon, authenticated e service_role; tabela segue com RLS FORCE, sem policy e sem grants. Isso prepara a implementação e mantém a persistência API indisponível até a homologação institucional.
- pgTAP `02_m03_beneficiary_create_rpc_candidate.test.sql` confirma `current_user='postgres'`, sucesso owner-run com claims sintéticos, nega AAL1, permissão ausente, outra unidade, entrada inválida e assignment encerrada; verifica grants e EXECUTE revogados. Não executável localmente: Supabase CLI/Docker ausentes.
- Validações locais da API: 54/54; TypeScript, Biome, diff-check e JSON da orquestração PASS. Commit local: `0032ce9` + `98fc1e5`; ainda não publicado. CI #155 segue verde para o checkpoint anterior, não para esta migration.
- Revisão independente não encontrou falha severa. Observação confirmada: teste da rota usa RPC mockado e não comprova PostgREST; pgTAP/CI necessário para validar a migration. E2E browser com usuário autenticado continua impossibilitado por desenho até a decisão sobre privilégios/autorizações.
- E2E agente concluiu sem alterações: teste `01z` é owner-run e deixa API roles sem grants/RPC EXECUTE; localmente também não há Supabase CLI/Docker. DEV hosted continua ACTIVE_HEALTHY com zero tabelas públicas; nenhuma mudança hosted ou Production.
- Recursos às 22:03Z: 12% usado na janela de 5h (88% restante, reset 02:00:08Z) e 27% semanal (73% restante, reset 22/12 00:33:26Z); sem ritmo observado, calculadora recomenda onda conservadora. Três agentes concluídos, zero ativos, pico dois.
- Espaço em disco: cache npm de 10 GB preservado em `E:\Temp\npm-cache-moved-20261215`, com junction no caminho original; worktree RPC usa dependências existentes. Não foram apagados arquivos-fonte ou históricos.
- Próximo: publicar em fast-forward o checkpoint consolidado, aguardar CI para migrations/pgTAP e manter M03 API fechada até autorização institucional.

## M07 submission candidate — CI #159 — 2026-12-15 23:00Z
- M07 agora tem formulário explícito, rota POST com same-origin, AAL2 e RBAC por unidade, e RPC de banco atômica com checagens próprias de unidade, atribuição, permissão e beneficiário. `EXECUTE` permanece revogado para papéis API; nenhuma policy/grant foi aberta.
- M06 oferece link manual para M07 apenas após seleção de beneficiário retornado no escopo autorizado; a página aceita um único UUID válido e pré-preenche sem POST automático.
- CI #158 identificou fixtures antigos que não satisfaziam o novo guard de escopo. Corrigidos sem enfraquecer o guard; CI #159 passou aplicação, migrations/seed, pgTAP, Auth/MFA/recovery, corridas e Gitleaks: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49668721514.
- Validação local: 52/52 testes focados, TypeScript, Biome e `git diff --check` PASS. Árvore remota comparada com a local.
- PR #4 segue Draft. DEV hosted e Production não foram alterados; último inventário DEV somente leitura registrado: 5 migrations, 0 tabelas públicas operacionais. A jornada de persistência hosted permanece pendente de homologação institucional.
- Orquestração: 3 subagentes concluídos, 0 ativos, pico observado 2 simultâneos (3 agentes contando o orquestrador). Limites de cinco horas/semanal não foram expostos nesta etapa; última medição ficou stale e não foi projetada.
- Próxima prioridade executável: atualizar checkpoint/descrição do PR, depois selecionar próxima fatia vertical liberada; manter M08 e escritas hosted fechadas até decisão institucional.
- O checkpoint de orquestração `47708c1` também passou no CI #160: aplicação, migrations/seed, pgTAP, Auth/MFA/recovery, corridas e Gitleaks SUCCESS. PR #4 permanece Draft.


## CI #182 e continuação — 2026-12-17 03:39Z

- Head PR #4 `67cac26227ffc11cad30ef6bb6313b57c24f421e`, tree `52473a5e0b9e8764c9c2012e628a647ac2ffe073`: CI #182 SUCCESS nos três jobs — aplicação, Supabase local isolado (migrations/seed, pgTAP, Auth/MFA/recovery e corridas) e Gitleaks.
- O kit de autonomia já estava instalado: `AGENTS.md` preserva a seção Next.js e contém o bloco SIGS; `OPERATING_PLAYBOOK.md` e `sigs_budget.py` coincidem byte a byte com os arquivos fornecidos. Os cinco JSONs de orquestração validam.
- Revisões focadas M05 e M06 não reproduziram bugs; M05 já descarta respostas obsoletas ao trocar a visão, e o M06 focal passou 19/19. Nenhuma mudança de código foi necessária nesta checagem.
- PR atualizado, ainda Draft. Persistência hosted permanece 0/37; nenhuma escrita em DEV hospedado, Production, permissões ou deployment. Telemetria 5h/semanal indisponível; onda conservadora (2 subagentes simultâneos, 3 incluindo o orquestrador).
- Próximo passo: continuar somente em tarefa READY independente; escrita operacional hospedada segue condicionada aos gates institucionais registrados.


## M05 trigger RBAC hardening — CI #186 — 2026-12-17

- Os triggers de visita e evento agora chamam `sigs_assert_reception_visit_manager`, repetindo AAL2, assignment ativa e permissão aprovada por unidade. RLS FORCE, zero policies, grants revogados e RPCs fechadas permanecem.
- pgTAP: quatro novas negativas para ator sem assignment e assignment sem permissão; `plan(28)` conferido com 28 assertions. CI #186 passou aplicação, migrations/seed, pgTAP, Auth/MFA/recovery, corridas e Gitleaks.
- Revisão independente sem achados; `git diff --check` PASS. A mudança candidata está no PR #4; não houve escrita hospedada, produção ou deployment.
- Persistência hosted continua 0/37; aprovação institucional segue pendente.

## M06 trigger authorization hardening — CI #190 — 2026-12-17 04:27Z

- Case, passage, and event SECURITY DEFINER triggers now repeat AAL2, active unit/department assignments, current approved role assignment, and approved `queue.entries.manage` + `beneficiary.identity.read` permissions. New passages also require an active exact service-department association; existing transitions retain their prior behavior.
- pgTAP adds checks for trigger-boundary guards and rejection of an unapproved role; plans match 18/18 and 53/53. An independent reviewer found and prompted the missing service association check; CI exposed and drove correction of the fixture's unapproved role and immutable-error ordering.
- CI #190 / run 49975645365 passed application, isolated Supabase migration/seed, all pgTAP, Auth/MFA/recovery, two-session races, and Gitleaks. `git diff --check` passed. CI #188 and #189 failed during this correction cycle; CI #190 is the final passing head.
- PR #4 remains Draft. RLS FORCE, zero policies, grants and RPC execution remain closed. No hosted DEV, Production, real-data, or deployment changes. Hosted operational persistence remains 0/37.
- One subagent reviewer was active (peak 1 simultaneous; 2 with the orchestrator); telemetry for 5h/weekly budgets is unavailable.
## M07 request trigger authorization hardening — CI #192 — 2026-12-17

- Request writes now require AAL2, active unit assignment, current approved role assignment, and both approved unit-scoped `requests.records.manage` and `beneficiary.identity.read` permissions. The trigger preserves same-unit beneficiary validation, server actor/time provenance, and starts requests only in `open`.
- Request updates/deletes are blocked until a workflow is approved. Event insertion accepts only the actor’s initial `created`/`open` event; event update/delete are blocked. RLS FORCE, zero policies, and table/RPC revocations remain in force.
- pgTAP adds checks for both trigger guards, direct request write denial without management permission, direct event denial without identity permission, and mutation denial; `plan(20)` matches 20 assertions.
- Independent review found no blocking issues. CI #192 / run 49977506173 passed application, isolated Supabase migrations/seed, all pgTAP, Auth/MFA/recovery, both PostgreSQL races, and Gitleaks.
- PR #4 remains Draft; no hosted DEV/Production changes or grants. Persistence remains 0/37. The M07 workflow remains a technical candidate pending institutional approval.
## M06/M07 authorization-row locking — CI #194 — 2026-12-17

- Replaced aggregate permission-count checks with separate exact permission probes that lock the approved role, matching active unit assignment, and permission row using `FOR SHARE`; concurrent revocation waits until the protected write finishes.
- pgTAP asserts each M06/M07 helper contains the locking clause. Plans remain 18/18, 53/53, and 20/20.
- Independent review confirmed non-STRICT `SELECT INTO` null behavior fails closed and each valid probe locks the authorizing rows.
- CI #194 / run 49979051480 passed application, isolated Supabase migrations/seed, pgTAP, Auth/MFA/recovery, both PostgreSQL races, and Gitleaks. PR #4 remains Draft with all API grants/RLS policies closed.
## M01 unit metadata RPC candidate — CI #199 — 2026-12-17 05:25Z

- `POST /api/units` delegates creation to a database RPC with AAL2 and application authorization; the database independently checks an approved institution-scoped role and exact permission under `FOR SHARE`, then inserts only unit name/code beneath the singleton organization. Existing audit trigger records actor and unit ID.
- Execution remains revoked for PUBLIC, `anon`, `authenticated`, and `service_role`; no role mapping, policy, table grant, or hosted schema change was made. The route cannot yet operate through the user client because RBAC table read privileges/policies remain closed; formal authority and field allowlist are also pending.
- API tests 26/26, Biome and TypeScript passed. CI #199 / run 49983068031 passed application, migrations/seed, all pgTAP (M01 14/14), Auth/MFA/recovery, concurrency checks, and Gitleaks. Independent security review found no authorization bypass. The pgTAP description now accurately says RLS enabled (not FORCE RLS) on `units`.
- PR #4 remains Draft. Hosted operational persistence remains 0/37; Production unchanged. An independent reviewer was used (peak one subagent, two agents including the orchestrator). Five-hour and weekly usage telemetry was unavailable in this turn.

## Interações M01/M11 — validação local — 2026-12-17 05:33Z

- M01 remove a segunda região `role=status` que repetia o anúncio de sucesso; a regressão garante uma única mensagem para tecnologia assistiva.
- M11 agora limpa a seleção e o anúncio `aria-live` de detalhes obsoletos quando filtros mudam ou a semana demonstrativa é reiniciada.
- Testes focados combinados: 30/30; Biome nos quatro arquivos e `git diff --check` passaram. CI #201 ainda pendente para o checkpoint com essas mudanças.
- M04 foi revisado sem falha reproduzível (1 teste e Biome passaram; sem edição). Três subagentes atuaram em paralelo no pico (quatro agentes incluindo o principal). Nenhuma rota, migration, permissão ou ambiente hosted foi alterado por estas correções de UI.

## Validação UI M01/M11 — CI #201 — 2026-12-17 05:37Z

- CI #201 / run 49984800952 passou nos três jobs: aplicação (incluindo build), migrations/seed + pgTAP + Auth/MFA/recovery + corridas M01/M03, e Gitleaks.
- Os testes focados de M01/M11 passaram 30/30; Biome e diff-check passaram. A fila tem 65 tarefas; não há tarefa READY e 10 permanecem bloqueadas por gates documentados.
- O PR #4 continua Draft. Persistência hospedada continua 0/37; sem migration hosted, grants, policies, dados reais, Production ou deployment.

## Estado consolidado — CI #202 — 2026-12-17 05:42Z

- Último código validado: M01/M11 em CI #201; registro documental mais recente CI #202. PR #4 Draft no head `cc3c259e459e0a1193d73b675ec8c5b792ae6f59`.
- Fila: 65 tarefas; 0 READY; 10 BLOCKED. O próximo avanço operacional depende de decisão institucional para o caminho RBAC e a autoridade/allowlist de M01; consulta DEV mais recente continua sendo somente leitura de 15/12 e não foi repetida nesta rodada.
- Agentes neste ciclo: 4 subagentes distintos concluídos, pico simultâneo 3 (4 incluindo o orquestrador); telemetria atual de cotas de 5h/semanal indisponível.

## Checkpoint — UI acessível e instalação limpa — 2026-12-17 06:20Z

- PR #4 confirmado aberto em Draft no head `e838cde`, base `2ae3660`; a ref local estava stale e divergiu do histórico remoto. O candidato foi recriado em worktree separada diretamente sobre `e838cde`; a árvore divergente antiga foi preservada.
- M08 agora move o foco ao abrir detalhes e devolve ao acionador ao fechar; M17 permite limpar busca e filtro no estado vazio. Somente demonstrações sintéticas, sem API ou persistência. Dependência direta de teste `@supabase/auth-js@2.119.2` registrada em `package.json` e `package-lock.json`, alinhada à versão já usada pelo SDK.
- npm install, `npm run typecheck`, Biome (5 arquivos), `git diff --check` e Vitest completo: **1337/1337 em 133 arquivos**. O typecheck da worktree limpa revelou a dependência implícita e passou após declarar a dependência direta.
- Dev Supabase consultado read-only: `ACTIVE_HEALTHY`, 0 tabelas públicas; hosted persistence 0/37. Nenhuma migration/grant hospedada, Production ou deploy alterado.
- Três subagentes somente leitura concluídos; pico três simultâneos. Limites de 5h/semanal não expostos pelo runtime.
- O candidato local ainda aguarda commit, push fast-forward e CI. CI #203 valida somente o checkpoint anterior `e838cde`; não atribuir esse resultado ao código atual.


## Handoff M07 concorrência — CI #206 — 2026-12-17T06:51:00Z

- M07 serializa o primeiro evento com `FOR UPDATE`; CI #205 passou migrations/seed e pgTAP com plano 21/21.
- O teste novo de duas sessões passou no CI #206: a primeira inserção confirmou; a duplicata concorrente foi rejeitada pelo guard; exatamente um evento persistiu no Supabase local descartável. Aplicação, Auth/MFA, corridas M01/M03 e Gitleaks também passaram.
- PR #4 Draft head `20fe310873d23575675b3ca1940dd0088fe91f2c`; tree `2cf2d4e8f0eedf8926b83051414f04a22e6eb143` validado. Persistência hosted permanece 0/37; nenhum hosted/Production, grant, policy ou deployment manual alterado.
- Próxima tarefa: seguir para outro incremento autorizado do núcleo. Aplicação hosted de migrations continua bloqueada pela decisão de escopo e pelo drift; não habilitar grants/RLS.


## Handoff — reconciliação de worktrees e DEV — 2026-12-17T07:06:00Z

- PR #4 Draft head `2e67658d76a9e3e0b73f5f09331ef896a0cb1e38`; CI #207 SUCCESS. M01/M08/M11/M17 alterados em worktrees antigas já estão no PR por igualdade de blobs; M07 alternativa antiga é menos completa e foi preservada sem port.
- Supabase DEV read-only: ACTIVE_HEALTHY, 5 migrations, 0 public tables e 1 private table; sem advisory crítico e com warning de leaked-password protection desligada. Nenhum write ou ajuste Auth.
- CI startup antigo não reproduziu nos #205–#207; tarefa marcada BLOCKED para evitar busca especulativa e reabrir somente diante de falha nova. SIGS-CORE-DEV-E2E segue bloqueado pela exigência específica de aprovação de migrations hospedadas e caminho RBAC fechado.
- Próximo: continuar incremento local seguro do M01–M11 ou resolver gate institucional quando houver autorização específica. Preservar todos os worktrees e nenhum acesso Production.

## M02 teclado e leitura M07 fechada — validação local — 2026-12-17 07:20Z

- M02 agora opera as quatro abas pelas setas esquerda/direita, com foco circular, `aria-selected`/`tabIndex` sincronizados e limpeza do aviso antigo. Teste focal M02 5/5.
- M07 ganhou teste para UUID/query inválidos (400 antes da autorização) e detalhe válido sem permissão (403, sem leitura no banco nem exposição do registro). A rota e as permissões permaneceram inalteradas; teste 4/4.
- Vitest combinado 9/9, typecheck, Biome nos arquivos alterados e `git diff --check` PASS. CI #208 passou no checkpoint anterior; CI do novo checkpoint ainda pendente.
- Registros de módulo, fila, estado, métricas, agentes e handoff atualizados preservando os snapshots anteriores. Nenhuma escrita Supabase hosted, migration, grant/RLS, Auth, Production ou deployment manual.

## CI #209 — teclado M02 e contrato fechado M07 — 2026-12-17T07:33:51Z

- O checkpoint local foi aplicado sobre a árvore remota exata de `a10c287`; os nove blobs conferiram e o tree publicado corresponde ao local (`9970c8071aebe9ce52973bc513514be2ba08961a`). PR #4 avançou por fast-forward para `a73ae43fd0c7256c8c1a33ad402b687d239cf768`; permanece Draft.
- CI #209 / run `50001113311` passou nos três jobs: aplicação, Supabase local com migrations/pgTAP e Gitleaks. O resultado cobre o candidato local; não comprova persistência hosted.
- M02 teclado: 5/5; M07 detalhe fail-closed: 4/4; combinado 9/9, typecheck, Biome e diff-check PASS. Tarefas `M02-KEYBOARD-TABS-001` e `M07-DETAIL-FAIL-CLOSED-TEST-001` concluídas no escopo técnico definido.
- Nenhuma alteração Supabase hosted, migration, grant/RLS, Auth, dado real, Production ou deployment manual. Persistência hosted continua 0/37. Telemetria 5h/semanal indisponível; três subagentes concluíram, pico observado 3 simultâneos (4 incluindo o orquestrador).


## Acessibilidade de teclado/ARIA — checkpoint `e4010eed` — 2026-12-17

- M01/M03/M08/M18/M19/M34 receberam correções focadas de acessibilidade e regressões. Vitest focal 26/26; TypeScript, Biome (12 arquivos) e diff-check passaram.
- Publicado em fast-forward no PR #4; tree `67fcc48babfab5386851ad3bcf514098105540e9` conferida. CI #211 (run `50004078263`) está em andamento.
- Sete subagentes concluíram; pico observado 4 simultâneos (5 com o orquestrador). Saldo das janelas 5h/semanal indisponível; orçamento conservador.
- Alteração somente em protótipos sintéticos; Supabase hosted e Production, grants/RLS e deployments inalterados.


## CI #212 — checkpoint combinado de acessibilidade — 2026-12-17

- CI #211 foi cancelado automaticamente quando o checkpoint documental mais novo substituiu o commit de código. O CI #212 no head `b5bb5317973bece268470f9b08757182dd0dbb5e` concluiu SUCCESS em aplicação, Supabase local isolado (startup, migrations/seed, pgTAP, Auth/MFA/recovery e corridas M01/M03/M07) e Gitleaks.
- Árvore publicada conferida: `0f702f50a097a7cb456765115b014e329567983e`. PR #4 segue aberto em Draft. Nenhum hosted DEV, Production, grant/RLS ou deployment foi alterado.


## Preflight DEV e correção de foco M12 — 2026-12-17

- CI #214 no commit f0e2d4d passou em aplicação/builds, Supabase local isolado (migrations/seed, pgTAP, Auth/MFA/recovery e corridas M01/M03/M07) e Gitleaks.
- O preflight scripts/supabase-dev-release/ foi publicado no PR #4 em fast-forward no commit c6736de. Ele produz um bundle com 56 migrations M01–M07, preserva as versões e exclui M08; faz cópia de arquivos apenas, sem conexão ou escrita no banco. 7/7 testes, Biome e diff-check passaram. CI #215/run 50008702434 passou nos três jobs.
- M12: o atalho para a área clínica agora transfere o foco à aba ativada. A regressão falhava antes e passou depois; M12 4/4, Biome, TypeScript e diff-check PASS. Continua protótipo sintético, sem persistência.
- M21–M25 revisados sem achado novo: testes focados 20/20, Biome, TypeScript e diff-check PASS.
- O checkpoint de execução registra 6 agentes distintos, pico de 4 subagentes simultâneos (5 incluindo orquestrador), nenhum ativo ao fechar a onda. Orçamento 5h/semanal indisponível; sizing conservador.
- A fila tem 67 tarefas e nenhuma READY; 11 BLOCKED por gates ou decisões pendentes. Supabase hospedado, grants/RLS, dados reais e Production inalterados.

## Preflight local de migrations SIGS — 2026-12-17T08:46Z

- Corrigido o bundle M01–M07: como `config.jsonc` referencia `seed.sql`, o gerador agora cria um arquivo exclusivamente com comentário e nunca copia o seed do repositório. Regressão com conteúdo sentinela: 8/8 testes passaram.
- Adicionado job CI isolado com Supabase CLI 3.5.0: confere as 56 migrations incluídas, confirma M08 excluída e executa `db reset` somente no stack local gerado; encerramento do stack é `always()`. YAML, Biome e diff-check passaram; job ainda pendente de CI.
- Alterações integradas localmente em `4c00c62` e `1f7db71`, sobre o head `90bada6`. Ainda não publicadas; PR/CI deverão ser atualizados após consolidação.
- Onda: 2 subagentes, pico 2 simultâneos (3 incluindo orquestrador), zero ativos ao concluir. Telemetria 5h/semanal indisponível.
- Sem escrita hosted, Production, dados reais, permissões ou deployment. A fila operacional e persistência hospedada permanecem inalteradas.

## Correções do CI #217 — 2026-12-17T08:53Z

- CI #217 / run `50013751158`: aplicação e Gitleaks, além do job principal de migrations/seed/pgTAP/Auth/MFA/corridas, foram observados com: application FAILURE somente no teste de contagem de checkouts fixados (a nova etapa adicionou o 4º); Gitleaks SUCCESS; banco principal SUCCESS; o job novo do bundle falhou ao iniciar porque `--frozen` exige `supabase/supabase.lock`.
- Corrigidos os dois pontos: o bundle copia `supabase.lock` e `config.jsonc` byte a byte, mantém `seed.sql` vazio gerado e exclui M08; teste focal do bundle 9/9. Expectativa de checkout atualizada; requisitos 49/49. Biome e diff-check PASS.
- Ajustes integrados localmente nos commits `ca8688b` e `bc63de0` sobre o checkpoint publicado `1d18cc3`. O novo CI ainda será disparado pela consolidação; a árvore atual não foi publicada neste registro.
- Onda: 3 agentes distintos concluídos, pico 2 simultâneos (3 incluindo o orquestrador), zero ativos. Telemetria 5h/semanal indisponível.
- Sem alteração hosted/Production, permissões, dados reais ou deploy manual. O check Vercel `amigosolidariosofc` informou limite de build diário, sem deployment manual criado.

## CI #218 — preflight local M01–M07 — 2026-12-17T08:58Z

- CI #218/run `50014860668` passou nos quatro jobs: aplicação, banco principal (migrations/seed/pgTAP/Auth/MFA/corridas), Gitleaks e preflight do bundle M01–M07.
- O novo preflight iniciou o Supabase local do runner, aplicou exatamente as 56 migrations do allowlist em suas versões originais e encerrou o stack; M08 foi excluída. O seed do bundle é somente comentário e não leva dados do repositório.
- O head validado do PR #4 é `f2ee205a0148d490fc8a0d4d8e0ed0fc131b9777`, tree `46bfba82d28441a9c7774524c079a82d677ad06f`; PR continua aberto em Draft.
- Checks Vercel Preview falharam pelo limite diário de builds, sem deployment manual. Sem alterações hosted/Production, permissões ou dados reais.

## M05/M06 busca e seleção — checkpoint CI #232 — 2026-12-17

- Head do PR #4: `25f85c184e25d2638cd33ffd71808139d096004d`, PR aberto em Draft.
- M05: ao editar a busca, resultados, seleção anterior e formulário dependente são limpos. Regressão falhava antes da correção. Recepção 34/34; Biome, TypeScript, diff-check e CI #232 SUCCESS.
- M06: resultados e seleção anteriores são limpos ao editar a busca. Testes focados 21/21; CI #231 SUCCESS.
- A atualização de fila, status dos módulos, estado, métricas e registro de agentes foi validada localmente e será publicada no próximo checkpoint consolidado.
- Dois subagentes read-only concluídos; pico 2 subagentes simultâneos (3 incluindo orquestrador), ativos 0. Uso observado: 5% da janela de 5h e 49% semanal; créditos zero.
- Nenhuma escrita hosted/Production, alteração de grants/RLS, dado real ou deploy manual. Não há tarefas READY; próximos passos de persistência/API seguem condicionados aos gates institucionais.

## M07 preview dos campos do formulário — 2026-12-17

- A tela interna agora mostra a lista de campos não restritos para o formulário selecionado; sinaliza a data gerada pelo servidor e omite RG, CPF e Cartão SUS. O preview usa as definições existentes, não copia dados do beneficiário e não muda o contrato de envio.
- O teste DOM do F04 confirma Psicologia, Profissional designado, data server-generated, ausência de campos restritos e ausência de POST; envio segue desabilitado sem ID válido. M07 focal 11/11; Biome, TypeScript e diff-check PASS.
- CI pendente do checkpoint consolidado. Nenhuma permissão, migration, Supabase hosted ou Production foi alterada.

## M07/M10/M37 incrementos funcionais — CI #235–#237 — 2026-12-17

- Head de código: 8bf80ac4ce8d3793f7f65b129a4552834bf7bc14; tree 3cb76d816ba6bcd9a53f47529ab107b57d1929e8; PR #4 permanece aberto em Draft.
- M07: a tela real mostra prévia dos campos permitidos do formulário e identifica a data gerada no servidor; focal 11/11. Sem prefill de beneficiário ou mudança do contrato de envio. CI #235 passou nos quatro jobs.
- M10: filtro sintético retorna a “Todas” quando a opção selecionada some após atualização dos registros; regressão reproduzida antes da correção; 6/6. CI #236 passou nos quatro jobs.
- M37: remove aria-controls obsoleto e relaciona apenas a linha selecionada ao painel existente; 5/5. A proposta funcional de M37 continua não aprovada. CI #237 passou nos quatro jobs.
- M11 revisado sem defeito novo reproduzível. Onda: 2 subagentes distintos, pico 2 simultâneos (3 incluindo orquestrador), ativos 0.
- Uso 11:35:57Z: cinco horas 12% consumido, semana 50%, créditos 0. Calculadora com reserva de 12 pp: limites lineares 19,221 pp/h (5h) e 0,349 pp/h (semana); taxa observada indisponível, recomendação conservadora, janela semanal mais restritiva.
- Preflight local da cadeia M01–M07 passou no CI #235–#237; nenhuma migration hosted, grant/RLS, dado real, Production ou deployment manual alterados. Persistência operacional hospedada segue 0/37 e jornada hospedada 0/1.

## M09 interaction and DEV migration preflight — CI #239 — 2026-12-17

- Head de código: 1a14a5caed35ce8313b90c87a376698d7b4b224d; tree 05379957c4bca87fd0433d3cf786e3add9aad1d9; PR #4 aberto em Draft.
- M09: ao alterar busca ou situação, a seleção do detalhe sintético é limpa. Regressão reproduzida antes da correção; Vitest focal 4/4, Biome, TypeScript e diff-check PASS. Nenhum DTO/API/migration/persistência ou regra de atendimento foi alterada.
- CI #239 (run 50046278422) SUCCESS nos quatro jobs: aplicação, banco local/migrations/pgTAP/Auth/MFA/corridas, preflight local de histórico M01–M07 e Gitleaks. CI #238 foi cancelado ao avançar o head; não é falha.
- Consulta Supabase DEV somente leitura: as cinco versões registradas no hosted-baseline continuam presentes; schema public tem zero tabelas.
- Bundle local temporário em C:\Users\User\AppData\Local\Temp\sigs-dev-preflight-pr4-20261217: 56 migrations versionadas, baseline 5/5 incluído, nenhuma ausente, M08 excluído, config/lock byte a byte e nenhum acesso ao banco pelo gerador. Regerar com scripts/supabase-dev-release/prepare-bundle.mjs. O bundle não autoriza aplicação hosted.
- Uso 11:53:04Z: 5h 14% usado (renova 15:33:12Z), semana 51% (renova 22/12 00:33:27Z), créditos 0. Reserva 12 pp; calculadora: 20,470 pp/h para a janela de 5h e 0,341 pp/h semanal; sem taxa observada, manter onda conservadora.
- Um subagente reutilizado; pico 1 simultâneo (2 com orquestrador), ativos 0. Nenhuma migration hosted, grant/RLS, dado real, Production ou deployment manual alterados. Persistência operacional hospedada permanece 0/37.


## M14/M20 synthetic accessibility checkpoints — CI #241–#242 — 2026-12-17T12:18:07Z

- M14 fix `fb0b5cf98daa6ca83b4e4614ef8eb162d50b2ed6` passed CI #241 / run `50048876168`, all four jobs.
- M20 fix `34e2a528c1782a1e614966eca5c3789e24715dae`, tree `cf1fb2fb6fcd2d02daa558f4d2421ef4c433230e`: the flow toggle emits `aria-controls` only while its list is mounted. Regression covered initial open, close, and reopen; Vitest 4/4, Biome, TypeScript, diff-check and independent review passed. CI #242 / run `50050006554` passed all four jobs, including isolated database/Auth/MFA and races.
- PR #4 remains Draft. No hosted Supabase migration, grant/RLS, Auth change, real data, Production or manual deployment. Preexisting local `docs/00-governanca/BACKLOG.md` remains untouched by this wave.
- Codex usage snapshot: 17% used in five-hour window (reset 15:33:12Z), 51% weekly (reset 22 Dec 00:33:26Z), credits 0. With reserve 12 pp and no observed burn rate, calculator recommends conservative waves; weekly window is the limiter.
- Agents: two distinct subagents completed sequentially; peak one simultaneous subagent (two agents including orchestrator), zero active at close.


## CI #243 and M07 preview coverage — 2026-12-18T08:01:25Z

- CI #243 / run `50051297273` SUCCESS nos quatro jobs: aplicação; banco isolado, migrations/pgTAP, Auth/MFA e corridas; preflight local M01–M07; Gitleaks. Validou o checkpoint documental `e0f576e`.
- Revisão M07 confirmou que o teste F04 já está no head e cobre Psicologia, Profissional designado, dados restritos, bloqueio sem UUID válido e ausência de POST. CI #242 validou esse código; nenhuma alteração duplicada.
- Três subagentes distintos concluíram sequencialmente, pico um subagente simultâneo (dois com orquestrador), zero ativos. Uso: 19% janela 5h, 52% semanal, créditos 0; calculadora com reserva 12pp recomenda onda conservadora, semana como limitador.
- PR #4 permanece Draft; sem alterações hosted, RBAC/RLS, dados reais, Production ou deployment.

## Checkpoint de retomada — auditoria e teste isolado — 2026-12-18T08:38Z

- Branch PR #4 `codex/sigs-login-demo-navigation-2026-12-15`, remoto em `95039f798e105eedafa4d234638ded6f4090b675`, Draft. Auditoria publicada em `docs/audit/`; CI #245 passou nos quatro jobs.
- DEV foi consultado somente leitura: 5 migrations, zero tabelas públicas, uma tabela privada sem linhas. Nenhuma escrita hosted/Production.
- WSL Supabase em projeto temporário isolado: migrations aplicadas e pgTAP 38/798 PASS; stack parado após o teste. O worktree Windows não abre diretamente no WSL por causa do ponteiro Git; use cópia temporária com project_id distinto para validações locais.
- A revisão das worktrees não encontrou patch funcional independente ainda não integrado; preservar os seis worktrees sujos e o `BACKLOG.md` local.
- Próximo caminho crítico: aguardar/reunir decisão institucional específica para schema/RBAC/EXECUTE hosted. Enquanto isso, escolher uma entrega funcional de outro módulo sem criar comportamento demonstrativo como se fosse operacional. Limites consultados às 08:38Z: 36% usado em 5h (renova 09:08Z), 7% semanal (renova 24/12 22:10Z), sem créditos; reserva 12pp torna a janela semanal limitante (~0,514 pp/h).

## Auditoria da fila BLOCKED — 2026-12-19 18:45 UTC

- Revisados individualmente os 11 itens BLOCKED do snapshot. Matriz de causa, dependências, responsáveis, solução e impacto está em `docs/orchestration/BLOCKERS.md`.
- Fila após triagem: 83 tarefas; 63 tecnicamente aceitas, 9 DONE, 0 TESTING, 1 INTEGRATION, 9 BLOCKED (8 originais + 1 identificado nesta execução), 1 BACKLOG condicional, 0 IN_PROGRESS e 0 READY. O `READY=0` é deliberado: a fatia M05 de browser está atribuída e o teste M06 aguarda integração; não há outra tarefa sem gate e sem duplicação identificada.
- M06 paginação: novo pgTAP, 10/10 aprovado em Supabase local descartável; sem escrita hosted. M05 M03→M05: E2E browser bloqueado por RLS forçada e ausência de policies/EXECUTE; sem alterações.
- CIs atuais passaram. Causa histórica da falha intermitente permanece desconhecida e isolada em `CI-SUPABASE-STARTUP-ROOT-CAUSE-001`.
- Maturidade SIGS 2.1/2.2 proposta/MVP permanece 35%; consulta DEV somente leitura: 5 migrations, 0 tabelas operacionais públicas, 1 privada vazia. Sem mudanças em DEV ou Production.
- Próximas decisões: D-02/D-03 (campos e RBAC), D-04 (lote e aplicação no DEV), D-08 (Auth/readiness) e designação de homologador/dono de dados. Até resposta, continuar somente execução local sintética e fail-closed.



## Handoff — 2026-12-19 19:19 UTC

- PR #4 permanece Draft. M23 recebeu navegação de abas acessível; Vitest focal 5/5, Biome e diff-check PASS; CI do checkpoint ainda pendente.
- Fila: nove bloqueios atuais detalhados individualmente; M23 está em INTEGRATION. M24 keyboard browser ficou READY como trabalho sintético independente.
- Maturidade não alterada: melhoria de acessibilidade não acrescenta API, persistência nem aceite operacional. Nenhuma escrita hosted, grant/RLS, DEV ou Production.


## Handoff — 2026-12-19 19:25 UTC

- M23 ARIA tabs: local focused tests 5/5; Biome and diff-check PASS.
- M24 browser test `test:e2e:prototype-keyboard`: Playwright Chromium confirms Enter→Lista and Space→Calendário, HTTP 200 without session and no `/api/` calls. Vitest M23/M24 10/10.
- Workflow installs Chromium and runs M24 before Supabase startup; CI pending. PR #4 remains Draft; no hosted DEV/Production or permission changes.
- Queue: 86 tasks, 9 BLOCKED described individually, 11 DONE, 2 INTEGRATION, 63 TECHNICALLY_ACCEPTED, 1 BACKLOG, 0 READY. Current ready work is exhausted; remaining operational paths depend on institutional gates or new evidence. Maturity unchanged.

## Handoff — CI #505304 — 2026-12-19 19:37 UTC

- CI #50530431853 PASS em 4/4 jobs. A aplicação passou testes/lint/typecheck e builds; E2E M24 passou antes do Supabase; stack local, migrations/seed, pgTAP, Auth/MFA/recovery e corridas passaram; Gitleaks e preflight DEV local passaram.
- PR #4 permanece Draft. Nenhuma alteração hosted/Production. Maturidade SIGS inalterada: os testes confirmam o candidato local, não o aceite operacional.
- Fila: nove bloqueios de produto/institucionais ou histórico sem falha atual; 12 tarefas DONE, 1 integração residual, zero READY comprovadas.

## Handoff — 2026-12-19 19:44 UTC

- M26 agora fecha os detalhes ao ativar novamente o exemplo selecionado; aria-pressed reflete o estado. Vitest focal 4/4 e Biome PASS em worktree isolada.
- Publicação integrada ao PR #4 Draft. CI do código M26 pendente; o checkpoint anterior #50530975155 passou os quatro jobs.
- M23/M24 já concluídos e M24 E2E está no CI antes do Supabase. Fila agora tem 87 tarefas; 9 BLOCKED, 2 INTEGRATION e 0 READY. Maturidade não muda: interação sintética sem API/persistência.
- Sem merge, escrita hospedada, alteração em Production ou permissão.

## 2026-12-19 20:06 UTC — Interfaces M28–M32
- CI #50532509084 passou nos quatro jobs; M28 marcado tecnicamente aceito.
- M29 corrige detalhe selecionado após atualização sob filtro; M30 mantém alvo ARIA estável; M32 corrige fallback quando o catálogo de telas muda.
- Vitest focado 17/17; Biome nos oito arquivos PASS; typecheck geral PASS; diff-check PASS.
- Código e fila consolidados no checkpoint atual; CI do novo commit pendente. Gates D-02/D-03/D-04 continuam sem aprovação formal; sem escrita hosted/Production.

## 2026-12-19 20:11 UTC — Consolidação M29–M34
- CI #50533851387 passou nos quatro jobs; M29/M30 tecnicamente aceitos e fila atualizada.
- M32 recebeu ajuste final para manter fallback, estado ARIA, destaque visual e painel coerentes quando a lista muda.
- M34 corrige o mesmo tipo de seleção inválida no recorte gerencial; seleção, ARIA e conteúdo continuam alinhados.
- Verificação local do lote: 23 testes focados PASS, Biome em 10 arquivos PASS, typecheck geral PASS, diff-check PASS. CI do checkpoint final pendente.
- Nenhuma alteração em persistência, permissões, Auth, DEV hospedado ou Production; D-02/D-03/D-04 seguem gate institucional pendente.

## 2026-12-19 20:19 UTC — Fluxos M15/M16 e onda paralela
- CI #50534391129 (run 276) passou nos quatro jobs para M29/M30/M32/M34; estes itens agora tecnicamente aceitos.
- M15 corrige etapa fora dos limites quando o fluxo muda; M16 corrige alternância de detalhes e referência ARIA. Vitest focado total 33/33 em M15/M16/M28/M29/M30/M32/M34; Biome 14 arquivos, typecheck e diff-check PASS.
- Onda com dois subagentes efetivos, pico simultâneo 2 (3 incluindo orquestrador); cinco correções de código entre M15/M16/M30/M32/M34. M19/M31/M33 sem falha reproduzível e sem alterações.
- Checkpoint atual inclui M15/M16 com CI pendente; fila 94 tarefas. Persistência DEV aguarda D-02/D-03/D-04; nenhuma escrita hosted/Production.


## Correção do CI M24 — 2026-12-19 20:44 UTC

- CI #50535221233 falhou no E2E M24: Enter foi enviado antes da hidratação do Next; os demais jobs passaram e o cleanup teve falha secundária porque a CLI Supabase não estava instalada.
- Patch: o E2E aguarda `networkidle`; cleanup verifica se a CLI existe antes de parar o stack.
- Evidência local: node check, Biome e diff-check PASS; Playwright manual com webpack reproduziu falha em DOMContentLoaded e sucesso após networkidle. O E2E autônomo com Turbopack segue impedido pelo junction de node_modules neste checkout.
- Correção em INTEGRATION até novo CI. Dois subagentes revisaram patch e esquema da fila; pico simultâneo 2 (3 contando o orquestrador).
- Sem mudanças em DEV hosted, Production, permissões ou dados reais.


## Checkpoint — 2026-12-19 20:48 UTC

- CI #278 (50536544975) passou em 4/4 jobs; E2E M24, aplicação, migrations/pgTAP, Auth/MFA, concorrência, secret scan e preflight DEV local passaram. M24 marcado DONE; M15/M16 tecnicamente aceitos pelo mesmo CI.
- Harness recebeu E2E de segurança: sessão AAL1 após cancelamento MFA recebe 403 no GET M05 e não gera escrita. Verifica somente a guarda AAL2, não atribuição de unidade. Node check, Biome e diff-check passaram.
- E2E local parou antes do browser porque o Supabase local não está ativo neste worktree; aguarda CI do checkpoint.
- Dois subagentes efetivos, pico 2 (3 incluindo orquestrador); revisão M03 sem regressão nova.
- Fila 96: 70 tecnicamente aceitas, 14 DONE, 9 BLOCKED, 2 INTEGRATION, 1 BACKLOG, 0 READY. Jornada DEV segue condicionada a D-02/D-03/D-04.
- Sem escrita em DEV hospedado/Production e sem mudanças a grants, policies ou migrations.


## CI #279 — 2026-12-19 20:52 UTC

- O teste de aplicação passou, incluindo o E2E browser M05: sessão AAL1 recebeu 403 e não houve escrita. Migrations, pgTAP, Auth/MFA, corridas, Gitleaks e preflight passaram.
- CI falhou apenas no Biome por um CR extra no EOF de `scripts/e2e/local-auth-mfa.mjs`, introduzido durante o checkpoint anterior. A linha final foi normalizada para um LF; novo CI pendente.
- O teste comprova somente a guarda AAL2, não o vínculo/atribuição à unidade.


## Checkpoint — 2026-12-19T23:14:24Z

- PR #4 Draft, head cf8644c7a28f8f68b588a617db52ba95744088a0; M05 search-clear change verified by 36 focused tests, Biome, diff-check and CI #284 SUCCESS. Preview amigosolidarios READY for this SHA.
- CI #284 covered app, isolated Supabase migrations/pgTAP/Auth/MFA/races, local DEV migration-history preflight and Gitleaks. Browser M05 AAL2 test confirmed 403 and zero writes; task moved to TECHNICALLY_ACCEPTED.
- Read-only Supabase inventory: project ephujmowttoqckmlizpm healthy; migration history still 5 entries. No hosted database writes, Production changes or global maturity increase.
- D-02/D-03/D-04 remain open; M01-M11 operational journey remains blocked. No subagents remain active; resource telemetry unavailable.

## Checkpoint — 2026-12-22 — M18 draft editing

- M18 now lets staff reopen, edit, cancel and save a synthetic vehicle draft locally. Original examples remain unchanged; duplicate identifiers are rejected. No API, hosted persistence or operational access was added.
- Verification reported by delegated validator: Vitest 134 files / 1415 tests, Biome and `git diff --check` PASS. Independent static review PASS.
- Queue: 102 tasks, 77 technically accepted, 14 DONE, 9 BLOCKED, 1 INTEGRATION, 1 BACKLOG, 0 READY. One M01–M05 delegation was rejected by the platform usage limit; the remaining independent validations completed.
- Maturity unchanged; no hosted database or Production changes. Continue by identifying a concrete local task not covered by existing criteria rather than promoting blocked integration work.

## Checkpoint — 2026-12-22 — M18 browser validation

- Browser smoke now exercises M18 synthetic draft creation, edit prefill, cancellation and save; it asserts no API requests. The first test attempts exposed invalid/ambiguous Playwright selectors, which were corrected; final smoke passed across M01–M37 and M24 keyboard checks.
- `node --check`, Biome for the E2E script and `git diff --check` PASS. CI #327 for the previous M18 implementation checkpoint passed all jobs.
- M03 contract follow-up independently confirmed 24/24 focused tests and Biome/diff-check PASS; no code change was needed.
- Maturity remains unchanged. No hosted database, Production, permissions or real data changed.

## Checkpoint — 2026-12-22 — M35/M36 frontend increment

- M35 gained a focused navigation test across governance sections; its report search and disabled-generation behavior were already tested. M35 remains synthetic with AI disconnected: 3/3 focused, Biome and diff-check PASS.
- M36 gained a local synthetic draft preview for the six candidate curriculum fields and a clear action. No submit, upload, persistence, API or employer sharing; the module remains proposed/unapproved. Focused 5/5, Biome, TypeScript and diff-check PASS.
- Three subagents started in parallel: M35, M36 and M37 delivered scoped UI/test changes. M37 now verifies the synthetic F08 equipment detail and confirms no reservation, delivery or return action is exposed; D00-28 still blocks inventory, reservation, loan, return, maintenance and disposal operations.
- Combined local verification: M35/M36/M37 focused tests 14/14; Biome, TypeScript and diff-check PASS.
- CI #329 passed for checkpoint `7a93364` (M35/M36). Their changes are published on the draft PR; the M37 test and its queue/status evidence remain local for the next checkpoint. Maturity unchanged; no Production, hosted database or permission changes.

## Checkpoint — 2026-12-22 — M06 browser smoke

- Playwright smoke now advances synthetic entry `M06-DEMO-001` to local “Chamado (simulação local)” and resets it to `Aguardando`; no `/api/` requests.
- Local verification: `npm run test:e2e:prototype-keyboard`, `node --check scripts/e2e/prototype-keyboard.mjs`, Biome and `git diff --check` PASS. No entry creation is claimed.
- Entry creation remains gated by beneficiary/department/service association criteria and catalogs under D00-09/15. Maturity unchanged; no real access, persistence or Production change.
- M37 checkpoint `ee03b74` passed CI #330 in all four jobs. The M06 smoke change awaits checkpoint publication.

## Checkpoint — 2026-12-22 — M16/M17 browser forms

- Playwright smoke now covers M16: preview and clear synthetic team draft; M17: reject a non-synthetic reference and normalize/preview a valid synthetic reference. Zero `/api/` requests.
- No operational rules changed: M16 does not assign teams; M17 does not dispatch trips, query GPS or persist data.
- Local smoke, `node --check`, Biome and `git diff --check` passed. No maturity change.
- M06 checkpoint `0687afa` passed CI #331 in all four jobs; M16/M17 await a new checkpoint.

## Checkpoint — 2026-12-22 — M35/M36 browser interactions

- M35 browser E2E searches and clears a synthetic report, verifies expected row counts and that analysis generation remains disabled. M36 fills the education draft field, verifies the six-field local preview and clear/reset behavior.
- Full Playwright smoke passed with zero `/api/` calls; Node syntax, Biome and diff-check passed. AI, upload, sharing, persistence and candidate approval remain disabled.
- No maturity change. The M16/M17 checkpoint is published; this M35/M36 browser increment awaits publication.

## Checkpoint — 2026-12-22 — M19/M20 browser interactions

- M19 browser E2E searches `DEMO-01`, opens its synthetic detail, clears filters and verifies three rows return with stale detail closed. M20 filters synthetic records, opens detail and confirms clear filters closes it.
- Full Playwright smoke passed; Biome and diff-check passed; zero `/api/` calls. No benefit or operational workflow was enabled.
- No maturity change. This checkpoint awaits publication; the prior M35/M36 increment is already published.

## Revisão de preparação institucional — 2026-12-26

- PR #5 permanece Draft. O solicitante autorizou publicar alterações locais na branch do PR #5, sem merge. Essa autorização não aprova acesso a dados reais ou aplicação de migrations hospedadas.
- D-02 permanece pendente de decisão institucional sobre finalidade, necessidade por campo, base legal e retenção. Proposta para revisão: limitar a coleta ao conjunto mínimo documentado e manter os demais campos bloqueados.
- D-03 permanece pendente de aprovação da matriz de papéis, operações e unidades. Proposta para revisão: negação por padrão, MFA/AAL2, RLS e auditoria, com acesso explícito por operação e unidade.
- D-04 permanece pendente de autorização específica para reconciliar e aplicar o lote M01–M07 no DEV. O manifesto exclui M08 e o bundle não inclui dados de seed. Conferir alvo, manifesto e dry-run antes de qualquer aplicação. Production permanece fora do escopo.
- Homologador titular e substituto ainda não designados. O aceite institucional depende da designação e do registro dos critérios pelo responsável.
- CI #394 (commit e41b300, run 51399393568) passou nos quatro jobs, incluindo Auth/MFA/recovery em Supabase local isolado, migrations/pgTAP e acessibilidade automatizada das páginas públicas e protótipos.
- Revisão de código dos componentes de botão e campos constatou foco visível, estados de erro e tamanhos mínimos definidos. A prévia Vercel exige autenticação; a revisão visual em navegador e com leitor de tela humano permanece pendente. Os testes automatizados não substituem essa revisão.
- O ambiente desta sessão é Linux sem acesso ao WSL do computador do solicitante. Recursos do WSL não foram alterados. A validação local no CI não comprova o login no dispositivo do solicitante.

## Deliberação institucional consolidada — 2026-12-26

- Homologador institucional titular: vereador Santiago Ângelo, responsável institucional pelo projeto Amigos Solidários. Responsável técnico pela execução: Guilherme Cabanas.
- D-02 aprovado no escopo mínimo: coletar somente os campos necessários e documentados, com finalidade definida, retenção revisada e campos adicionais bloqueados até nova aprovação.
- D-03 aprovado no escopo mínimo: negação por padrão, MFA/AAL2, RLS, auditoria e permissões explícitas por papel, operação e unidade. Beneficiários não recebem acesso ao sistema.
- D-04 aprovado para preparação e aplicação controlada somente no Supabase DEV: conferir o alvo, validar o manifesto, executar dry-run e aplicar exclusivamente o lote M01–M07. M08, seeds com dados reais e Production permanecem excluídos.
- O WSL deve ser executado no computador local do responsável, com recursos Docker/Supabase disponibilizados apenas para a validação local do login autenticado. Esta sessão não altera o WSL do dispositivo.
- A revisão visual final e o leitor de tela ficam registrados como validação de aceite. O CI automatizado já aprovou a acessibilidade, mas a revisão humana depende do acesso autenticado à prévia.
- O push está autorizado para a branch do PR #5. O PR permanece Draft e sem merge.
