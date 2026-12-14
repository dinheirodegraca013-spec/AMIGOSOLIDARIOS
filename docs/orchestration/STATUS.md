# SIGS — painel de acompanhamento

**Atualização:** 2026-12-14 05:40 UTC · **Ambiente:** local, dados sintéticos · **Branch local:** codex/sigs-foundation-preview · **HEAD:** 9c172f · **GitHub main:** 9c9dbf9

## Estado atual

- **Runtime:** 1 subagente ativo nesta amostra, além do agente principal. Capacidade máxima anunciada: 100; não significa que estejam todos ativos.
- **SIGS 2.2:** F01–F08, escopo de campos, arquitetura central e gates de privacidade documentados. Q251–Q280 são propostas do solicitante em 14/12; RN081–RN100 e M36/M37 continuam propostas aguardando homologação.
- **Rastreabilidade:** 280 perguntas únicas; Q251–Q280 têm origem corrigida e 30 casos de teste TODO.
- **M05/M07/M08:** candidatos locais com testes focados reportados como aprovados; sem acesso operacional/homologação.
- **M06:** 32 testes Vitest focados e typecheck passaram. pgTAP não executado: stack local/Docker indisponível.
- **GitHub:** checkpoint em preparação por branch/Draft PR, partindo do SHA remoto verificado. Ainda não publicado nesta atualização. O main não foi alterado.
- **Notion:** painel de andamento atualizado com escopo, evidências, pendências e cadência de sincronização.
- **Produção:** não homologada; nenhum serviço hospedado foi alterado nesta rodada.

## Cadência de governança

Durante execução ativa: status/tarefas a cada 15 minutos; progresso por equipe a cada 30 minutos; checkpoint sanitizado em branch/Draft PR a cada 30–60 minutos quando houver mudanças consistentes; previsão de conclusão a cada 6 horas somente com dados novos. O runtime não garante monitoramento em segundo plano quando a sessão está parada.

## Bloqueios

- Aprovação institucional da matriz RBAC/RLS, alçadas e homologador.
- Finalidade, campos, acesso e retenção dos dados pessoais/sensíveis nos formulários.
- Decisões operacionais sobre prazos, agenda, prioridades e catálogos.
- Teste M06 pgTAP e aceite formal de M01/M02; TC073–TC084 permanecem TODO.
- Autenticação/MFA em Preview autenticado, backup/restauração e testes de operação.

Não há percentual global de conclusão verificável; código candidato e testes locais não significam homologação ou prontidão para produção.


## Checkpoint documental

Este snapshot será publicado no branch `codex/sigs-2.2-checkpoint-2026-12-14`, baseado no main SHA `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`, e revisado por Draft PR. Este checkpoint contém documentação; os candidatos de código M05–M08 continuam locais para publicação posterior. Nenhuma migration hospedada, configuração remota ou Production foi alterada.