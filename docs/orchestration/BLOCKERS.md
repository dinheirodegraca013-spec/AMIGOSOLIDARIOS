# Bloqueios e pendências atuais

Atualizado: 2026-12-14T12:15:00Z.

- Baseline CI #21 SUCCESS no commit 21102b5: https://github.com/dinheirodegraca013-spec/AMIGOSOLIDARIOS/actions/runs/49231992625.
- CI #27 em ce76182: app e Gitleaks passaram; pgTAP parou em 01j por subquery com duas auditorias. A constraint corrigida aceitou code null; ajuste local filtra pelo audit_after.code JSON null, plano de 22 assertions intacto. CI remoto integral pendente.
- App local: 877 Vitest, 15 Node, typecheck, lint, build. pgTAP local indisponível.
- M05 campos do formulário/protocolo incompletos; M08 endpoint bloqueado; M04 aguarda D00-02/03/16.
- Readiness DEV último registro 503; M01/M02 e TC073-TC084 sem aceite.
Sem migration hospedada, acessos/grants, main ou Production.

## M05/F01–F08 — bloqueio de atualização do cadastro central

Em 2026-12-14, revisão da implementação confirmou que o único mecanismo de auditoria de snapshots existente é candidato e limitado a `units.name`, `units.code` e `units.status`. Não existe trilha de alteração de campos do beneficiário. A auditoria genérica continua fechada e sem política aprovada para payload cadastral. Portanto, não há caminho seguro já homologado para gravar endereço, bairro, nascimento, telefone ou CEP no registro central.

Decisão operacional: campos cadastrais não são enviados nem duplicados em `requests`; o endpoint M07 rejeita propriedades extras, e a migration candidata de `requests.form_data` foi removida. A UI deixa esses campos não editáveis até existir fluxo de atualização central com autoria, before/after, retenção e permissões aprovados. CPF/RG/Cartão SUS continuam ocultos e rejeitados. O código não presume quais campos são obrigatórios: o dicionário de dados diz que a lista recebida não define obrigatoriedade nem autorização.

Bloqueio institucional: aprovar finalidade/necessidade, perfis e campo a campo, regra de atualização sem sobrescrita silenciosa, evento de auditoria/retention, e obrigatoriedade dos campos por serviço. Até isso ocorrer, F01–F07 só criam o vínculo candidato da solicitação com o cadastro existente; os dados cadastrais e protocolo legível seguem incompletos. F08 mantém somente `equipment_requested` como dado da solicitação.

