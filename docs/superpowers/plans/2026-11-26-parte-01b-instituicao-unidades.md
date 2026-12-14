# Parte 01B — Instituição e Unidades Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Persistir a instituição singleton Amigos Solidários, suas unidades e vínculos explícitos usuário–unidade, com isolamento padrão e sem habilitar login ou gestão operacional.

**Architecture:** Migration PostgreSQL versionada cria a raiz institucional e o catálogo mínimo de unidades; vínculos apontam para `auth.users`. O solicitante aprovou o draft local com nome obrigatório, código opcional único, estados `active`/`inactive` e múltiplos vínculos por funcionário. RLS permanece habilitada, sem policies nem grants API até a matriz ser homologada. A raiz é o único seed; o teste Auth usa uma identidade sintética dentro de transação rollback. Nada nesta parte conecta ao Supabase Production.

**Tech Stack:** Supabase CLI, PostgreSQL, pgTAP e migrations SQL; target desta parte é a stack Supabase nativa local escolhida pelo solicitante em D00-23. Não usar target hosted nesta parte; uma eventual integração hospedada exige aprovação específica separada e não substitui os gates institucionais.

**Spec:** `docs/00-governanca/PARTE_01_M01.md` (01B); `docs/03-arquitetura/DER.md`; `docs/03-arquitetura/DICIONARIO_DE_DADOS.md`; `docs/04-seguranca/POLITICAS_RLS.md`; `docs/05-qualidade/PLANO_DE_TESTES.md` (TC448, TC473).

## Estado inicial e bloqueios

- **Emenda de escopo (08/12/2026):** o solicitante aprovou preparar a autenticação 01C somente em DEV/Preview, com conta sintética e Production intocada. Essa autorização posterior é uma exceção estreita ao bloqueio de 01C nesta linha do tempo: permite o scaffold de login, recuperação controlada e MFA sintético; não fecha o aceite de 01A/01B nem autoriza CRUD institucional, policies positivas, onboarding real, papéis, acesso a dados de negócio ou qualquer alteração em Production. A Task 1 e os gates institucionais continuam abertos.

