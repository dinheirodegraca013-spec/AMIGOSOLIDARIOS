# Bloqueios atuais

Atualizado: 2026-12-14T06:40:05Z.

## Técnicos

- CI run #13 falhou: 11 testes de aplicação porque a matriz CSV e o plano estavam desatualizados e as duas matrizes RBAC não estavam no PR. No teste 01b, a expectativa era 23514, mas o bloqueio por FK de TRUNCATE retornou 0A000.
- As correções relacionadas estão neste checkpoint local. Vitest focado passou 53/53; pgTAP local não foi executado porque a stack Supabase local não estava ativa.
- CI #14 está pendente da publicação e execução do próximo SHA; não há resultado a afirmar ainda.
- Preview amigosolidariosofc foi registrado anteriormente como READY, target=null; /api/health 200 e /api/ready 503 por publicSignupPolicy=enabled. Não revalidado neste checkpoint.
- M05–M08 são candidatos sem aceite técnico ou homologação; nenhum acesso foi liberado.

## Institucionais e segurança

- Matriz RBAC/RLS, alçadas, papéis e homologador aguardam aprovação; grants e políticas permanecem fechados.
- Finalidade, necessidade, base legal, acesso e retenção de dados pessoais/sensíveis dos formulários aguardam aprovação.
- F01–F08 vieram da equipe; complementos, M36/M37 e RN081–RN100 são propostas.
- TC073–TC084 e homologação institucional permanecem pendentes.
- Login/MFA autenticado em Preview, backup/restauração, rate limit e prontidão operacional continuam pendentes.
- main, Production e Supabase hospedado não foram alterados.

Não há percentual global nem data de conclusão sustentados por throughput medido. Preview não equivale a Production.
