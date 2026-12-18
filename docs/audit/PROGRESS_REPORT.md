# Auditoria quantitativa de maturidade SIGS

- **Data:** 2026-12-18 (UTC)
- **Repositório/branch/commit:** `dinheirodegraca013-spec/AMIGOSOLIDARIOS`, `codex/sigs-pr4-ci220-ledger-2026-12-17`, `e1d017353b4f80030eeccd76304af834d54dc451`
- **PR:** #4, aberta como Draft; o HEAD auditado coincide com o remoto no momento da coleta.
- **Ambiente:** código, documentação e evidências locais/CI. Nenhuma escrita em banco hospedado, permissão institucional ou Production.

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
- O `TASK_QUEUE.json` registra 81 tarefas: 62 `TECHNICALLY_ACCEPTED`, 4 `DONE`, 2 `TESTING`, 1 `INTEGRATION`, 12 `BLOCKED`, 0 prontas. Esses rótulos medem tarefas do ledger, não módulos, requisitos funcionais aceitos nem aceite institucional.
- “Concluídas”: 4 `DONE` no ledger; “tecnicamente aceitas”: outras 62 tarefas administrativas/técnicas; “pendentes em execução”: 3 (`TESTING`/`INTEGRATION`); “bloqueadas”: 12; “prontas”: 0. Não somar categorias como maturidade funcional.

## Repositório, publicação e operação

- PR #4 continua Draft. O worktree auditado não contém commits locais à frente do remoto; HEAD local/remoto observado é o commit acima.
- Há uma alteração preexistente e não relacionada em `docs/00-governanca/BACKLOG.md` no worktree ativo; foi preservada e excluída dos registros desta auditoria.
- A coleta de Git registrou 61 worktrees, 7 com alterações locais. Os diffs das demais worktrees não foram individualmente revisados; portanto há trabalho candidato local não publicado, sem inventário confiável de arquivos/commits seguros para integrar. Não integrar às cegas.
- O inventário hospedado documentado mais recente registra DEV saudável, cinco migrations e zero tabelas operacionais públicas; a coleta desta auditoria não repetiu consulta remota. Persistência hospedada de produção não foi tentada. Nenhuma mudança em DEV/Production durante esta auditoria.
- CI #243 passou no commit `e0f576ede6b3cabb301060bc8afa072b78f5546d`. CI #244 para o HEAD auditado estava em andamento na última consulta registrada; `gh` não está instalado no executor desta auditoria, então o resultado final não pôde ser confirmado aqui.
- Agentes nesta onda de auditoria: 4 subagentes efetivamente iniciados, pico simultâneo observado de 4 subagentes (5 agentes incluindo o principal), 4 concluídos e 0 ativos ao fechar a coleta. A capacidade máxima configurada em até 100 não é evidência de utilização nem produtividade; não há justificativa para preencher slots sem tarefas independentes.
- Velocidade de desenvolvimento e horas restantes: **desconhecidas**. O ledger não fornece série de throughput confiável por entrega funcional, esforço ou retrabalho; prazos seriam especulativos.

## Gargalos e caminho crítico

1. Resolver decisões institucionais pendentes da Etapa 00: baseline por pergunta, campos/finalidades/dados sensíveis, critérios de aceite e homologação formal de marcos.
2. Revisar e integrar com ownership os worktrees locais divergentes; preservar alterações preexistentes e evitar duplicidade.
3. Aplicar migrations ao DEV somente sob o gate/autorização institucional específico já registrado; validar grants/RBAC/RLS e persistência sintética após o gate.
4. Completar uma jornada ponta a ponta do núcleo (cadastro sintético, recepção, solicitação, encaminhamento, atendimento e histórico), e mapear evidência a módulo, requisito, regra, permissão e teste.
5. Repetir o padrão aprovado nos módulos seguintes; executar testes funcionais, integração e revisão de segurança sem abrir acesso clínico ou externo.

Trabalho paralelizável: revisão isolada das 7 worktrees alteradas; testes/componentes frontend sem tocar nos gates institucionais; mapeamento de requisitos e regras; revisão de segurança de políticas/migrations; inspeção CI. Caminho crítico: decisões de requisito → migrations autorizadas no DEV isolado → RBAC/RLS → fluxo integrado sintético → aceite técnico e institucional.

## Metodologia, fontes e limitações

- Escala por módulo exatamente conforme solicitada: 0/10/35/60/80/100; pesos iguais. Classificação conservadora em 35% porque existe protótipo parcial verificável, enquanto o registro nega API/persistência/homologação completas. Nenhum percentual foi derivado de quantidade de arquivos, commits ou testes.
- Baseline/contagens/MVP: `docs/00-governanca/ESCOPO_BASELINE.md` (linhas 10–11, 24, 26, 31–33), `docs/00-governanca/REGISTRO_DECISOES_PENDENTES.md` (16–17) e `docs/00-governanca/ROADMAP.md` (aceite formal por marco, aprox. linha 225).
- Estágio e cobertura dos módulos: `docs/orchestration/MODULE_STATUS.json`; componente/rota apontados por módulo nessa fonte.
- Requisitos: `docs/01-requisitos/matriz-rastreabilidade-Q001-Q250.csv`, contada com delimitador `;`.
- Tarefas, bloqueios e gates: `docs/orchestration/TASK_QUEUE.json`, `BLOCKERS.md`, `DECISIONS.md` e `EXECUTION_STATE.json`.
- Git/worktrees/PR: checkout e inspeção Git local; coleta paralela registrou 61 worktrees/7 sujas e PR #4 Draft.
- Limitações: percentuais de frontend/backend e cobertura global de banco/integrações ficam desconhecidos por falta de denominador e ligação verificável entre critérios e implementação. Evidência documental de estado hospedado é datada de 2026-12-17 e não foi atualizada por nova leitura remota nesta auditoria. Inventário completo de diffs em todas as worktrees, aceites item a item das 80/100 regras e aceite formal dos 18 marcos não foi executado.

