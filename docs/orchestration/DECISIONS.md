# Decisões e regras de execução

Atualizado: 2026-12-18 UTC.

## Confirmadas

- Desenvolvimento local/DEV com dados sintéticos; Production como gate separado.
- Permissões explícitas por função, sem herança automática.
- Acesso entre unidades caso a caso, autorizado e auditado.
- F01–F08 vieram da equipe; manter sua origem distinta das propostas do solicitante.
- Manter os 18 marcos; adendo proposto registra 37 módulos, 280 questões e 100 regras.
- GitHub é o registro externo revisável; código candidato segue em branch e Draft PR.
- Draft PR #1 está aberto, com 46 arquivos, head 30750bc4e45d8258877383f022011de0bcc3d7da, base main 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a.
- CI run #11 falhou; correções permanecem locais.
- Não mesclar main, liberar Production, abrir acessos ou aplicar migration hospedada sem aprovação específica.

## Aguardando homologação

RBAC completo; necessidade e retenção dos dados; valores operacionais de agenda e catálogos; compartilhamento de currículos; operação de equipamentos; M36/M37 e RN081–RN100.

## Registro objetivo de decisões institucionais pendentes

Responder por identificador com decisão, responsável institucional e data. Até lá, manter os controles descritos em “Confirmadas” e os fluxos afetados fail-closed.

| ID | Decisão necessária e evidência | Impacto/dependências | Opções | Recomendação técnica | Evidência de resolução |
|---|---|---|---|---|---|
| D-01 | Aprovar o baseline por requisito, critérios de aceite e relação entre SIGS 2.1 aprovado e adendo 2.2 proposto. O baseline atual distingue 35/250/80 de 37/280/100; Q251–Q280 e RN081–RN100 ainda são propostas. | Impede classificar requisitos e homologar marcos com rastreabilidade institucional. Afeta todos os módulos e os 18 marcos. | Ratificar 2.1 e manter 2.2 como proposta; ou aprovar/revisar formalmente partes específicas do adendo. | Manter 2.1 como único escopo aprovado até ratificação expressa do adendo; documentar aceite por requisito/marco. | Aprovação institucional identificável, versão do baseline e critérios/marcos ratificados registrados. |
| D-02 | Definir autoridade e allowlist de campos para leitura/criação/alteração de beneficiário, incluindo finalidade, necessidade, acesso e retenção de dados sensíveis. Decisão M05 já proíbe duplicar dados centrais em solicitações; CPF/RG/Cartão SUS seguem ocultos/rejeitados. | Bloqueia ativação do cadastro M01/M03 e alterações centrais; solicitações M07 permanecem limitadas aos campos já permitidos. | Manter campos sensíveis fora do fluxo; ou aprovar campos/finalidade/roles/retention específicos por escrito. | Manter o conjunto mínimo não sensível e não habilitar PII até aprovação de finalidade, retenção, papéis e auditoria before/after. | Matriz campo→finalidade→papel→retenção→auditoria aprovada; autoridade responsável definida. |
| D-03 | Ratificar papéis, permissões explícitas, escopo por unidade/departamento e atores autorizados para o RBAC/RLS. O código candidato mantém grants, policies e EXECUTE fechados; não há herança automática. | Bloqueia leitura/escrita operacional em M01–M11 e a jornada integrada; risco de acesso indevido se inferido. | Aprovar matriz de papéis/permissões/escopos; ou manter fluxos sem acesso até validação. | Aprovar uma matriz mínima por operação e unidade, com negação por padrão, MFA/AAL2 e trilha de auditoria; não conceder permissões por função presumida. | Matriz assinada, casos positivos/negativos e validação independente de RLS/grants. |
| D-04 | Autorizar especificamente o lote/versionamento de migrations M01–M07 (exclui M08), reconciliação do histórico hosted, e aplicação no projeto Supabase DEV sintético. A leitura 2026-12-18 encontrou 5 migrations, 0 tabelas públicas operacionais e 1 tabela privada de recuperação vazia; há migrations locais ainda não aplicadas. | Bloqueia schema operacional hosted e verificação de persistência M01–M11; aplicação cega pode divergir o histórico. | Autorizar plano versionado após preflight/dry-run; ou manter somente validação local até decisão. | Aprovar lista explícita de migrations e procedimento de reconciliação; executar inventário/dry-run antes de qualquer escrita. Nunca incluir M08 sem decisão própria. | Aprovação de escopo/projeto/versões; plano revisado; aplicação DEV registrada e validação pós-migration. |
| D-05 | Definir valores operacionais de agenda e catálogos (incluindo dados iniciais, autoridade de alteração e escopo por unidade). | Bloqueia concluir fluxos de configuração e agendamento dependentes desses valores; não deve ser resolvido por rótulos ou defaults arbitrários. | Aprovar valores/fontes e responsáveis; ou manter esses campos indisponíveis no fluxo operacional. | Definir catálogo mínimo governado, versionado e com responsável; não introduzir valores de demonstração como configuração real. | Catálogos/valores aprovados, fonte e responsável definidos; regras de alteração registradas. |
| D-06 | Definir se e em quais condições haverá compartilhamento de currículos e operação/saída de equipamentos. | Bloqueia compartilhamento entre setores/unidades e fluxos de equipamentos nos módulos dependentes; impacto de privacidade e responsabilização. | Não compartilhar/operar até aprovação; ou aprovar escopo, papéis, finalidade e trilha específicos. | Manter isolamento; exigir autorização específica por finalidade, destinatário, escopo e auditoria antes de habilitar troca. | Decisão formal por fluxo, roles/escopos, retenção e controles de auditoria. |
| D-07 | Homologar ou rejeitar M36/M37 e RN081–RN100 do candidato 2.2. Esses itens não pertencem ao baseline SIGS 2.1 aprovado. | Define se os dois módulos e 20 regras adicionais entram no escopo oficial, no roadmap e no cálculo de aceite. | Manter como proposta; ou aprovar/revisar formalmente o adendo. | Manter fora do escopo aprovado e sem aceite técnico oficial até ratificação expressa. | Decisão formal sobre versão do adendo, módulos, regras, critérios de aceite e marcos afetados. |
| D-08 | Fechar a configuração de autenticação DEV para uso exclusivamente interno. O último registro de prontidão indica cadastro público habilitado e alerta de proteção contra senhas vazadas desabilitada; o endpoint `/api/ready` permanece 503. | Bloqueia a prontidão DEV e enfraquece a garantia de acesso interno. A proteção contra senhas vazadas pode não estar disponível no plano atual. | Administrador DEV desabilita signup público e valida; manter DEV indisponível até configuração; ou aprovar previamente ambiente/plano compatível para controles ainda indisponíveis. | Desabilitar cadastro público por configuração suportada e manter readiness fechado até rechecagem; não compensar limitação de plano com alteração de código que simule a proteção. | Evidência administrativa de signup fechado; verificação da configuração de senha; `/api/ready` retorna 200 somente após todos os controles aplicáveis passarem. |

