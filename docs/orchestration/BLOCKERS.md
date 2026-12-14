# Bloqueios e pendências atuais

Atualizado: 2026-12-14T11:18:12Z.

## Técnicos

- CI #21 passou integralmente no head `21102b591fa8af0af482fd256a6e81a27aeca4a`: aplicação, migrations/pgTAP/Auth/MFA/recuperação/corrida 01B e secret scan. Evidência: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49231992625.
- A causa do CI #19 (`secure-rpc.test.ts` vazio por leitura com wildcard PowerShell) foi corrigida; os quatro testes estão no checkpoint e o CI #21 passou.
- M05–M08 e testes candidatos passaram no CI #21; continuam candidatos sem aceite institucional. M09–M11 não estão implementados.
- Readiness DEV: último snapshot `/api/ready` 503 devido a `publicSignupPolicy=enabled`; precisa revalidar e resolver sem abrir cadastro público.
- Fluxo de login/MFA em Preview autenticado não homologado.
- Backup/restore, casos formais TC073–TC084 e homologação seguem pendentes.

## Institucionais e segurança

- Matriz RBAC/RLS, alçadas, papéis, homologador, finalidade e retenção aguardam decisão/homologação; privilégios permanecem fechados.
- F01–F08 têm proveniência na equipe; campos devem respeitar finalidade e acesso mínimo.
- Complementos M36/M37 e RN081–RN100 continuam propostas até aprovação institucional.
- `main`, Vercel Production e Supabase hospedado não foram alterados.

Sem prazo confiável: não há throughput validado nem esforço restante mensurado.