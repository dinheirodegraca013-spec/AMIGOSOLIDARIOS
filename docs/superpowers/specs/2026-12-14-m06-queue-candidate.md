# M06 — Fila de atendimento (candidato local)

## Objetivo

Entregar uma fila operacional mínima por unidade e setor, preservando cada passagem e o histórico de chamadas/transferências. A implementação é candidata local com dados sintéticos; não libera acesso institucional nem altera Supabase hospedado ou Production.

## Requisitos explícitos do catálogo

- Consultar fila por unidade, setor e serviço; ordem de chegada é determinada pelo horário do banco.
- Criar entrada espontânea vinculada a beneficiário, setor e serviço explicitamente associado a esse setor na mesma unidade.
- Registrar chamadas, rechamadas, início/fim de atendimento, transferência, desistência, cancelamento e não comparecimento.
- Estados permitidos: `waiting`, `called`, `in_service`, `transferred`, `completed`, `withdrawn`, `cancelled`, `no_show`.
- Cada transferência encerra a passagem anterior e cria uma nova passagem, sem apagar histórico.
- Transições candidatas restritas: `waiting→called`; `called→called` somente por rechamada registrada; `called→in_service`; `in_service→completed`; `waiting|called→withdrawn`; `waiting|called→cancelled`; `called→no_show`; `waiting|called|in_service→transferred` seguido de nova passagem `waiting`. Estados terminais não reabrem; não existe ação genérica para trocar estado.
- Não expor conteúdo clínico, dados de contato, descrição narrativa ou métricas/tempo estimado de espera.
- Para selecionar serviço no fluxo de setor, exigir também `config.services.read_active` e consultar o catálogo com `departmentId`; não listar serviços somente unitários.
- A lista de setores do seletor M06 retorna apenas setores ativos vinculados ao usuário autenticado por períodos ativos exatos de unidade e setor; a consulta não cria nem altera vínculos e exige as permissões M06 de leitura e identidade.

## Decisões de implementação limitadas

- Usar dois recursos candidatos: `queue.entries.read` e `queue.entries.manage`, sem atribuí-los a papéis. Consulta/gestão que mostra nome exige também `beneficiary.identity.read` na mesma unidade; sem ambas as capacidades, falha fechada.
- Toda escrita exige sessão AAL2 e origem/transporte same-origin; unidade precisa estar ativa; serviço e beneficiário devem pertencer à unidade indicada.
- Criar os estados acima e transições necessárias à interface. Nenhuma ordenação por prioridade, regra de empate, capacidade, horário, SLA, reabertura, encaixe, agenda, atribuição profissional, transferência entre unidades ou automação será implementada antes de D00-09/15.
- Transferência permitida somente para outro serviço ativo da mesma unidade; nova passagem começa em `waiting`. A passagem anterior fica `transferred`.
- Gravações usam transação, autor/timestamp do servidor e versão otimista; eventos são append-only. Sem policies, grants, assignments, seeds ou uso de `service_role`.
- Enquanto as permissões não forem homologadas e atribuídas, nenhuma conta real recebe acesso. A tela indica que é um candidato local e não contém conteúdo clínico.

## Fora de escopo

Prioridades, ordem preferencial, tempo exibido de espera, chamadas externas, agendamento, identificação não resolvida, relatórios, exportação, fila clínica, mensagens e integração automática com recepção/check-out.

## Aceite

- Transições e transferências preservam histórico e rejeitam estado inválido, versão obsoleta e serviço/unidade incompatíveis.
- RLS/FORCE RLS ativa; API sem policies/grants e sem mapeamentos/atribuições RBAC.
- Cada caso e passagem registra unidade e setor. Toda consulta e mutação exige RBAC explícito da unidade e, separadamente, o vínculo setorial ativo exato do funcionário. Ausência de associação explícita serviço–setor também nega.
- A UI seleciona serviços por `GET /api/units/[unitId]/services?departmentId=...`, exigindo leitura M02 e retornando apenas associações vigentes.
- A associação M02 `service_departments` é candidata local derivada da regra RBAC de unidade+setor; a tabela permanece vazia, sem API de escrita/grants/policies ou mapeamentos. Transferências só aceitam serviço ativo associado ao mesmo setor; não inferir associação.
- A associação serviço–setor não é uma decisão institucional homologada. Enquanto semântica e acessos aguardam homologação, filas permanecem indisponíveis.
- Testes locais sintéticos cobrem isolamento, AAL2, unidade ativa, permissões independentes, transições, idempotência da chamada e histórico; migrations só na stack local.
- Testes de API/UI, lint, typecheck e build passam; revisão independente não encontra bypass concreto.