### Gate técnico DEV — autorização específica ainda pendente

`SIGS-CORE-DEV-E2E-001` continua bloqueado: consentimento genérico para desenvolvimento sintético não define lista de migrations, reconciliação do histórico, autoridade/allowlist de campos nem matriz RBAC/RLS/grants/EXECUTE. São necessárias aprovações explícitas para o lote M01–M07 (M08 excluído) e para cada acesso/RPC que será habilitado no projeto DEV identificado. Até receber essas decisões, testes locais isolados permanecem com dados sintéticos e os grants/RLS/EXECUTE hosted ficam fechados. Não há escrita hospedada autorizada por inferência.

## M05 — cadastro único e auditoria de alteração (decisão operacional local, 14/12/2026)

- Proibido copiar endereço, bairro, nascimento, telefone ou CEP para `requests`; esses dados pertencem ao beneficiário central.
- Não habilitar coleta/alteração desses campos até homologar um fluxo de update central com before/after e autoria auditáveis. O mecanismo de auditoria existente só cobre snapshots de unidade; não criar evento ad hoc para beneficiários.
- CPF/RG/Cartão SUS permanecem ocultos e rejeitados até aprovação específica de finalidade, necessidade, acesso e retenção.
- A origem recebida dos formulários não define obrigatoriedade por campo; não tornar campos obrigatórios por inferência. M03 deve validar data real ao implementar gravação central; os campos não são aceitos pelo endpoint de solicitação neste candidato.
- Enquanto pendente, o endpoint M07 aceita apenas vínculo pessoa/formulário, indicação e equipamento solicitado de F08. Isso é candidato parcial, sem acesso institucional/grants/RLS ou homologação.


