# Catálogo candidato de canais de contato

## Intenção

Desenvolver a função M02 de administrar quais canais estão disponíveis em cada unidade, em schema/API/UI locais. Isso não representa preferência ou consentimento de uma pessoa nem autoriza, configura ou executa comunicação.

## Escopo

- Cada item pertence a uma unidade e contém apenas identificador, nome, estado, versão, autoria e horários do banco.
- Códigos candidatos próprios: `config.contact_channels.read_active` e `config.contact_channels.manage`.
- Leitura operacional vê somente itens ativos; gestão explícita pode listar itens ativos/inativos, criar item e editar/inativar.
- A versão é otimista e cada gravação produz snapshot append-only na mesma transação.
- Reativação permanece bloqueada até definição D00-09. Não há vigência retroativa, preferências individuais, consentimentos, destinatários, mensagens, envio, seed institucional, mapping RBAC, atribuições de usuários, policies ou grants.
- Unidade inativa não pode ser consultada nem alterada. Todas as rotas exigem AAL2 e origem segura em leituras/gravações conforme os guards existentes.
- Aplicar e testar somente na stack Supabase local. Acesso positivo continua negado até homologação institucional.

## Requisitos preservados

- A função catalogada em `docs/01-requisitos/CATALOGO_FUNCIONALIDADES.md` diz que o catálogo representa disponibilidade; comunicação exige finalidade, base legal e preferências/autorizações separadas.
- A matriz RBAC usa permissões independentes por recurso e não permite herança hierárquica nem uma permissão genérica para catálogos.
- Ciclo de vida, retenção e taxonomia de auditoria ainda dependem de D00-03/09/16/18; TC074 segue pendente.

## Escolha técnica

Criar tabela e histórico específicos para `contact_channels`, seguindo o padrão já validado em `services`, com capacidades específicas e unidade obrigatória. Uma tabela universal de catálogos misturaria escopos e consumidores ainda não definidos; valores pré-carregados inventariam opções institucionais. O armazenamento local permite integrar/testar o candidato sem liberar acesso operacional.

## Critérios de aceite

- Migration append-only local aplica e reverte pelo fluxo transacional normal; nenhum role mapping, user-role, policy ou privilégio positivo é criado.
- API/UI cobrem consulta ativa, gestão explicitamente autorizada, criação com estado explícito, atualização versionada, conflito 409, escopo de unidade e bloqueio de reativação.
- Histórico é atômico e imutável; payloads rejeitam campos extras e não incluem dados de contato, consentimento ou comunicação.
- Testes unitários/API/UI e pgTAP verificam os casos positivos sintéticos, negativas e invariantes de schema; suíte integrada/lint/typecheck/build passam.
- Checklist marca a função como candidata local, sem homologação nem implantação hospedada.
