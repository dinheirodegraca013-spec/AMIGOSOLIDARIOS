# Bloqueios e pendências atuais

Atualizado: 2026-12-14T11:52:00Z.

## Evidência concluída
- CI remoto #21 SUCCESS no commit 21102b591fa8af0af482fd256a6e81a27aeca4a: aplicação, migrations/pgTAP/Auth/MFA/recuperação/corrida 01B e secret scan. https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49231992625
- Validação local após integrações: 877/877 Vitest, 15/15 Node, typecheck, lint, build Next.js e diff-check passaram. Código novo ainda aguarda CI remoto.
- M03 busca exata: 53/53; M05 UI: 5/5; M06 associação setor/serviço via RPC: rota 4/4; M07 POST F01-F08: API 11/11; M08 payload: 9/9.
- M05 segue incompleto: campos demográficos/profissional da prévia não são persistidos, cadastro central não foi criado pelo fluxo e protocolo legível não existe.
- M07 pgTAP (33 asserts) e M06 pgTAP novos não rodaram localmente; CI remoto precisa validar o checkpoint.

## Técnicos e ambiente
- Readiness DEV: último registro /api/ready 503; Auth/signup hospedado não foi alterado.
- M06 e M07 API/DB permanecem fail-closed; M08 endpoint continua 403.
- M04 não grava indicações até D00-02/03/16. M09-M11 ainda não implementados.
- Preview READY não significa Production nem readiness operacional.

## Institucionais
- Matriz RBAC/RLS, alçadas, papéis, homologador, finalidade e retenção aguardam aprovação; privilégios permanecem fechados.
- M01/M02 e TC073-TC084 sem aceite institucional.
- F01-F08 têm proveniência da equipe; os dados devem respeitar finalidade e acesso mínimo.
- M36/M37 e RN081-RN100 permanecem propostas.
- main, Supabase hospedado, Vercel Production e acessos institucionais não foram alterados.

Sem prazo confiável: throughput aprovado e esforço restante não mensurados.
