# M01 — Setores e vínculos setoriais (candidato local)

## Objetivo

Criar a fundação de setores (tabela `departments`) e vínculos explícitos usuário–setor para permitir que fluxos como M06 sejam limitados por unidade **e setor**. É candidato local com dados sintéticos; não libera acesso institucional, não cria vínculo de pessoas reais e não altera Supabase hospedado/Production.

## Fonte e decisões já fornecidas

- D00-15 define que M01 mantém identidade/estado de unidade e setor; M02 só referencia setores.
- Proposta técnica local aprovada pelo solicitante em 12/12: inativar unidade/setor encerra vínculos vigentes com data/autoria; reativar unidade/setor não reabre vínculo, exigindo nova atribuição explícita.
- A matriz RBAC M06 exige escopo de unidade e setor. Atribuição de setor, isoladamente, não concede papel ou permissão.

## Modelo candidato

- `departments`: id, unit_id, name, status (`active|inactive`), version e autoria/horário do banco. Sem seed. Nome é rótulo local não homologado. FKs preservam unidade e impedem troca/deleção física; inativação preserva histórico; reativação não restaura atribuições.
- `user_department_assignments`: Auth user, unidade, setor, vínculo exato `user_unit_assignments.assignment_id`, início/fim e autoria. Atribuição tem histórico e só vale quando o vínculo exato de unidade e o setor permanecem ativos.
- A tabela de atribuições fica vazia, sem interface de escrita, policies ou grants. Não criar papéis nem `role_permissions`.
- Gestão candidata usa capacidades explícitas de M01 por unidade. Sem mapping/assignment/policy/grant positivo, a API falha fechada.
- Capacidade de leitura não é herdada de criar/editar/status. GET só retorna itens com `institution.departments.read`; sem leitura, itens permanecem vazios e a UI explica que a lista está oculta, mesmo que outra ação seja permitida.
- A autorização de domínio continua separada: operações M06 exigem capacidades de fila **e** vínculo setorial ativo. Vínculo setorial nunca substitui permissão por papel/ação.

## Segurança e gates

- RLS/FORCE RLS; sem policies/grants para API, sem mappings/assignments e sem `service_role`.
- Toda escrita de metadados exige AAL2, same-origin e ator Auth; status update tem capacidade distinta.
- Nenhum acesso transversal entre setores/unidades; conteúdo clínico é fora de escopo.
- A implementação local não equivale à homologação de D00-15/16. Nenhuma conta real deve receber vínculo ou capacidade.

## Aceite

- Constraints impedem setor/unidade inconsistente, vínculo de setor fora da unidade, período inválido e dois vínculos setoriais ativos duplicados para o mesmo vínculo-unitário/setor.
- Inativação fecha atribuições ativas com ator/tempo; reativação do setor não reabre histórico.
- Listagem/CRUD candidatos exigem capacidades específicas e não conseguem conceder acesso sem `role_permissions` e `user_roles` explicitamente aprovados.
- Resposta sem permissão de leitura não contém setor; a tela distingue lista oculta de lista vazia e não infere leitura a partir de create/update/status.
- Testes sintéticos verificam integridade, estado, vigência, bloqueios de API/RLS e ausência de dados seed.
