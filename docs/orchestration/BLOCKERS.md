# Bloqueios e pendências atuais

Atualizado: 2026-12-14T13:38:43Z.

- CI #53 SUCCESS no código `c0aac9fed5034366253ab1bf164fcb3d2261000a`; todos os jobs concluídos. HEAD remoto posterior `908ac85` é documentação-only [skip ci].
- CI #49 falhou somente no lint EOF; corrigido e validado em #53.
- CI #45/#53 validam 01j: 22 assertions, snapshots allowlist e rollback em falha de auditoria.
- Local: 97/97 focais, Biome 11 arquivos e diff-check passaram.
- **Pendência técnica M03:** constraint SQL CPF não valida checksum; patch local/pgTAP em andamento, sem publicação.
- **Pendência funcional M05:** persistência F01–F08 no beneficiário central segue bloqueada até homologar finalidade, fluxo auditável before/after, retenção e permissões. Não duplicar em `requests`.
- Protocolo legível segue candidato sem exposição; M08 API continua 403; TC073–TC084 e aceites institucionais pendentes.
- Readiness DEV último HTTP 503 por cadastro público habilitado; não revalidado.
- Sem migration hospedada, grants/RLS abertos, acesso institucional, alteração de main ou Production.

## Cadastro central

O mecanismo candidato de auditoria before/after existente cobre somente `units.name`, `units.code` e `units.status`. Ainda não há trilha homologada para alteração dos campos pessoais do beneficiário. Finalidade, necessidade, acesso por campo, autoria, retenção e obrigatoriedade por serviço precisam de homologação antes da persistência operacional.
