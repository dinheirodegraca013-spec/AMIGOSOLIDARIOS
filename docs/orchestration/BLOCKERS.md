# Bloqueios e pendências atuais

Atualizado: 2026-12-14T13:35:17Z.

- **CI #53 pendente** no commit `c0aac9fed5034366253ab1bf164fcb3d2261000a`.
- **CI #49** falhou somente no lint (linha extra EOF em teste M03); testes de aplicação, DB/migrations/pgTAP/Auth/MFA/01B e Gitleaks passaram. Correção EOF publicada.
- **Último CI verde:** #47 em `7eccf351eb69e011b610610be34a375aaa3405a4`; #45 também validou 01j (22 assertions e rollback preservado).
- Local: 97/97 testes focados, Biome 11 arquivos e diff-check aprovados; pgTAP local indisponível.
- Persistência dos campos pessoais F01–F08 bloqueada até homologar finalidade, auditoria before/after, retenção e permissões. Nenhuma duplicação em `requests`.
- CPF SQL candidate ainda não valida dígito verificador; corrigir e testar no banco antes de qualquer caminho de escrita.
- Protocolo legível segue candidato sem exposição; M08 API continua 403; TC073–TC084 e aceites institucionais pendentes.
- Readiness DEV: último HTTP 503 por cadastro público habilitado; não revalidado.
- Sem migration hospedada, grants/RLS abertos, acesso institucional, main ou Production.

## M05/F01–F08 — bloqueio do cadastro central

O mecanismo candidato de auditoria before/after cobre somente `units.name`, `units.code` e `units.status`. Ainda não existe fluxo aprovado para alterar campos pessoais do beneficiário. M07 rejeita propriedades extras e os campos não são duplicados em solicitações. Finalidade, necessidade, autorização por campo, autoria, auditoria, retenção e obrigatoriedade por serviço precisam de homologação antes da persistência operacional.
