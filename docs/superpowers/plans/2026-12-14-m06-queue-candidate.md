# Plano — fila M06 candidata local

**Spec:** `docs/superpowers/specs/2026-12-14-m06-queue-candidate.md`

## Contrato fixo

- Tabelas: `public.queue_cases`, `public.queue_passages`, `public.queue_passage_events`; caso e passagem contêm `unit_id` e `department_id` com FKs compostas.
- GET `/api/units/[unitId]/queue?departmentId=...` retorna `{ok,canRead,canManage,items}`; cada item contém somente IDs/nomes permitidos, serviço, estado, versão e horário do banco. Exige RBAC unit-scope explícito e vínculo setorial exato ativo antes de expor dados.
- GET `/api/units/[unitId]/queue/departments` retorna apenas `{id,name}` dos setores ativos vinculados ao usuário atual por períodos unitários/setoriais exatos e vigentes; exige `queue.entries.read` e `beneficiary.identity.read` e não grava vínculo.
- O seletor de serviços usa `GET /api/units/[unitId]/services?departmentId=...`; exige `config.services.read_active` e lista apenas serviço com associação vigente ao mesmo setor/unidade.
- POST `/api/units/[unitId]/queue` aceita `{beneficiaryId,departmentId,serviceId}` e inicia passagem `waiting` somente se `service_id` tiver associação ativa `service_departments` ao setor e unidade indicados.
- GET `/api/units/[unitId]/queue/[caseId]` retorna o histórico de passagens/eventos do caso, com identidade mínima autorizada.
- PATCH `/api/units/[unitId]/queue/[caseId]` aceita `{action,version,destinationServiceId?}`. Transições: `waiting→called`; `called→called` somente por `recall`; `called→in_service`; `in_service→completed`; `waiting|called→withdrawn`; `waiting|called→cancelled`; `called→no_show`; `waiting|called|in_service→transferred` + nova passagem `waiting`. Estados terminais não reabrem.
- A listagem é limitada e ordenada por horário de chegada; sem contagem total, prioridade, espera estimada ou dados clínicos.
- GET exige `queue.entries.read` e `beneficiary.identity.read`; mutações e `canManage` exigem `queue.entries.manage` e `beneficiary.identity.read`. Além disso, cada request confirma o vínculo setorial ativo exato; estas condições não se substituem. Capacidades não são atribuídas.
- Transferência só aceita serviço ativo associado explicitamente à mesma unidade e ao mesmo setor. A tabela M02 `service_departments` é introduzida separadamente, sem associações, grants ou policies; sem mapeamento a ação é negada.
- Stale OCC responde 409 com versão atual; transição inválida responde 422; inexistência/falta de escopo não revela dados.

## Pacotes paralelos e propriedade de arquivos

1. **Banco — `codex/m06-queue-db`:** migration, pgTAP e atualização do fixture de TRUNCATE se necessária. Não edita rotas/UI.
2. **Domínio — `codex/m06-queue-domain`:** estado, validação de transições e testes unitários em `src/lib/queue/`. Não edita SQL/rotas/UI.
3. **API — `codex/m06-queue-api`:** rotas e testes em `src/app/api/units/[unitId]/queue/`. Consome contrato da spec/domínio; não edita SQL/UI.
4. **UI — `codex/m06-queue-ui`:** tela, testes, seleção de setor e serviço limitado por associação; link em unidades e allowlist do guard. Consome contrato da API; não edita SQL/API/domínio.
5. **Revisão independente:** somente leitura, durante implementação e após os branches prontos; foco em exposição de identidade, escopo, transições, concorrência e bloqueios.

## Integração e verificação

- Criar branches/worktrees isoladas a partir do commit-base atual e registrar dependências/relatórios no `.superpowers/sdd/2026-12-14-m06-queue-candidate/` (ignorado pelo Git).
- Aplicar migrations/testes apenas na stack Supabase local e somente se ela estiver claramente identificada; nunca usar `--remote`. A migration M06 depende da fundação M01 e da tabela M02 `service_departments`.
- Integrar por commits, manter alterações documentais preexistentes intactas, executar `npm test`, lint, typecheck e build em sequência; atualizar checklist/Notion. Sem push/deploy.
