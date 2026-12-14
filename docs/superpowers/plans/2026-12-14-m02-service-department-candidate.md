# Plano — M02 associação serviço–setor candidata

**Spec:** `docs/superpowers/specs/2026-12-14-m02-service-department-candidate.md`

## Contratos

- `service_departments`: `id`, `unit_id`, `department_id`, `service_id`, `version`, `assigned_at/by`, `ended_at/by`; tabela privada sem linhas iniciais.
- FKs compostas garantem que o setor e o serviço pertençam à unidade. No máximo um período ativo por service+department. Períodos encerrados são imutáveis.
- GET `/api/units/[unitId]/services/[serviceId]/departments` lista associações/setores no mesmo escopo e flags explícitas.
- GET `/api/units/[unitId]/services?departmentId=...` filtra catálogo para serviços ativos associados ao setor e unidade informados; sem associação ativa, lista vazia.
- POST no mesmo recurso aceita `{departmentId}`; PATCH `/api/units/[unitId]/services/[serviceId]/departments/[associationId]` aceita `{action:"end",version}` e compara/incrementa a versão. Escritas AAL2 + same-origin + `config.services.departments.manage`.
- Código candidato entra apenas em `permissions`; sem rows `role_permissions`/`user_roles`, grants ou policies.
- UI incorpora seção de setores por serviço na tela candidata M02; nenhum setor seedado, nenhuma atribuição M06.

## Pacotes

1. **DB — `codex/m02-service-department-db`:** migration append-only e pgTAP, somente SQL/testes.
2. **API/UI — `codex/m02-service-department-app`:** GET/POST/PATCH e integração à tela de serviços, testes focados. Não altera SQL.
3. Revisão independente depois dos dois pacotes.

## Integração

Preservar alterações fora dos arquivos de propriedade. Não aplicar migrations remotas nem conceder acessos. Executar pgTAP somente se a stack local já estiver ativa e claramente identificada; não iniciar/resetar/relinkar stack desconhecida. Depois integrar M01/M02, atualizar M06 para validar setor/associação em cada passagem e transferência.
