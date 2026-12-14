# SIGS — painel de acompanhamento

**Atualização:** 2026-12-14 06:20 UTC · **Ambiente:** local, dados sintéticos · **Branch local:** codex/sigs-foundation-preview · **HEAD local:** a9c172f · **GitHub main:** 9c9dbf9

## Estado atual

- **Runtime:** 1 subagente ativo nesta amostra, além do agente principal. Capacidade máxima anunciada: 100; não significa que estejam todos ativos.
- **SIGS 2.2:** F01–F08, escopo de campos, arquitetura central e gates de privacidade documentados. Q251–Q280 são propostas do solicitante em 14/12; RN081–RN100 e M36/M37 continuam propostas aguardando homologação.
- **Rastreabilidade:** 280 perguntas únicas; Q251–Q280 têm origem corrigida e 30 casos de teste TODO.
- **M05/M07/M08:** candidatos locais com testes focados reportados como aprovados; sem acesso operacional/homologação.
- **M06:** 32 testes Vitest focados e typecheck passaram; pgTAP não executado. O CI anterior falhou no guard antes do harness 01B; CI deste checkpoint pendente.
- **GitHub:** checkpoint publicado no Draft PR #1, commit `5ba1e55`; 43 arquivos selecionados. A matriz CSV e o plano de testes foram excluídos por limitação de leitura do conector.
- **Notion:** painel de andamento atualizado com escopo, evidências, pendências e cadência de sincronização.
- **Produção:** não homologada; nenhum serviço hospedado foi alterado nesta rodada.

## Cadência de governança

Durante execução ativa: status/tarefas a cada 15 minutos; progresso por equipe a cada 30 minutos; checkpoint sanitizado em branch/Draft PR a cada 30–60 minutos quando houver mudanças consistentes; previsão de conclusão a cada 6 horas somente com dados novos. O runtime não garante monitoramento em segundo plano quando a sessão está parada.

- Um projeto Vercel não selecionado reportou `STATIC_BUILD_NO_OUT_DIR`; permaneceu intocado.

## Bloqueios

- Aprovação institucional da matriz RBAC/RLS, alçadas e homologador.
- Finalidade, campos, acesso e retenção dos dados pessoais/sensíveis nos formulários.
- Decisões operacionais sobre prazos, agenda, prioridades e catálogos.
- Teste M06 pgTAP e aceite formal de M01/M02; TC073–TC084 permanecem TODO.
- Autenticação/MFA em Preview autenticado, backup/restauração e testes de operação.

Não há percentual global de conclusão verificável; código candidato e testes locais não significam homologação ou prontidão para produção.


Draft PR #1: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/pull/1
Branch `codex/sigs-2.2-checkpoint-2026-12-14`, base main `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`; commit de conteúdo `5ba1e55dc5946424e04c36d046101134486933bf`. Candidatos sem homologação. BACKLOG, matriz CSV, plano de testes e RBAC docs foram omitidos. Sem merge, deploy manual, Production ou migrations hospedadas.
