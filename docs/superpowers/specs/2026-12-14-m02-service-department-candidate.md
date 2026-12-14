# M02 — Associação de serviços a setores (candidato local)

## Objetivo

Permitir que fluxos com escopo de setor, em especial M06, comprovem que um serviço pertence à unidade e ao setor selecionados. Associação serviço–setor é uma regra derivada da matriz RBAC unidade+setor e permanece candidata até homologação institucional.

## Contrato candidato

- Um serviço pode estar associado a zero ou mais setores da mesma unidade; um setor pode oferecer vários serviços.
- `service_departments` registra períodos explícitos da associação: service, department, unit, version, início/fim e autoria. Referências compostas impedem misturar unidades; períodos encerrados preservam histórico e não são reabertos. Uma nova associação cria novo período.
- A tabela não recebe seed nem associação ativa. Sem associação ativa, o serviço não aparece em seletores operacionais e operações M06 falham fechadas.
- Capacidade candidata própria: `config.services.departments.manage`; não atribuir a papéis/usuários. `config.services.manage` não é herdada para essa relação.
- GET limita-se a serviço e unidade informados, retorna somente setores ativos e associações vigentes conforme autorização read do catálogo M02. POST/PATCH exigem AAL2, same-origin, `config.services.departments.manage`, unidade ativa e departamento ativo da mesma unidade.
- O catálogo GET `/api/units/[unitId]/services` aceita filtro opcional `departmentId`; quando fornecido, retorna somente serviços ativos com associação vigente explícita ao setor e à unidade. Sem o filtro, segue a leitura unitária atual e não pode ser usado para selecionar serviço em fluxo de setor.
- Não há DELETE físico, policies, grants, `service_role`, usuário/vínculo/atribuição, ou dados seed. RLS/FORCE e privilégios API permanecem fechados.
- M06 consulta existência da associação ativa somente dentro de RPC transacional SECURITY DEFINER privado; nenhuma role API recebe SELECT/EXECUTE. M06 não consegue criar, editar nem terminar associações.

## Segurança e gates

- O código de permissão entra apenas no catálogo. Sem mapping/assignment/policy/grant positivo, a API é inacessível.
- Produção, Supabase hospedado e GitHub/Vercel não são tocados. A implementação local não homologará D00-09/15/16 nem cria associações reais.
- Histórico mantém autoria e horário do servidor. Encerramento usa compare-and-swap pela versão. Encerrar setor ou serviço não apaga associação nem cria associação implícita na reativação.

## Aceite

- Constraints/FKs provam service, department e unit iguais; impedem associação se serviço, setor ou unidade estiver inativo; impedem períodos duplicados ativos.
- Encerramento compara versão esperada e é imutável após concluir; autoria e horário vêm da sessão/relógio do servidor.
- API exige autorização explícita separada, valida payload e versão, sem acesso ao conteúdo fora do escopo; acesso continua negado sem configuração homologada.
- UI mostra a associação candidata e não transforma falhas de autorização em dados/sucesso.
- Testes sintéticos verificam integridade, lifecycle, isolamento, AAL2/RBAC, concorrência e ausência de grants/seeds.
