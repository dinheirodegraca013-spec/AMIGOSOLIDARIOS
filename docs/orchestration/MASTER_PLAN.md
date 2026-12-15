## Ajuste de execução — frontend-first (2026-12-15T02:13:00Z)

A camada demonstrativa das 37 telas já está construída e publicada. Não iniciar uma segunda onda de telas redundantes. A frente principal agora é integração funcional, começando por M01–M08 e executando em paralelo apenas tarefas independentes e seguras. A construção de backend para M09–M37 respeitará dependências e gates institucionais. O CI de banco continua bloqueado no startup do Supabase; os testes de banco não contam como aprovados até rodarem.

# Orquestração do SIGS

Atualização mais recente: 2026-12-15T01:10:00Z.

## Onda frontend-first — protótipo de navegação

- Uma tarefa por módulo concluiu telas específicas em M01–M37; M05 mantém o fluxo dedicado da recepção com F01–F08.
- Rotas `/prototype/m01`–`/prototype/m37` foram registradas; o build local estático gerou as 37 páginas demonstrativas.
- Vitest 1157/1157, Node 33/33, typecheck, Biome (40 arquivos) e build Webpack (69 rotas) passaram localmente.
- O commit `1064045` foi publicado por fast-forward no Draft PR #2. CI #109 concluiu: aplicação/Gitleaks SUCCESS, falha startup Supabase unclassified; Preview Vercel READY, protegido.
- Esses protótipos são uma camada visual com dados sintéticos, sem backend/persistência, e não elevam o status de homologação dos módulos.

Snapshot histórico: 2026-12-14T19:03:15Z.

O Draft PR #2 permanece aberto, head remoto `ad49a0a6`. CI #79 passou aplicação e Gitleaks, mas falhou no startup Supabase (`unclassified`); migrations/pgTAP/Auth/MFA/races não rodaram. O candidato local usa `supabase --debug` capturado em arquivo privado; teste de rastreabilidade 49/49, lint e typecheck passaram. Novo CI pendente. Os módulos continuam em estados mistos; relatório de agente não equivale a entrega integrada.

Atualizado: 2026-12-14 18:34 UTC.

## Snapshot histórico — 2026-12-14T16:05Z

- Repositório em Draft PR #2; último head remoto confirmado `fba5e72`, checkpoint local seguinte ainda não publicado.
- Último CI remoto (run 49347560223): aplicação SUCCESS; Gitleaks marcou três UUIDs sintéticos de fixture; Supabase local falhou no startup, sem categoria específica. CI completo do código local aguarda publicação.
- Local: 1.074 Vitest, 31 testes Node, Biome, typecheck e 16 testes de integridade passaram; build via Webpack passou. SQL/pgTAP não rodou localmente.
- Uma atribuição para cada M01–M37 foi concluída. Relatório recebido não significa implementação: 17 módulos tiveram candidatos de código/teste; 20 seguem sem mudança segura por decisões pendentes.
- Sem migrations hospedadas, grants/RLS, dados reais, acesso institucional, `main` ou Production.

## Escopo e estado

SIGS 2.1 com adendo 2.2 proposto: 37 módulos, 280 questionamentos, 100 regras e 18 marcos. Q251–Q280, RN081–RN100 e M36/M37 continuam propostas até homologação.

Histórico: Draft PR #1 publicou o checkpoint `dbccd01a554d761a09e5ee67a980c8a35beb2d52`; CI #61 e #60 passaram com 691 assertions pgTAP. Esse resultado não valida o PR #2 nem o candidato atual. O Preview e a readiness indicados nos registros anteriores também são observações históricas, não revalidadas neste checkpoint.

## Regras

- Dados sintéticos em desenvolvimento.
- Manter RBAC, RLS e grants fechados até homologação.
- Não aplicar migrations hospedadas, mesclar main ou liberar Production sem seus gates.
- Publicar conteúdo sanitizado; remover caminhos locais absolutos e dados pessoais.
- Não inferir throughput, percentual de conclusão ou histórico de agentes.
- Revalidar GitHub, CI e Preview antes de cada checkpoint. O runtime não garante execução em background.

## Caminho crítico

Corrigir falhas CI; repetir workflow; validar M06; fechar gates M01/M02; completar M03/M04 e M05–M08; executar casos formais; obter homologação institucional; aprovar Production separadamente.

## Conclusão

Requisitos aprovados devem estar implementados, integrados, testados e rastreáveis, sem falhas críticas. Preview READY e testes locais não substituem homologação institucional nem autorização de Production.
