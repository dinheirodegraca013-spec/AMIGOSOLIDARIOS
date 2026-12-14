# Regras de negócio — SIGS 2.2 (adendo proposto)

**Base de referência:** capítulo IX do documento mestre SIGS 2.1. **Estado:** redações revisadas para explicitar salvaguardas e decisões pendentes; não são transcrição literal nem homologação institucional. A numeração mantém a rastreabilidade com a fonte.

- **RN001** — Cada beneficiário possuirá identificador permanente.
- **RN002** — Somente após finalidade, base legal, retenção e acesso aprovados (D00-03/D00-16), CPF informado poderá ser validado, normalizado e único dentro da instituição; até lá, coleta, validação, busca e restrição de unicidade permanecem desativadas.
- **RN003** — Será permitido cadastro provisório sem CPF.
- **RN004** — Unificação de cadastros será autorizada e auditada.
- **RN005** — Um beneficiário poderá frequentar múltiplas unidades.
- **RN006** — Históricos entre unidades não serão liberados automaticamente.
- **RN007** — Uma visita poderá gerar várias solicitações.
- **RN008** — Uma visita poderá gerar vários atendimentos.
- **RN009** — Uma solicitação poderá existir sem visita presencial.
- **RN010** — Encerrar visita não encerrará automaticamente protocolos.
- **RN011** — Toda solicitação deverá possuir acompanhamento.
- **RN012** — Solicitação resolvida deverá possuir resultado.
- **RN013** — Mudanças de status respeitarão transições válidas.
- **RN014** — Correções relevantes exigirão justificativa.
- **RN015** — Todo atendimento possuirá modalidade e responsável.
- **RN016** — Agendamento não será contabilizado como atendimento realizado.
- **RN017** — Atendimento cancelado não será contabilizado como concluído.
- **RN018** — Agendamentos incompatíveis serão bloqueados.
- **RN019** — Benefícios seguirão critérios objetivos.
- **RN020** — Entregas vinculadas a estoque gerarão movimentação correspondente.
- **RN021** — Entregas duplicadas serão bloqueadas.
- **RN022** — Cancelar reserva liberará o estoque correspondente.
- **RN023** — Estoque não poderá apresentar saldo negativo.
- **RN024** — Matrículas respeitarão capacidade autorizada.
- **RN025** — Certificados dependerão dos critérios de conclusão.
- **RN026** — Motoristas acessarão somente informações necessárias à logística.
- **RN027** — Veículos indisponíveis não poderão ser reservados.
- **RN028** — Quilometragem final não será inferior à inicial, salvo correção auditada.
- **RN029** — Atendimentos domiciliares possuirão registros operacionais próprios.
- **RN030** — Atendimentos externos não duplicarão contagem de pessoas.
- **RN031** — Função gerencial não concederá acesso clínico automático.
- **RN032** — Acesso clínico dependerá de habilitação e vínculo assistencial.
- **RN033** — Desligamento revogará refresh tokens/sessões renováveis e impedirá novas operações SIGS após a atualização do estado de acesso no servidor. JWT já emitidos podem permanecer criptograficamente válidos até `exp`; políticas/API devem revalidar estado atual e negar a operação sem aguardar essa expiração. Não afirmar que o token emitido foi invalidado retroativamente.
- **RN034** — Usuários não poderão elevar seus próprios privilégios.
- **RN035** — Exportações pessoais exigirão autorização específica.
- **RN036** — Catálogos e parâmetros operacionais M02 terão capacidade explícita por recurso e unidade, autoria e ciclo de vida/versionamento aprovados; mudanças não reescreverão silenciosamente referências históricas nem permitirão exclusão física de configuração referenciada. Valores e semântica temporal dependem de D00-09; alçadas e acesso dependem de D00-15/16.
- **RN037** — Serviços desativados permanecerão no histórico.
- **RN038** — Operações simultâneas preservarão integridade.
- **RN039** — Falhas de integração não gerarão duplicidades.
- **RN040** — Movimentações financeiras possuirão autoria.
- **RN041** — Movimentações patrimoniais possuirão responsável.
- **RN042** — Indicadores distinguirão pessoas, visitas e atendimentos.
- **RN043** — Desenvolvimento utilizará dados fictícios.
- **RN044** — Produção dependerá de autorização.
- **RN045** — Benefícios não dependerão de apoio político.
- **RN046** — Dados assistenciais não alimentarão cadastros eleitorais.
- **RN047** — Registros respeitarão políticas de retenção.
- **RN048** — Cada parte será homologada antes da próxima.
- **RN049** — Operações críticas possuirão auditoria.
- **RN050** — Demandas encerradas incorretamente permitirão revisão autorizada.
- **RN051** — SIGS será exclusivamente interno.
- **RN052** — Beneficiários não possuirão credenciais.
- **RN053** — Não haverá cadastro público de usuários.
- **RN054** — Criação de acessos dependerá de autorização.
- **RN055** — Cadastros e agendamentos serão realizados pela equipe autorizada.
- **RN056** — Beneficiários poderão exercer seus direitos pelos canais institucionais.
- **RN057** — Desativar funcionário não remove automaticamente os registros históricos nem a autoria de suas operações; conservação, anonimização ou eliminação obedecem à retenção homologada (RN047/D00-03).
- **RN058** — Recepção será a porta de entrada operacional padrão.
- **RN059** — Profissionais responderão administrativamente à gerência.
- **RN060** — Recepção não terá autoridade clínica.
- **RN061** — Telefone compartilhado não será tratado como duplicidade automática.
- **RN062** — Check-in duplicado incompatível deverá ser bloqueado.
- **RN063** — Transferências entre filas preservarão sequência e autoria dos eventos durante o prazo de retenção homologado (RN047/D00-03).
- **RN064** — Check-out corrigido exigirá justificativa.
- **RN065** — Atendimento interrompido registrará motivo.
- **RN066** — Cancelamento identificará responsável e motivo.
- **RN067** — Reagendamento preservará vínculo com agendamento anterior.
- **RN068** — Endereço Home Care poderá diferir do endereço residencial principal.
- **RN069** — Histórico de endereço utilizado em atendimento deverá ser preservado pelo prazo necessário.
- **RN070** — Motoristas não confirmarão conclusão clínica.
- **RN071** — Profissionais não confirmarão deslocamentos em nome de motoristas sem procedimento autorizado.
- **RN072** — Uma rota poderá conter múltiplos destinos.
- **RN073** — Um deslocamento poderá atender múltiplas atividades autorizadas.
- **RN074** — Custos compartilhados não serão contabilizados em duplicidade.
- **RN075** — Alterações concorrentes deverão ser detectadas.
- **RN076** — Operações críticas deverão possuir idempotência.
- **RN077** — Anexos serão armazenados de forma privada.
- **RN078** — Relatórios agregados deverão evitar reidentificação.
- **RN079** — A falta legítima de documentação não será considerada erro automático.
- **RN080** — Nenhum indicador poderá apresentar dado fictício como real.

