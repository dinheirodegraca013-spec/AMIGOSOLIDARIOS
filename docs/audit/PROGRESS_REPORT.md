# Auditoria quantitativa de maturidade SIGS

- **Data da revalidação:** 2026-12-19 18:45 UTC.
- **Repositório/branch/commit-base:** `dinheirodegraca013-spec/AMIGOSOLIDARIOS`, `codex/sigs-progress-refresh-2026-12-18` (tree based on PR #4 head), `8f211e0e71b24802dd52524f3f7c053e525660ea`.
- **PR:** #4, aberta como Draft; head confirmado no remoto.
- **Ambiente:** código, documentação, CI e consulta somente leitura do Supabase DEV. Nenhuma escrita hospedada, permissão institucional ou alteração em Production.

## Painel

| Indicador | Resultado | Confiança/escopo |
|---|---:|---|
| Maturidade SIGS 2.1 | **35,0%** | Média igual de 35 módulos; cobertura estrutural 35/35; confiança média, pois o estado integral por requisito não foi validado. |
| Maturidade SIGS 2.2 proposto | **35,0%** | Média igual de 37 módulos; 2 módulos continuam candidatos e não homologados. Não significa aprovação do escopo 2.2. |
| MVP (Partes 01–08) | **35,0%** | M01–M08 usados como correspondência operacional das partes; todos possuem protótipo candidato, não aceite funcional. Confiança média. |
| Frontend | **Desconhecido** | Há rotas demonstrativas 37/37 (100% de presença de telas); não há denominador de requisitos de interface concluídos/aceitos. |
| Backend | **Desconhecido** | Arquivos de API e testes candidatos existem, mas sem crosswalk completo e critérios de aceite por módulo. |
| Banco de dados | **0/11 (0%)** persistência operacional hospedada no núcleo | Indicador estritamente limitado aos 11 módulos centrais; scorecard registra 0/11. A cobertura global do banco é desconhecida. |
| Integrações | **0/1 (0%)** jornadas operacionais hospedadas aceitas | Indicador limitado à jornada operacional hospedada; scorecard registra 0/1. Integração global por requisito: desconhecida. |
| Requisitos funcionais aceitos | **0/280 (0%) com aceite comprovado** | Matriz Q001–Q280 está toda TODO / pendente de homologação; confiança alta para o estado documental, não para implementação não mapeada fora da matriz. Em 2.1: 0/250 comprovados. |
| Regras de negócio validadas | **Desconhecido** | Há baseline de 80 regras e proposta de 20 regras adicionais; não foi encontrada evidência item a item de validação/aceite para calcular numerador completo. |
| Marcos homologados | **0/18 (0%) comprovados** | Aceite formal por marco exigido e Etapa 00 continua bloqueada por decisões pendentes. |
| Cobertura desta auditoria | **37/37 módulos (100%)** | Cobertura de existência/estado/evidência-base no inventário; não representa execução integral de todos os critérios de aceite. |

## Maturidade por estágio

| Estágio | SIGS 2.1 (35) | SIGS 2.2 proposto (37) |
|---|---:|---:|
| 0% sem evidência de preparação | 0 | 0 |
| 10% especificado com critérios de aceite | 0 | 0 |
| 35% implementação candidata parcial | 35 | 37 |
| 60% funcional completo em ambiente de teste | 0 | 0 |
| 80% testes e integração comprovados | 0 | 0 |
| 100% aceite técnico comprovado | 0 | 0 |
| Desconhecido | 0 | 0 |

Os 37 módulos têm componente demonstrativo dedicado e verificação de build descritos em `docs/orchestration/MODULE_STATUS.json`. O próprio registro diz “prototype only; no API/persistence; not homologated”. Por isso nenhum módulo passa de 35%, mesmo quando há testes locais de componentes, APIs ou migrations. M36/M37 pertencem à proposta 2.2, não ao baseline aprovado 2.1.

## Requisitos e tarefas

- A matriz `docs/01-requisitos/matriz-rastreabilidade-Q001-Q250.csv` contém 280 linhas Q001–Q280; todas estão `ImplementationStatus=TODO`, `QuestionStatus` pendente de homologação, `TraceabilityStatus=TODO_STAGE_00` e mapeamento de módulo candidato pendente de revisão. Ela mistura o baseline e o adendo; por isso 2.1 usa o subconjunto Q001–Q250.
- SIGS 2.1: 35 módulos, 250 questionamentos, 80 regras e 18 marcos. SIGS 2.2 é adendo proposto: 37 módulos, 280 questionamentos, 100 regras e os mesmos 18 marcos. Q251–Q280 e RN081–RN100 não estão homologados.
- O `TASK_QUEUE.json` deste checkpoint registra 83 tarefas: 63 `TECHNICALLY_ACCEPTED`, 9 `DONE`, 0 `TESTING`, 1 `INTEGRATION`, 9 `BLOCKED`, 1 `BACKLOG`, 0 `IN_PROGRESS`, 0 `READY`. Esses rótulos medem tarefas do ledger, não módulos, requisitos funcionais aceitos nem aceite institucional.
- “Concluídas”: 9 `DONE`; 63 `TECHNICALLY_ACCEPTED`; 1 em `TESTING`/`INTEGRATION`; 9 `BLOCKED` (incluindo um bloqueio de E2E browser identificado durante a execução); 1 `BACKLOG` condicional; 0 `IN_PROGRESS`; 0 `READY`. Esses estados descrevem tarefas, não maturidade funcional. Não somar categorias como maturidade funcional.

## Repositório, publicação e operação

- PR #4 continua Draft. A revalidação usou o head remoto `8f211e0`; não houve merge.
- O checkout de revalidação é uma worktree nova e limpa no head do PR. Worktrees antigas, inclusive as com `BACKLOG.md` e outras alterações locais, foram preservadas e não foram transplantadas.
- A última coleta ampla disponível registrou 61 worktrees, 7 com alterações e 52 worktrees limpas contendo commits fora da ancestralidade. Esta revalidação criou uma worktree adicional; não repetiu a auditoria integral das demais árvores.
- DEV foi consultado somente leitura em 2026-12-19: projeto `ephujmowttoqckmlizpm` ativo, 5 migrations, 0 tabelas operacionais públicas e 1 tabela privada de recuperação com 0 linhas. Nenhuma escrita hospedada nem alteração em Production foi feita.
- CI run #259 (`50525732662`) no checkpoint `b45a95e` passou nos quatro jobs; CI anterior `50274271904` no commit `8f211e0` também passou: aplicação, migrations/pgTAP/Auth/MFA/corridas, preflight local M01–M07 e secret scan. GitGuardian e Preview Comments também passaram. Vercel `amigosolidariosofc` passou; `amigosolidarios` falhou por Output Directory `public`.
- Foram publicadas travas contra envio duplicado em M03, M05 e M07. São correções de interação e concorrência; não comprovam persistência hospedada nem cruzam o limiar de maturidade de qualquer módulo.
- Coleta inicial: 4 subagentes iniciados, pico simultâneo 4 (5 incluindo o principal), 4 concluídos. Atualização: mais 2 tarefas delegadas, pico simultâneo 2 (3 incluindo o principal); 0 subagentes ativos ao encerrar. Capacidade máxima configurada de 100 não é evidência de utilização nem produtividade.
- Velocidade de desenvolvimento e horas restantes: **desconhecidas**. O ledger não fornece série de throughput confiável por entrega funcional, esforço ou retrabalho; prazos seriam especulativos.

## Gargalos e caminho crítico

1. Resolver decisões institucionais pendentes da Etapa 00: baseline por pergunta, campos/finalidades/dados sensíveis, critérios de aceite e homologação formal de marcos.
2. Revisar e integrar com ownership os worktrees locais divergentes; preservar alterações preexistentes e evitar duplicidade.
3. Aplicar migrations ao DEV somente sob o gate/autorização institucional específico já registrado; validar grants/RBAC/RLS e persistência sintética após o gate.
4. Completar uma jornada ponta a ponta do núcleo (cadastro sintético, recepção, solicitação, encaminhamento, atendimento e histórico), e mapear evidência a módulo, requisito, regra, permissão e teste.
5. Repetir o padrão aprovado nos módulos seguintes; executar testes funcionais, integração e revisão de segurança sem abrir acesso clínico ou externo.

## Meta de 70% e viabilidade

Com pesos iguais e a escala discreta atual, 70% exige todos os 35 módulos do SIGS 2.1 em pelo menos 60% e pelo menos 18 deles em 80% (ou combinação equivalente com aceite técnico). No escopo proposto 2.2, exige todos os 37 em pelo menos 60% e pelo menos 19 em 80%. O estado comprovado segue em 35%: 0/11 módulos centrais com persistência hospedada e 0/1 jornada operacional hospedada; CI local não substitui essa evidência. Portanto, 70% não é sustentado pelos dados atuais nem pode ser prometido para hoje sem mudanças de estágio comprovadas. D-02, D-03 e D-04 continuam bloqueando a ativação operacional central.

Trabalho paralelizável: revisão isolada das 7 worktrees alteradas; testes/componentes frontend sem tocar nos gates institucionais; mapeamento de requisitos e regras; revisão de segurança de políticas/migrations; inspeção CI. Caminho crítico: decisões de requisito → migrations autorizadas no DEV isolado → RBAC/RLS → fluxo integrado sintético → aceite técnico e institucional.

## Metodologia, fontes e limitações

- Escala por módulo exatamente conforme solicitada: 0/10/35/60/80/100; pesos iguais. Classificação conservadora em 35% porque existe protótipo parcial verificável, enquanto o registro nega API/persistência/homologação completas. Nenhum percentual foi derivado de quantidade de arquivos, commits ou testes.
- Baseline/contagens/MVP: `docs/00-governanca/ESCOPO_BASELINE.md` (linhas 10–11, 24, 26, 31–33), `docs/00-governanca/REGISTRO_DECISOES_PENDENTES.md` (16–17) e `docs/00-governanca/ROADMAP.md` (aceite formal por marco, aprox. linha 225).
- Estágio e cobertura dos módulos: `docs/orchestration/MODULE_STATUS.json`; componente/rota apontados por módulo nessa fonte.
- Requisitos: `docs/01-requisitos/matriz-rastreabilidade-Q001-Q250.csv`, contada com delimitador `;`.
- Tarefas, bloqueios e gates: `docs/orchestration/TASK_QUEUE.json`, `BLOCKERS.md`, `DECISIONS.md` e `EXECUTION_STATE.json`.
- Git/worktrees/PR: checkout e inspeção Git local; coleta paralela registrou 61 worktrees/7 sujas e PR #4 Draft.
- Limitações: percentuais de frontend/backend e cobertura global de banco/integrações ficam desconhecidos por falta de denominador e ligação verificável entre critérios e implementação. Inventário completo de diffs em todas as worktrees, aceites item a item das 80/100 regras e aceite formal dos 18 marcos não foi executado. A consulta DEV é somente leitura e não comprova persistência operacional.


## Reorganização dos bloqueios — 2026-12-19 18:45 UTC

A auditoria item a item dos 11 itens que estavam `BLOCKED` está em `docs/orchestration/BLOCKERS.md`, com causa, dependências, responsáveis conhecidos ou ausentes, solução, impacto no caminho crítico e pergunta/alternativas para decisões humanas. Resultado: 8 dos 11 originais permanecem `BLOCKED`; 1 ficou `TECHNICALLY_ACCEPTED` (diagnóstico sanitizado com 13/13 testes); 1 foi `DONE` pelo critério operacional de CI atual, sem alegar causa histórica corrigida; 1 foi para `BACKLOG` condicional, a reabrir somente com nova falha.

O teste novo de paginação M06 passou 10/10 pgTAP localmente, foi publicado no checkpoint `b45a95e` e passou no CI #259 / run `50525732662` (4/4 jobs); tarefa `DONE`. A viabilidade do E2E de browser M03→M05 foi verificada e marcada `BLOCKED`: RLS é forçada, não há policies/grants para os papéis API e as RPCs M05 não têm EXECUTE para esses papéis. Nenhum acesso foi aberto. A fila `READY` permanece em zero porque não há outra tarefa identificada que esteja simultaneamente sem gate, sem duplicação e pronta para execução; não foi criado trabalho artificial. A maturidade global não muda: todos os módulos continuam em 35% e sem aceite hospedado.


## Evidência incremental de frontend — 2026-12-21

- `npm run test:e2e:prototype-keyboard`: PASS com Turbopack e CSS real; percorreu M01–M37 em viewport 375 px, confirmou HTTP 200, exatamente um `main h1`, aviso explícito de demonstração, nomes acessíveis nos controles e ausência de overflow; nenhuma requisição `/api/` ou erro de página. O fluxo de teclado M24 também passou.
- `npm run build`: PASS (Next.js/Turbopack; gerou 69 páginas estáticas). `npm run typecheck`: PASS. `npm run lint`: PASS (340 arquivos). `npm test`: PASS (134 arquivos/1.391 testes Vitest e 43 testes Node). `git diff --check`: PASS.
- A hierarquia de títulos foi corrigida em M03, M04, M06, M08, M18–M22, M25, M30, M32 e M34 (13 módulos). M03 agora também contém uma versão em cartões para telas estreitas. Em M01, M19 e M21, rótulos visualmente ocultos em cabeçalhos de tabela foram substituídos por `aria-label`; o CSS real revelou que posicionamento absoluto desses rótulos causava overflow fora da tabela rolável.
- Para a execução local em worktree com junction, o runner define `SIGS_E2E_TURBOPACK_ROOT` à raiz comum de worktrees. A configuração padrão continua usando `process.cwd()`; nenhum ajuste de Production ou hospedado foi feito. A maturidade por módulo permanece em 35%: responsividade, presença de rota e semântica não comprovam todos os critérios funcionais nem aceite técnico.

## Atualização de evidência frontend — 2026-12-22

- Checkpoint de código do PR #5 (draft): branch `codex/sigs-pr4-ui-integration-20261221`, commit `8bf54711a32190376158a22c1aae5aac622c466f`. CI #336 / run `50992688236` passou nos quatro jobs. A revisão da matriz confirmou 37 linhas: M01–M35 no escopo 2.1 e M36–M37 como candidatos 2.2.
- A matriz detalhada está em `FRONTEND_COMPLETION_MATRIX.csv`. Evidência de smoke em 37/37 rotas cobre resposta HTTP, aviso de demonstração, título principal, nomes acessíveis e overflow a 375 px. Interações E2E específicas estão presentes em 26/37 (M01–M24, M35–M36); isso não prova o mesmo comportamento nos outros módulos.
- No worktree `codex/sigs-fe-matrix-20261222`, `scripts/e2e/prototype-m03-m05.mjs` cobre a criação de rascunho sintético em M03 e de protocolo local em M05; `scripts/e2e/prototype-m09-m12.mjs` submete atendimento sintético em M09 e verifica o gate clínico bloqueado em M12; `scripts/e2e/prototype-m13-m15.mjs` cobre seleção de F06, filtro de modalidade e busca/limpeza; `scripts/e2e/prototype-m21-m23.mjs` cobre estados vazios em M21/M22 e navegação acessível para Planejamento de turmas em M23. Os quatro comandos E2E e `npm run lint` passaram; o script observou zero chamadas `/api/` e zero erros de página. Este novo teste ainda aguarda CI do próximo checkpoint.
- A suíte registrada no checkpoint anterior permanece: 1.417 testes Vitest e 43 Node aprovados. Os números e limitações estão em `FRONTEND_COMPLETION_STATUS_2026-12-22.md` e em `PROGRESS_METRICS.json` sob `frontend_verification_2026_12_22`.
- Os 37 módulos da matriz são telas demonstrativas sem API/persistência operacional comprovada; portanto, o smoke de frontend não altera a maturidade funcional global nem demonstra integração hospedada, regras de negócio validadas ou aceite técnico. Percentual total de frontend permanece não calculado por falta de denominador completo de critérios de aceite.

- CI #338 / run `50996659446` executou o E2E M13–M15 com sucesso, mas o job de aplicação falhou no lint porque `package.json` e `prototype-m13-m15.mjs` continham um CR isolado ao fim do arquivo, introduzido no checkpoint de conteúdo. Normalizei os arquivos para UTF-8/LF no worktree e `npm run lint` passou localmente; o CI do commit corretivo ainda está pendente.

- CI #339 / run 50997938963 aprovou os jobs de migrations/pgTAP, histórico DEV e Gitleaks; o job de aplicação falhou apenas no Biome por CR isolado no fim de package.json, prototype-m03-m05.mjs e prototype-m13-m15.mjs. O conector de publicação preservou um CR extra mesmo após normalização local; o próximo checkpoint envia os bytes UTF-8 exatos para remover a causa. CI do checkpoint seguinte permanece pendente.


## Incremento de cobertura E2E — 2026-12-22

- O runner scripts/e2e/prototype-m25-m27.mjs cobre filtro de período/escopo sintéticos em M25, estado vazio de busca em M26 e busca/detalhe em M27. Passou localmente; nenhuma chamada /api/ ou erro de página foi observado.
- Cobertura E2E específica: 29/37 módulos (78,4%). Isso não altera a maturidade geral de 35% nem prova integração operacional/persistência.
- CI #340 / run 50999913036 passou nos quatro jobs para o checkpoint 665d6bc4d988c6e7f2866185761ad280bff71d05. O runner M25–M27 ainda não estava nesse commit e aguarda CI no próximo checkpoint.
- Tentativas paralelas adicionais para M28–M30 e M31–M37 não produziram scripts aprovados nesta execução; nenhuma evidência foi contada.


## Incremento E2E M28–M30 — 2026-12-22

- scripts/e2e/prototype-m28-m30.mjs valida busca vazia sintética em M28, metadados fictícios em M29 e filtro de categoria em M30. Passou localmente sem chamadas /api/ nem erros de página.
- Cobertura de módulos com cenário E2E específico: 32/37 (86,5%). Isso não representa percentual de conclusão do frontend ou maturidade geral.
- CI #342 passou nos quatro jobs para o checkpoint anterior. O runner M28–M30 aguarda CI no próximo checkpoint.


## Incremento E2E M31–M34 e M37 — 2026-12-22

- scripts/e2e/prototype-m31-m34-m37.mjs passou localmente para filtro M31, prévia local M32, prévia/histórico de sessão M33 e estados vazios M34/M37. Sem chamadas /api/ e sem erros de página.
- Cobertura de ao menos um cenário Playwright específico por módulo: 37/37 (100%). Essa métrica não representa conclusão frontend: não comprova todos os critérios, interações, acessibilidade integral, API/persistência operacional ou aceite técnico.
- CI #343 passou nos quatro jobs e executou ambos os runners novos.

- CI #343 / run 51004819559 passou nos quatro jobs; M28–M30 e M31–M34/M37 E2E passaram no job de aplicação/DB. Typecheck, builds Preview/Production, migrações/pgTAP, Auth/MFA, corridas de sessão e Gitleaks também passaram. PR #5 continua draft e sem merge.

### Evidência local posterior — M23 e M28

- `scripts/e2e/prototype-m21-m23.mjs` agora valida um item sintético M21 e sua prévia de movimentação, uma proposta M22 e seus detalhes locais, além da prévia M23 com seis critérios pendentes e o aviso de que nenhuma turma é registrada. Passou localmente sem chamadas `/api/` ou erros de página.
- `scripts/e2e/prototype-m28-m30.mjs` agora verifica limpeza da busca, filtro por despesas e abertura dos detalhes sintéticos, além dos fluxos M29/M30 já existentes. Passou localmente sem chamadas `/api/` ou erros de página.
- Em M21, M22 e M28, os botões repetidos passaram a expor nomes acessíveis que identificam item, proposta ou área. Testes focados: 15/15; Biome e `git diff --check` passaram.
- Em M21, abrir a prévia pelo item transfere o foco para o título da nova seção; o teste focal confirma a mudança. O E2E M21–M23 também verifica o foco no navegador.
- CI #347, run 51011796110, passou nos quatro jobs para o checkpoint `47dec3908d5e83097ba5d9e8eeaa577f1682c168`.
- Isso amplia evidência de interação e acessibilidade, mas não muda a maturidade dos módulos nem declara aceite do frontend completo.

Checkpoint seguinte: M14 E2E passou a conferir o conjunto real de cartões (3 inicial, 1 Domiciliar, 2 Presencial); M23 passou a identificar ações de revisão/fechamento por curso e a cobrir abrir/fechar a revisão no navegador. Vitest focal M21/M22/M23/M28 22/22, Biome, diff-check e runners M13–M15/M21–M23 passaram. PR #5 checkpoint `b3ff4c5ca940a7d020650deac6563932db5d58c1`; CI #349 passou 4/4. A maturidade funcional permanece inalterada.

**Responsividade:** ampliei o smoke de todos os módulos para 375 × 812, 768 × 1024 e 1440 × 900. As 111 combinações de módulo e viewport passaram sem overflow localmente e no CI #350 (4/4 jobs); o teste de teclado e os checks de rota, aviso demonstrativo e nomes acessíveis também passaram nas três larguras. Isso é cobertura responsiva em três larguras, não garantia para todos os dispositivos ou navegadores.

Também acrescentei uma verificação de foco por teclado em 375px: dois alvos sucessivos por módulo, 74/74 focados com nome acessível e `:focus-visible`; teste local passou. É um smoke de foco e não comprova comportamento de todos os controles nem conformidade WCAG completa.


### Varredura automatizada de acessibilidade — 22/12/2026

- axe-core validou 40 URLs: `/`, `/update-password`, `/prototype` e M01–M37. A linha de base tinha 15 violações graves (14 de contraste e uma de estrutura de lista); a varredura final encontrou zero nas regras WCAG 2.0/2.1 A/AA configuradas.
- Suíte local: 1.423 testes Vitest e 43 testes Node aprovados; typecheck, Biome, `git diff --check`, build e smoke E2E M01–M37 em 375/768/1440 px aprovados.
- Evidência limitada às URLs e regras automatizadas listadas. Não altera maturidade, integração ou aceite funcional; Production e Supabase hospedado não foram modificados.


### Migração compartilhada de botões — 22/12/2026

- A primitiva reutilizável foi aplicada aos botões de cadastro, pesquisa e edição de beneficiários, logout, cadastro de setor e cadastro de serviço.
- Variantes mantêm o tamanho e estados visuais existentes; ações continuam com `type`, `disabled` e comportamento originais.
- Evidência local: 97 testes em oito arquivos, typecheck, Biome e diff-check aprovados. CI deste checkpoint verifica a integração remota; sem mudança de maturidade funcional.
