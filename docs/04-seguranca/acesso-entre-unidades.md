# Acesso administrativo entre unidades — SIGS 2.1

**Estado:** regra alinhada às decisões do responsável; parâmetros institucionais complementares pendentes.
**Padrão:** negar por padrão. O acesso próprio da unidade também exige perfil, ação, vínculo e finalidade autorizados.

## Regras confirmadas

1. Não há compartilhamento automático entre unidades.
2. Um funcionário solicita acesso para **um beneficiário específico**. O grant é destinado a **um funcionário específico**, sem concessão em massa por papel. Proposta a homologar em D00-17: o solicitante é o próprio destinatário; pedidos em nome de outra pessoa ficam desativados até a instituição decidir se aceita delegação e definir a alçada.
3. O escopo potencial é somente a linha do tempo administrativa daquele beneficiário. A leitura exige cumulativamente a capacidade `beneficiary.admin_timeline.read` atribuída ao destinatário e o grant válido e específico; o grant não autoriza edição, exportação, documentos ou recursos de outros módulos, salvo se houver permissão independente e explícita para a ação.
4. O funcionário destinatário precisa manter suas próprias permissões de função, unidade e módulo. O grant apenas satisfaz a condição de compartilhamento; capacidade sem grant e grant sem capacidade negam a leitura interunidades.
5. O Diretor aprova a solicitação de outro funcionário. Se o Diretor for o destinatário, o Super Admin aprova a solicitação com metadados mínimos (referência opaca exclusiva daquele pedido, unidades, escopo, código de finalidade/motivo, solicitante e prazo); a referência não é reutilizável entre pedidos nem permite consultar o beneficiário. Não mostrar nome, contato, endereço, resumo ou histórico. O aprovador não recebe texto livre do solicitante: a taxonomia de códigos e validações deve ser homologada na Etapa 00. A aprovação não fornece ao Super Admin acesso ao conteúdo. A exceção do Super Admin vale somente quando o Diretor é o destinatário; pedidos iniciados por outra pessoa para um funcionário ficam desativados até D00-17 definir se a delegação será permitida e quem aprovará, sem fallback automático para o Super Admin.
6. Solicitante não aprova a própria solicitação. Aprovação, consulta, alteração, revogação e tentativas negadas geram auditoria sem copiar conteúdo clínico para o log.
7. O grant tem início e vencimento obrigatórios, pode ser revogado antes do vencimento e nega acesso imediatamente quando expirado ou revogado. Não há renovação automática.
8. Nenhum grant administrativo libera prontuário, sessão psicológica, diagnóstico, informação clínica, arquivo clínico ou conteúdo educacional/financeiro. A linha do tempo omite eventos clínicos e qualquer sinal da sua existência: título, especialidade, serviço, contagem, resumo, marcador de evento oculto ou lacuna identificável. Autorizações clínicas e de outros módulos são avaliadas separadamente.

## Fluxo de autorização

`Solicitar → validar identidade/vínculo/função → aprovação apropriada → ativação com prazo → consulta administrativa auditada → expiração ou revogação`

| Caso | Solicitante/destinatário | Aprovador | O que o aprovador pode ver |
|---|---|---|---|
| Acesso temporário para funcionário | Funcionário específico | Diretor | Metadados mínimos da solicitação |
| Acesso temporário para o próprio Diretor | Diretor | Super Admin | Metadados mínimos e referência opaca exclusiva do pedido, sem conteúdo nem possibilidade de correlacionar outros pedidos do mesmo beneficiário |
| Solicitação em nome de outro funcionário | Solicitante diferente do destinatário | Não definido; manter inativa até D00-17 homologar delegação e alçada | Não encaminhar automaticamente ao Super Admin nem exibir conteúdo do beneficiário |
| Acesso pretendido pelo Super Admin a histórico administrativo | Super Admin | Não definido nesta decisão; negar até processo institucional separado | Nenhum conteúdo até autorização específica |
| Solicitação do próprio aprovador ou sem responsável válido | Qualquer | Rejeitar/negar | Metadados estritamente necessários à decisão e auditoria |

## Requisitos do registro de grant

Campos candidatos, sujeitos ao DER e revisão de segurança: `id`, `beneficiary_id`, `source_unit_id`, `requesting_unit_id`, `receiving_unit_id`, `receiving_user_id`, `scope` (enum fixo `administrative_timeline_read`), códigos controlados de `purpose` e `reason`, `requested_by`, `approved_by`, `status`, `starts_at`, `expires_at`, `created_at`, `approved_at`, `revoked_at`, `revoked_by`, `revocation_reason`. O vínculo real ao beneficiário fica protegido no registro; para o aprovador, a interface/notificação deve usar referência opaca exclusiva por solicitação, sem endpoint de resolução e sem reaproveitamento entre pedidos. Eventual correlação em auditoria fica fora da tela de aprovação e exige permissão própria, justificada e auditada. Não exibir texto livre ao Super Admin; formato e taxonomia dos códigos aguardam homologação. `receiving_role_id` não é permitido para este fluxo, pois o destinatário decidido é uma pessoa específica.