## Regras RN081–RN100 — propostas do solicitante em 14/12/2026

**Fonte:** proposta de ampliação de escopo enviada pelo solicitante em 14/12/2026. **Estado de todas as regras:** pendente de homologação institucional; não tratar como aprovadas, implementadas ou autorizadas para uso real. F01–F08 são os formulários recebidos da equipe em 03/12/2026, enquanto estas regras e os módulos M36/M37 são propostas complementares.

- **RN081** — Cada serviço possuirá formulário específico e versionado.
- **RN082** — Dados existentes deverão ser reaproveitados.
- **RN083** — A data de registro será gerada automaticamente.
- **RN084** — A origem da solicitação será registrada separadamente da origem cadastral.
- **RN085** — Uma pessoa poderá possuir múltiplas solicitações simultâneas.
- **RN086** — Campos obrigatórios dependerão do serviço solicitado.
- **RN087** — Campos clínicos serão exibidos somente para perfis autorizados.
- **RN088** — O profissional designado deverá possuir vínculo funcional ativo.
- **RN089** — Alterações de profissional preservarão o histórico.
- **RN090** — Solicitações de atendimento institucional possuirão protocolo próprio.
- **RN091** — Currículos serão armazenados em ambiente privado.
- **RN092** — Encaminhamentos profissionais possuirão finalidade autorizada.
- **RN093** — Contratação somente será contabilizada mediante confirmação.
- **RN094** — Equipamentos reutilizáveis possuirão identificadores individuais.
- **RN095** — Equipamentos indisponíveis não poderão ser reservados.
- **RN096** — Empréstimos possuirão responsável e registro de entrega.
- **RN097** — Devoluções deverão registrar as condições do equipamento.
- **RN098** — Equipamentos que necessitem de higienização ou manutenção não estarão disponíveis.
- **RN099** — A indicação não será critério de preferência política ou concessão de benefícios.
- **RN100** — Alterações nos formulários deverão preservar registros históricos.

## Controle

Mudanças em regra exigem origem, justificativa, impacto em partes e atualização da matriz de rastreabilidade. Regras com dados pessoais, saúde, menores, benefícios, aprovação ou exclusão exigem revisão de privacidade e segurança.
