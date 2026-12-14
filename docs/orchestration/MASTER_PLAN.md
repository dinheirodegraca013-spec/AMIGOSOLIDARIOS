# Orquestração do SIGS

**Atualizado:** 2026-12-14 05:07 UTC  
**Repositório:** `dinheirodegraca013-spec/AMIGOSOLIDARIOS`  
**Checkout:** `codex/sigs-foundation-preview` — base local `a9c172f`  
**Ambiente de execução:** local; dados sintéticos. Sem alteração hospedada nesta rodada.

## Objetivo

Concluir o escopo SIGS 2.1 e registrar o adendo SIGS 2.2 recebido da equipe. Manter o código, decisões, evidências e pendências sincronizados no GitHub em checkpoints revisáveis. Nenhuma entrega candidata equivale à homologação institucional.

## Regras operacionais

- Desenvolver em local/DEV; não aplicar migrations hospedadas, conceder privilégios, abrir RLS, alterar Auth/Production ou publicar no branch `main` sem o gate correspondente.
- Usar apenas dados sintéticos. Manter dados clínicos, RG/CPF/SUS, currículos e informações de beneficiários inacessíveis até aprovação explícita de finalidade, campos, papéis, RLS e homologação.
- A hierarquia de cargos não herda permissões. Mappings, grants e policies continuam fechados.
- Registrar proprietários e dependências antes de paralelizar arquivos compartilhados.
- Criar tarefas independentes para agentes disponíveis; interromper alocação quando não houver ganho útil comprovável.
- GitHub é o registro externo. Publicar checkpoints consistentes em branch de trabalho e PR draft; `main` fica reservado a entrega integrada e validada.
- Não publicar segredos, dados pessoais, logs sensíveis ou identificadores internos de sessão.

## Estado por onda

1. **Fundação de monitoramento:** inventário local, registro de agentes, fila, dependências, ownership, qualidade, bloqueios e handoff (este checkpoint).
2. **Escopo 2.2:** atualizar baseline, PRD/SRS, catálogo, arquitetura, RBAC, roadmap, backlog, decisões e testes, preservando os 18 marcos. Formulários F01–F08 são requisitos recebidos da equipe; M36/M37 e campos/regra complementares permanecem propostas candidatas.
3. **Integração técnica local:** M05, M07 e M08 estão como candidatos em arquivos locais; corrigir M06 para usar RPCs escopadas e fechar a suíte focada.
4. **Matriz de aceite:** concluir somente após decisões institucionais, rastreabilidade, testes formais por canal e homologador designado.
5. **Módulos posteriores:** implementar conforme gates e requisitos aprovados; propostas de currículo e equipamentos não iniciam operação nem armazenamento antes da aprovação.

## Capacidade e cadência

O runtime desta sessão informa 101 slots totais (agente principal incluído), portanto no máximo 100 subagentes. No retrato atual, há três agentes de documentação ativos além do principal; outros agentes desta thread aparecem como concluídos. A capacidade disponível não é uma métrica de produtividade. Cadência de sincronização: checkpoint quando houver mudança integrada relevante; não publicar commits incompletos na `main`.

## Critério de conclusão

Todos os requisitos aprovados devem estar implementados, integrados, testados, rastreáveis e documentados, sem falhas críticas conhecidas e com evidência de segurança. Homologação institucional e liberação Production são gates humanos distintos e não são substituídos por testes locais.

## Sincronização contínua com GitHub

O repositório oficial `dinheirodegraca013-spec/AMIGOSOLIDARIOS` é a fonte externa de verdade para código e evidências revisáveis. O checkout local continua sendo área de trabalho; mudanças só contam como checkpoint externo depois de commit em branch remota e link ao PR.

- Registrar mudanças locais relevantes e agentes/tarefas sem inventar métricas; revisar o estado pelo menos a cada 15 minutos durante execução ativa.
- Consolidar progresso de squads a cada 30 minutos; publicar checkpoint coerente em branch e Draft PR a cada 30–60 minutos quando houver alterações revisadas e sanitizadas.
- Criar commit por pacote integrado; anexar resultado de testes focados e pendências. Não apresentar código candidato como homologado.
- Atualizar previsão de conclusão a cada 6 horas somente se houver novas evidências de throughput; do contrário manter “não estimável”.
- Bloqueio crítico de segurança/integração deve ser registrado assim que encontrado.
- Um agente de governança GitHub coordena checkpoint, evidências e documentação; o orquestrador mantém a integração. O runtime desta sessão não comprova execução agendada em segundo plano, então as cadências são critérios operacionais quando o trabalho está ativo, não garantia de monitoramento offline.
- `main` e Production ficam inalterados neste checkpoint. Branch e PR Draft podem acionar CI/Preview; revisar resultados sem aprovar merge nem liberar migrations hospedadas.
- Antes de enviar, revisar segredos, dados pessoais, logs e metadados internos; no repositório público, publicar apenas conteúdo sanitizado.


## Sincronização GitHub — 14/12/2026

Checkpoint documental em branch dedicada, baseado em `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`; revisão por Draft PR. Código candidato M05–M08 ainda não está incluído neste checkpoint. Ações de CI e Preview podem ocorrer após a abertura do PR; `main`, Supabase hospedado e Production permanecem sem alteração.