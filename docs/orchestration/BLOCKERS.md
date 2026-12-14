# Bloqueios e pendências atuais

Atualizado: 2026-12-14T13:29:37Z.

- CI #45 SUCCESS em `2a23119`, validou 01j e todos os jobs; CI #47 SUCCESS em `7eccf35`; #46 repetiu com sucesso o mesmo SHA.
- Commit atual do PR `f1fe583e380fe75e89b692baa94771795f7e0d51` contém testes M03; não havia run listado às 2026-12-14T13:29:37Z. É o único checkpoint de CI pendente.
- Verificação local: 97/97 testes focados, Biome 11 arquivos e diff-check aprovados. pgTAP não disponível localmente.
- Persistência de dados de F01–F08 segue bloqueada até homologação do fluxo central auditável, finalidade, retenção e permissões. Nenhum PII é enviado em requests.
- Constraint SQL candidata de CPF valida formato/11 dígitos, mas não checksum; antes de qualquer caminho de escrita, alinhar validação SQL com normalizador e cobrir em pgTAP.
- Protocolo legível segue candidato sem exposição; M08 API permanece 403; TC073–TC084 e gates institucionais pendentes.
- Readiness DEV: último 503 registrado por cadastro público habilitado; não revalidado. Nenhuma alteração em Supabase hospedado, main ou Production.

## M05/F01–F08 — bloqueio de atualização do cadastro central

A revisão confirma que o mecanismo candidato de auditoria before/after existente cobre somente `units.name`, `units.code` e `units.status`. Ainda não há trilha aprovada para atualização de campos pessoais do beneficiário.

Decisão operacional: não duplicar campos pessoais em `requests`; M07 rejeita propriedades não permitidas. CPF, RG, Cartão SUS, endereço, telefone e demais campos seguem sem gravação operacional até aprovação institucional da finalidade, necessidade, perfis, autoria, auditoria, retenção e obrigatoriedade por serviço.

