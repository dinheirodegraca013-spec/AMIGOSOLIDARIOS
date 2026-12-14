# SIGS — acompanhamento externo

Atualizado: 2026-12-14T13:46:14Z (checagem remota).
Draft PR #1 permanece aberto. HEAD remoto `f69666150f4424589e7ab07e70a310d5801d32e2` é ledger-only; último código `232be5c6aa3fe28410cffefae1d082d4aca3c0a5`. `main` permanece em `9c9dbf97f8697b712f8923d2898bfefb8e21ec4a`.

## CI
- #55 SUCCESS em `232be5c`: aplicação, lint/typecheck/build; migrations/pgTAP/Auth/MFA/recuperação/01B; Gitleaks. [Execução](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49299882751).
- #53 SUCCESS em `c0aac9f`; #47/#46 em `7eccf35`; #45 em `2a23119` também passaram integralmente.
- #49 foi falha somente de EOF lint, corrigida e validada em #53.
- 01j mantém 22 assertions, snapshots restritos a name/code/status, seleção code=null inequívoca e rollback em falha da auditoria; passou em #45/#53/#55.
- 01r tem 32 assertions; migration CPF usa verificador de checksum. Revisão independente aprovou algoritmo, search_path vazio e ACL revogada.
- Nenhum CI de código pendente; HEAD posterior é documentação [skip ci].

## Verificação
- Vitest focal anterior: 97/97 em 7 arquivos; Biome 11 arquivos; diff-check aprovado.
- pgTAP 01r validado no CI #55. Execução local de pgTAP indisponível.

## Estado funcional
- M03 normaliza CPF/telefone e valida checksum no schema candidato. A busca/escrita de CPF/telefone continua sujeita aos gates; sem grants ou acesso operacional.
- M05/F01–F08 vinculados à identidade central, sem duplicação de PII em requests. Persistência operacional permanece bloqueada até homologação de finalidade, auditoria before/after, retenção e permissões.
- M07 formatter legível continua isolado até homologação.
- M06 grants fechados; M08 API fail-closed (403); M09–M11 em preparação documental.
- Readiness DEV: última medição HTTP 503 por cadastro público habilitado; não revalidada.

Sem migration hospedada, grants/RLS abertos, acesso institucional, alteração de main ou Production.
