# Plano — M01 setores e vínculo setorial candidato

**Spec:** `docs/superpowers/specs/2026-12-14-m01-departments-candidate.md`

## Contratos

- `departments(id, unit_id, name, status, version, created_by, updated_by, created_at, updated_at)`; `department_versions` append-only.
- `user_department_assignments(id, auth_user_id, unit_id, department_id, unit_assignment_id, valid_from, valid_until, assigned_by, ended_by)`; no seed/assignments and no client write access.
- For a department-level queue operation, require both the existing unit-scoped authorization for each permission code and an active exact department assignment linked to an active exact unit-assignment period. Department membership is only a scope constraint.
- Candidate permission codes: `institution.departments.read`, `institution.departments.create`, `institution.departments.metadata.update`, `institution.departments.status.update`. Do not map or assign any.
- `GET /api/units/[unitId]/departments` returns `{ok,canRead,canManage,items}`. POST accepts `{name}` only. PATCH accepts `{name?,status?,version}` and uses separate metadata/status permissions; no reactivation of unit assignment history.
- GET returns `items` only when `institution.departments.read` is explicitly authorized. Create/metadata/status flags do not imply read; when read is absent, return an empty list and the UI must state that the catalog is hidden rather than empty.
- Department management is a candidate only. No endpoint/UI may create or edit `user_department_assignments`.

## Pacotes paralelos

1. DB schema/migration/pgTAP: only SQL migrations and SQL tests; access remains closed.
2. Authz helper: `src/lib/authz/department-scope.ts` and tests; validates current user, unit assignment, department state and exact unit relationship. It does not grant permissions.
3. API: department catalog routes/tests under `src/app/api/units/[unitId]/departments/`, consuming existing unit authorization and department helper.
4. UI: candidate department management page/list/tests, link from active units and guard allowlist; no user assignment screen.
5. Independent security review read-only after spec and implementation.

Keep migrations append-only, local-only and no remote target. If no exact local stack is active, do not start/reset/relink an unidentified stack; report pgTAP execution unavailable. No push/deploy. Update queue candidate after this foundation lands so every queue row and request is unit+department scoped.
