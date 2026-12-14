# Bloqueios e pendências atuais

Atualizado: 2026-12-14T13:42:54Z.

- CI #55 IN_PROGRESS em 232be5c; migration M03/pgTAP 01r aguarda execução integral.
- Último CI verde #53 em c0aac9f. #49 falhou somente EOF lint e foi corrigido.
- 01j passou em #45/#53: 22 assertions, snapshots allowlist e rollback preservados.
- Constraint CPF candidata valida checksum; revisão independente passou. pgTAP local indisponível; CI #55 necessário.
- Persistência operacional F01–F08 bloqueada até homologar finalidade, auditoria before/after, retenção e permissões. Não duplicar em requests.
- Protocolo não homologado; M08 403; TC073–TC084 e decisões institucionais pendentes.
- Readiness DEV último 503 por cadastro público habilitado; não revalidado.
- Sem migration hospedada, grants/RLS abertos, acesso institucional, main ou Production.

## Cadastro central
O mecanismo candidato de auditoria before/after existente cobre somente unidades; não há trilha homologada para campos pessoais do beneficiário. O novo SQL não concede acesso. Finalidade, necessidade, acesso por campo, autoria, retenção e obrigatoriedade por serviço precisam de homologação antes da persistência operacional.