- **Lacuna de ciclo de vida descoberta na revisão estática (09/12/2026):** `user_unit_assignments.auth_user_id` referencia `auth.users(id) ON DELETE RESTRICT`. Assim, uma conta Auth com vínculo não pode ser excluída fisicamente enquanto o vínculo existir. Isso preserva a referência, mas a decisão de retenção/desligamento/anonimização continua pendente em D00-03/D00-15. Não alterar a FK nem permitir onboarding real até essa regra ser homologada.
- **Ruling (26/11/2026):** o solicitante autorizou o desenvolvimento da 01B na stack nativa local e aprovou o modelo mínimo de unidades (nome obrigatório, código opcional único, estados `active`/`inactive`, inativação sem apagar histórico e múltiplos vínculos por funcionário, sem herança de permissões). Isso permite preparar e validar DDL local com ACL/RLS fechadas; **não** homologa o baseline, governança de dados, alçadas, políticas de acesso, aceite institucional ou uso de dados reais. D00-01/03/13/14/15/16/18 continuam pendentes para habilitar operações/acessos e homologar a parte. Custo externo: zero; nenhum Supabase remoto pode ser alvo.
- **Ruling (12/12/2026):** o solicitante aprovou a proposta local de ciclo de vida: cada vínculo registra início/fim e autoria; inativar unidade encerra vínculos vigentes; reativar unidade não reabre vínculos e exige nova atribuição. Implementar somente na stack Supabase local, com RLS/policies/ACLs ainda fechadas. Isso resolve o desenho técnico para este draft; não equivale à homologação institucional de D00-15/16 nem autoriza dados reais ou alterações em Supabase hospedado/Production.
- A 01A está tecnicamente verificada localmente, mas não tem aceite institucional registrado. O schema-only local da 01B começou sob o ruling acima; CRUD, Auth operacional além do scaffold sintético autorizado, acesso positivo, dados reais e homologação permanecem bloqueados pelos gates.
- D00-01/03/13/14/15/16/18 seguem sem homologação formal. D00-01 impede congelar o baseline institucional; D00-03 governa uso de dados pessoais reais; D00-13 governa infraestrutura externa/produção; D00-14 exige homologador nominal; D00-15/16 bloqueiam alçadas, grants e policies positivas; D00-18 bloqueia o aceite dos casos completos até fixtures, parâmetros e evidências do checkpoint estarem aprovados. Não presumir regras além do modelo mínimo aprovado pelo solicitante.
- **Registro histórico de 26/11, atualizado em 09/12/2026:** a consulta inicial classificou `ephujmowttoqckmlizpm` como produção. O solicitante esclareceu depois que esse projeto Supabase é o DEV ligado ao Preview; a leitura atual também o confirmou como ativo e saudável. Isso atualiza a classificação do ambiente, mas não muda D00-23: as migrations da 01B continuam autorizadas apenas na stack local e não foram aplicadas ao Supabase DEV hospedado. O schema público remoto ainda não contém as tabelas institucionais.
- D00-23 tem o destino local da 01B decidido. A migration atual é um draft local fechado; não habilita fixtures persistentes, policies positivas, CRUD ou dados reais. A única identidade Auth de teste é criada dentro de transação rollback.
- `supabase db reset` sem target remoto reconstrói e apaga somente o banco local. Não usar reset remoto na branch hosted; reset remoto destrói schema e dados. Para target hosted, revisar primeiro o target explícito e migrations pendentes com `supabase db push --dry-run --remote=<branch>`; qualquer aplicação ou fixture remota exige aprovação específica e nunca usa o projeto de produção. [CLI `db reset`](https://supabase.com/docs/reference/cli/supabase-db-reset) · [Fluxos CLI local/hosted](https://supabase.com/docs/guides/local-development/cli-workflows)
- Verificação read-only de 2026-11-26: Auth local respondeu HTTP 200; contagens em `auth.users` e relações de `public` foram zero. A base permite preparar testes locais depois do gate, sem implicar aprovação para schema ou fixtures.
- Pré-voo read-only em 2026-11-26, confirmado pelo Supabase CLI dentro do WSL: target explicitamente local em `127.0.0.1:27395`, banco `postgres`, `auth.users=0` e `public_relations=0`. Isso confirma que o alvo local está disponível e limpo no momento da consulta; não fecha os gates, não aprova fixtures e não acessa Supabase remoto.
- Não criar login, ciclo de contas, papel/permissão, catálogo M02, dados de beneficiários ou acesso interunidades nesta parte.

### Decisões fora do gate específico de 01B

- D00-02: 01B não implementa indicadores, respostas a perguntas nem consultas analíticas; perguntas mapeadas a M01 continuam sem implementação até fonte, fórmula, escopo e aceite serem homologados para a parte que as utilizar.
- D00-04: 01B não cadastra beneficiários, não registra idade e usa somente identidades Auth sintéticas; isso não decide se funcionários/voluntários menores poderão ter contas. Antes de qualquer onboarding real em 01C, registrar se as contas serão restritas a adultos; se menores puderem ser incluídos, resolver D00-04 e as salvaguardas antes de habilitá-los.
- D00-12: 01B não importa dados; não usar cópias de bases institucionais como fixtures nem como seed.
- D00-17: 01B apenas estabelece a estrutura de unidades e vínculos, sem grants de acesso entre unidades; pedidos e leitura interunidades continuam desativados até D00-17 e a subparte 01G serem homologados.

Essas decisões não são dispensadas: voltam a ser gates antes da função ou dado correspondente.

## Global Constraints

- Uma instalação representa exatamente uma instituição e várias unidades; segunda instituição fica fora do escopo.
- Hierarquia organizacional não concede permissão. Nenhuma herança automática de papéis.
- Conhecer UUID ou `organization_id` não concede acesso.
- `anon` não recebe acesso. Não conceder `INSERT`, `DELETE`, `TRUNCATE` nem alteração de identidade da raiz à aplicação.
- Super Admin é papel da aplicação, nunca proprietário SQL; não usar `service_role` em fluxo de negócio.
- Estado inativo, usuário sem vínculo e vínculo expirado/inativo devem negar operações protegidas.
- Toda alteração de código precisa começar por teste que falha e terminar com suíte verde.

## Rastreabilidade funcional

| Requisito | Escopo em 01B | Teste/estado |
|---|---|---|
| FR-001 — conta individual, sem cadastro público | Fora de 01B; login e ciclo de contas são 01C | TC047/TC048/TC472/TC474 permanecem ligados à 01C |
| FR-002 — vínculo explícito de usuário, perfil, unidade, setor, validade e estado funcional | 01B cobre unidade e relação Auth–unidade; conta/perfil ficam em 01C/01D, setor operacional em M02 e ficha funcional em M25 | TC053, TC059 e TC448; positivos só após decisão da matriz, negativos exigidos em 01B |
| FR-003 — autorização por recurso, ação e contexto no backend | 01B deve impor deny-by-default e relações/estados íntegros; policy positiva não pode ser habilitada antes de D00-16 | TC448/TC473; critérios RLS e ACL aguardam homologação e teste no target aprovado por D00-23 |
| FR-004 — trilha de operações críticas | Auditoria completa é 01F. Até essa parte, a aplicação não pode criar/alterar/inativar unidades; seed/migration ficam restritos ao owner de banco | TC448 em 01B verifica negação no banco e ausência de mutação; autoria, histórico e eventos de auditoria de mudança/negação são aceitos em 01F/TC058, não presumidos nesta parte |
| FR-012 — desenvolvimento somente com dados fictícios | Fixtures 01B serão sintéticas e limitadas ao destino isolado aprovado em D00-23; nenhum dado real ou de produção | Depois do gate, confirmar zero usuários/dados antes da fixture e limpar por rollback/transação; enquanto aberto, não executar fixtures |

As perguntas abaixo cruzam M01/Parte 01 na matriz, mas não especificam criação/estado da raiz singleton ou de unidades. São dependências de contas, operação, auditoria ou continuidade e permanecem TODO; o mapeamento de módulo não concede permissão nem aprova coleta:

| Perguntas mapeadas | Assunto | Alocação candidata / estado atual |
|---|---|---|
| Q028 | Quem realizou atendimento administrativo | M01/M05/M34; identidade e atribuição do atendimento; TODO, baseline pendente |
| Q104 | Funcionários trabalhando hoje | M01/M25/M34; identidade da conta, vínculo funcional e fonte de presença; TODO, baseline pendente |
| Q116 | Quem alterou o sistema | M01/M34; auditoria 01F; TODO, baseline pendente |
| Q223–Q224 | Correções e operações alteradas após encerramento | M01/M30 e módulos de origem; auditoria 01F + partes de origem; TODO, propostas pendentes |
| Q226–Q228 | Revogações, tentativas negadas e mudanças de permissão | M01/M34 ou M01/M30; 01C–01F conforme evento; TODO, propostas pendentes |
| Q229–Q230 | Último backup válido e último teste de restauração | Continuidade/backup (D00-13), fora de 01B; TODO, propostas pendentes |

FR-002/003, TC053/059/448/473 continuam sendo a base de escopo e aceite da 01B. As perguntas Q não liberam respostas/consultas até suas próprias fórmulas, papéis, campos e evidências serem homologados.

## Review Focus

- Tentativa de inserir segunda raiz — teste pgTAP com owner deve falhar pela constraint.
- Acesso anônimo, usuário sem vínculo ou unidade inativa — consultas e mutações devem ser negadas por ACL/RLS.
- UUID/identificador forjado em request — não deve atravessar vínculo ou alçada.
- Vínculo para identidade Auth inexistente, unidade inexistente ou estado inválido — migration/constraint deve rejeitar.
- Privilégios amplos herdados/defaults ou grants de tabela — validar privilégios efetivos, não apenas políticas RLS.

---

### Task 1: Fechar o gate de acesso e homologação de 01B

**Files:**
- Read: `docs/00-governanca/REGISTRO_DECISOES_PENDENTES.md`
- Read: `docs/00-governanca/PARTE_01_M01.md`
- Modify: registros de decisão, matriz de segurança e backlog, somente após evidência de homologação

- [x] O solicitante aprovou o draft local: `organization_id` obrigatório com FK à raiz; nome obrigatório; código opcional, único sem diferenciar caixa; estados `active`/`inactive`; inativação preserva registros; uma pessoa pode ter vínculos com várias unidades, sem herança de permissões. Não há seleção multi-instituição.
- [x] Confirmar o target local por D00-23; a migration e os testes executaram somente em `127.0.0.1:27395`. Nenhum banco Supabase remoto foi alvo.
- [ ] Antes de habilitar CRUD/Auth ou policies, registrar aceite nominal 01A e homologação D00-01/03/13/14/15/16/18. Até então, manter o draft sem grants, sem policies e sem uso de dados reais.
- [ ] Fechar lifecycle/vigência, reativação, revogação e autoria dos vínculos Auth–unidade; não inventar esses comportamentos.
- [ ] Registrar aprovador institucional, data, fonte e documentos cobertos; decisão técnica do solicitante para desenvolvimento local não equivale a aceite institucional.

**Gate:** enquanto Task 1 estiver aberta, não habilitar leitura/escrita via API, CRUD, login, fixtures persistentes, dados reais, deployment ou subparte 01C. O schema local mantém deny-by-default.

### Task 2: Fixar contratos e testes do singleton

**Files:**
- Create: `supabase/tests/01b_organization_units.test.sql`
- Modify: `docs/05-qualidade/PLANO_DE_TESTES.md` (TC448/TC473, mantendo TODO até execução)

- [x] Escrever testes pgTAP para raiz singleton, seed, campos, constraints, RLS/ACL, FK Auth e vínculo em múltiplas unidades.
- [x] Executar primeiro contra schema ausente e observar falha esperada; na primeira versão, 44 verificações da 01B passaram, incluindo bloqueio de raiz removível e nomes/códigos somente com whitespace ASCII/Unicode. **Histórico:** a suite foi ampliada depois; o arquivo atual declara 53 verificações. A execução local mais recente registrada (2026-12-09) passou nas seis suites, 122/122 no total.
- [ ] Não incluir permissões de leitura/escrita da aplicação além do que foi aprovado na matriz.

### Task 3: Criar migration mínima da instituição e unidades

**Files:**
- Create: `supabase/migrations/<timestamp>_parte_01b_organization_units.sql`
- Modify: `supabase/seed.sql` apenas se necessário para fixtures sintéticas não operacionais

- [x] Implementar constraint singleton e seed idempotente somente para a raiz Amigos Solidários.
- [x] Relacionar unidades à raiz por `organization_id` NOT NULL/FK; a relação não concede acesso.
- [x] Habilitar RLS e revogar ACL de `PUBLIC`, `anon`, `authenticated` e `service_role`; nenhuma policy positiva foi criada.
- [x] Não adicionar catálogos M02, departamentos, perfis, papéis ou permissões.
- [x] Primeira execução após a migration: `supabase db reset` local seguido de `supabase test db`, 63/63 (44 novas + 19 de base). **Histórico:** esse total antecede a ampliação das suites. Resultado local posterior de 2026-12-09: seis arquivos, 122/122; `01b_organization_units.test.sql` declara 53 verificações. Resultado de 2026-12-12: 14 migrations alinhadas e 144/144 em sete arquivos, supersedido pela revalidação de 2026-12-13: 149/149 e 01B 77/77; veja `PARTE_01_M01.md`.

### Task 4: Validar vínculo explícito usuário–unidade (parcial)

**Files:**
- Modify: `supabase/migrations/<timestamp>_parte_01b_organization_units.sql`
- Modify: `supabase/tests/01b_organization_units.test.sql`

- [x] Confirmar FK para `auth.users.id` existente, chave composta sem duplicidade e possibilidade estrutural de múltiplas unidades; teste usa usuário sintético dentro de transação com rollback.
- [x] Confirmar que inativar uma unidade preserva o vínculo histórico e que não há cascade de exclusão.
- [x] Definição técnica local aprovada em 12/12: início/fim e autoria por vínculo; inativar unidade encerra vínculos ativos; reativar não os reabre e requer nova atribuição. D00-15/16 e a homologação institucional continuam pendentes.
- [x] Implementar e verificar o ciclo de vida aprovado em migrations locais; autoria vem de `auth.uid()` e alteração do histórico é unidirecional. Evidência detalhada na Task 4A abaixo; verificação local mais recente em 13/12: 01B 77/77 e suíte 149/149 em sete arquivos.
- [ ] Após aceite da 01A e aprovação dos demais gates da 01B, preparar usuários Auth sintéticos apenas em fixture controlada na stack local escolhida; não implementar signup/login nem provisionamento real.
- [ ] Testar vínculo ativo, ausente, expirado, revogado e unidade fora do escopo após matriz e ciclo de vida homologados; hoje só múltiplos vínculos e integridade negativa foram verificados.
- [ ] Testar tentativas de autoatribuição, forja de UUID/unidade e mutação por papéis sem alçada.
- [ ] Reexecutar pgTAP e verificar que acesso permitido exige policy aprovada e vínculo vigente.

#### Task 4A: Implementar ciclo de vida aprovado do vínculo (local-only)

**Files:**
- Create: `supabase/migrations/20261212013300_sigs_unit_assignment_periods.sql`
- Create: `supabase/migrations/20261212020000_sigs_unit_assignment_lifecycle.sql`
- Create: `supabase/migrations/20261212021000_private_unit_assignment_triggers.sql`
- Modify: `supabase/tests/01b_organization_units.test.sql`
- Modify: `docs/00-governanca/BACKLOG.md`, `docs/00-governanca/CHECKLIST_EXECUCAO.md`, `docs/00-governanca/HISTORICO_EVIDENCIAS_CHECKLIST.md`, `docs/04-seguranca/AUDITORIA_DOCUMENTAL.md`

**Contrato:** vínculo ativo é único por `(auth_user_id, unit_id)`; cada período tem chave própria e `assigned_at`/`assigned_by`; encerramento grava `ended_at`/`ended_by` uma vez; autoria deriva de `auth.uid()`; somente unidade ativa aceita novo vínculo; transição `active` → `inactive` encerra vínculos vigentes de forma atômica; reativação não reabre períodos encerrados. Autores referenciam `auth.users` com `ON DELETE RESTRICT`; vínculos legados sem autor permanecem `NULL` para não inventar autoria. Índices devem manter eficientes as referências das FKs. RLS segue habilitada, sem policies e sem grants para papéis da API.

- [x] Escrever asserts estruturais pgTAP e executá-los no schema anterior; RED esperado observado (5 falhas TAP de estrutura). Corrigir o plano de execução após ampliar os cenários e registrar RED comportamental de 9 falhas, sem erro de parser após o ajuste.
- [x] Criar migration append-only de estrutura de períodos (ID próprio, autor, término, FKs restritivas, índices e unicidade parcial); aplicação apenas local.
- [x] Criar regressões comportamentais para autoria derivada, ator obrigatório, unidade ativa, encerramento atômico, histórico imutável e reativação. O resultado inicial 72/72 foi supersedido em 13/12 por 77/77 após cinco assertions de autoria obrigatória e imutabilidade; suíte completa 149/149 em sete arquivos.
- [x] Criar migration append-only de triggers para `auth.uid()`, unidade ativa, encerramento e fim imutável; mover helpers `SECURITY DEFINER` ao schema interno `private`, com `search_path` vazio e sem EXECUTE a PUBLIC/papéis API.
- [x] **Resultado intermediário da Task 4A:** `supabase test db` local passou 141/141 em seis arquivos; `supabase migration list` confirmou 13/13 após aplicação local; fixtures revertidas (1 organização, 0 unidades, vínculos e Auth users). Resultado supersedido pela validação de 12/12 (144/144, sete arquivos, 14/14 migrations) e pela revalidação de 13/12 (149/149, sete arquivos; 01B 77/77), sem abrir RLS, policies ou grants API.
- [x] Registrar checklist, histórico, backlog e auditoria com resultados reais; `git diff --check` sem erro. Nenhuma aplicação remota, branch hospedada, deploy ou Production.

### Task 5: Verificação limpa, revisão e registro

**Files:**
- Modify: `docs/00-governanca/PARTE_01_M01.md`
- Modify: `docs/00-governanca/BACKLOG.md`
- Modify: `docs/04-seguranca/AUDITORIA_DOCUMENTAL.md`

- [ ] Depois da aprovação dos demais gates e do aceite da 01A, rodar `supabase db reset` e `supabase test db` somente na stack nativa local escolhida em D00-23; confirmar migrations reproduzíveis e somente fixtures sintéticas. Não criar branch hosted nem executar `db reset --remote`.
- [ ] Rodar `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` e `git diff --check` após as mudanças.
- [ ] Fazer revisão de grants efetivos, policies, constraints, SECURITY DEFINER, views/RPCs e risco de bypass; corrigir achados antes do aceite.
- [ ] Registrar target, comandos, resultados e limites. Não marcar TC448/TC473 PASS sem evidência vinculada ao target aprovado; teste local não comprova comportamento da branch hosted.
- [ ] Manter bloqueadas as funções operacionais, onboarding real, atribuição de papéis, CRUD e acesso a dados até revisão e aceite formal desta 01B. A emenda de 08/12 autoriza somente o scaffold técnico de Auth com conta sintética em DEV/Preview; isso não aceita a 01B nem libera esses fluxos.

## Critério de conclusão

01B só estará tecnicamente pronta quando migration limpa, pgTAP positivo/negativo, ACL/RLS, integridade dos vínculos, revisão independente e evidências locais passarem. O estado de homologação permanece separado do resultado técnico; módulos funcionais seguintes não começam sem o aceite de 01B, exceto o scaffold sintético de Auth estritamente autorizado pela emenda de 08/12.