**Refinamento de menor privilégio para homologação:** cada grant cobre uma única `source_unit_id` e uma única `receiving_unit_id`. Se o atendimento exigir histórico administrativo de mais de uma unidade de origem, cada origem requer grant próprio. Essa restrição evita que um pedido sobre uma unidade libere acidentalmente toda a história institucional.

Política de autorização deve exigir simultaneamente: sessão válida; usuário ativo; grant aprovado, iniciado, não expirado e não revogado; correspondência de beneficiário, unidade de origem, destinatário e unidade de destino; vínculo ativo do usuário à unidade de destino; permissão independente de leitura administrativa; escopo permitido; finalidade válida. A projeção da linha do tempo remove eventos clínicos antes de paginar, contar ou calcular resumos, para que sua existência não seja inferível. O backend/SQL aplica a regra a consultas, APIs, views/RPCs, relatórios e Storage; a interface não é barreira de segurança.

A decisão de grant, vínculo, papel e estado de usuário deve refletir o estado atual em toda nova operação protegida, sem cache que mantenha acesso após revogação. Revogar o grant bloqueia novas consultas SIGS ainda que o JWT previamente emitido continue dentro da validade criptográfica; conferir `session_id`/estado atual quando a política exigir sessão ativa. URLs assinadas já emitidas, downloads concluídos e requests em andamento têm limites próprios: não considerar grant revogado como mecanismo de recolhimento de bytes já entregues; documentar e homologar qualquer janela residual antes de habilitar arquivos.

## Testes planejados (não executados)

| ID | Cenário | Resultado requerido |
|---|---|---|
| TC053 | Unidade A consulta próprio dado administrativo, com permissão | Permitido e auditado conforme classe de evento |
| TC057 | Funcionário da unidade B tenta ler histórico de A sem grant; depois com grant válido sem `beneficiary.admin_timeline.read`; depois com ambas as condições válidas | Cada condição isolada é negada; somente capacidade explícita + grant coincidente permitem a linha do tempo administrativa indicada |
| TC065 | Outro funcionário tenta reutilizar o grant ou o destinatário tenta aplicá-lo a outro beneficiário/unidade | Negado |
| TC070 | Funcionário tenta usar grant da origem A para ler evento da origem C | Negado; precisa de grant separado para cada origem |
| TC066 | Grant ainda não iniciado, expirado, revogado ou suspenso | Negado imediatamente segundo o estado atual |
| TC067 | Solicitação sem motivo/finalidade codificados, prazo ou beneficiário específico | Rejeitada sem criar grant ativo |
| TC064 | Solicitante tenta aprovar a própria solicitação | Negado e auditado |
| TC062, TC069 | Diretor é destinatário | Só Super Admin pode aprovar; recebe metadados mínimos sem texto livre ou conteúdo. Depois da aprovação, tentativa de leitura do histórico por UI/API/RPC/view/relatório/Storage continua negada e auditada; a aprovação não dá acesso ao histórico |
| TC057, TC068 | Grant tenta liberar prontuário, sessão, diagnóstico ou arquivo clínico; linha do tempo contém evento clínico | Negado; evento e sinais da existência ficam invisíveis, sem placeholder, contagem ou lacuna |
| TC054–TC055, TC071 | API, RPC, view, busca, relatório, exportação ou Storage tenta contornar o grant | Negado sem vazamento indireto; URL já assinada segue apenas sua janela residual documentada |
| TC066, TC071 | Revogação é confirmada e operação tenta usar JWT anterior | Leituras seguintes negadas pelo estado atual; evento de revogação auditado; JWT não reabre acesso |
| TC051, TC059 | Usuário inativo, sem sessão, anônimo ou sem papel/vínculo exigido | Negado |

## Pendências de desenho (mantêm o acesso negado até homologação)

Etapa 00 deve determinar prazo máximo, unidade de tempo/fuso horário, forma de solicitar, códigos controlados de finalidade/motivo, substituição temporária do Diretor, se solicitações por terceiros são permitidas e, em caso positivo, a alçada independente quando o Diretor for o solicitante, processo de emergência, política de retenção da auditoria e tratamento de indisponibilidade. Até homologação, exigir solicitante=destinatário; nunca conceder grant por omissão. O Super Admin não recebe caminho de leitura de conteúdo por ser aprovador; sua exceção de aprovação continua restrita ao caso em que o Diretor é o destinatário.
