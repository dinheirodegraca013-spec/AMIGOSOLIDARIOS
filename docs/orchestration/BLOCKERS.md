# Bloqueios e pendências atuais

Atualizado: 2026-12-14T12:12:34Z.

- **CI #29 SUCCESS** no commit 80b3adb90695c7619cc0e1509327a7fbbd80c0e0: app, migrations/pgTAP/Auth/MFA/recovery/01B race e secret scan passaram. [Run #29](https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49282594685). Baseline #21 em 21102b5 preservada.
- **Readiness DEV 503 revalidada:** Supabase Auth e REST alcançáveis; cadastro público habilitado. O bloqueio vem da configuração Auth hospedada do DEV. Exige administrador; não mascarar no endpoint.
- **M05 F01–F08:** faltam persistência de campos e protocolo legível; agente implementando localmente.
- **M04:** aguarda D00-02/03/16. **M08:** endpoint segue bloqueado até homologação de RBAC/alçadas/estados/contrato. **M01/M02 e TC073–TC084:** aceite institucional pendente.
- Sem migration hospedada, grants/RLS abertos, acesso institucional, merge em main ou Production.
