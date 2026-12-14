# Catálogo de funcionalidades por módulo — SIGS 2.1 + adendo 2.2

**Base de referência:** capítulos V do documento mestre SIGS 2.1. **Estado:** catálogo reestruturado e complementado com salvaguardas, limites e gates; não é transcrição literal nem homologação institucional. Funcionalidades futuras não estão autorizadas antes da sua parte e o texto não confirma implementação.

Cada módulo é entregue somente nos marcos e recortes de escopo indicados em `docs/00-governanca/ROADMAP.md` e nesta seção. M33 e M34 têm entregas divididas: Parte 08 cobre apenas notificações internas e indicadores operacionais básicos; Parte 15 cobre comunicação externa/integrações autorizadas; Parte 16 cobre BI avançado e impacto social. A divisão não antecipa funcionalidades nem altera os gates de homologação.

**Adendo 2.2:** informações operacionais de formulários recebidas da equipe Amigos Solidários em 03/12/2026. São requisitos candidatos à homologação; a documentação não confirma que estejam implementados nem autoriza coleta ou acesso.

## M01 — FUNDAÇÃO, AUTENTICAÇÃO E SEGURANÇA

### Requisitos

- Login individual;
- Recuperação de senha;
- Criação administrativa de usuários;
- Autenticação multifator;
- Controle de sessões;
- Cadastro de contas de usuários internos e vínculo mínimo com o registro funcional, sem duplicar a ficha completa de RH (M25);
- Atribuição de papéis RBAC e permissões explícitas, distinta de cargo funcional (M25);
- Permissões acumuláveis somente por atribuição explícita de múltiplos papéis; sem herança automática da hierarquia;
- Ativação e inativação;
- Revogação de sessões;
- Controle por setor;
- Controle por unidade;
- Registro de acessos;
- Auditoria;
- Configurações técnicas de autenticação/autorização próprias de M01 (políticas aprovadas de MFA, sessão e recuperação), sem catálogos operacionais de M02;
- Bloqueio de usuários desligados.

### Critérios de aceite

- Usuário autorizado consegue acessar o sistema;
- Usuário não autorizado é bloqueado;
- Acesso direto à API respeita as permissões;
- Após revogação/inativação no servidor, operações SIGS são negadas mesmo com JWT já emitido ainda não expirado; revogar refresh token não invalida retroativamente o JWT;
- Não existe inscrição pública de usuários;
- Toda operação relevante possui autoria.

### Pendências de fronteira para a Etapa 00

- “Cadastro de funções” precisa ser distinguido entre cargo/vínculo funcional e papel de autorização do sistema; não tratar os termos como sinônimos no modelo de dados.
- Fronteira candidata: M01 mantém identidade/estado institucional e da unidade e vínculos unidade–usuário; M02 mantém os parâmetros operacionais da unidade (serviços, setores, horários, categorias e prazos). Quem pode criar/inativar unidade e quais mudanças exigem aprovação continuam pendentes em D00-15.
- Configuração técnica de M01 limita-se a autenticação/autorização (MFA, sessão, recuperação e controles associados) com valores e perfis aprovados; catálogos e regras operacionais ficam em M02. Lista editável, responsáveis e alçadas ainda precisam de D00-15/16.

Essas fronteiras são propostas para eliminar sobreposição, não aprovações de alçada ou configuração. Não criar permissões, telas ou tabelas para resolver decisões pendentes por inferência; registrar a decisão e seu impacto no RBAC, DER, critérios e testes antes de homologar M01.

---

## M02 — CONFIGURAÇÕES OPERACIONAIS

O escopo funcional de M02 abrange os itens abaixo. Um funcionário só pode gerir cada catálogo/parâmetro quando tiver capacidade explícita e homologada para o recurso e a unidade aplicáveis; cargo de gerente, por si só, não concede acesso:

- Unidade ativa à qual cada configuração se aplica (referência de escopo; não cria/inativa unidade nem altera identidade ou estado de M01);
- Setores de M01 como referência operacional; M02 não cria/inativa setor nem altera sua identidade ou vínculo estrutural com a unidade;
- Serviços;
- Especialidades;
- Categorias;
- Motivos de visita;
- Origens;
- Catálogo de canais de contato disponíveis (não registra preferência individual nem autoriza envio; comunicação requer finalidade, base legal e preferências/autorizações aplicáveis por canal);
- Tipos de solicitação;
- Prioridades;
- Prazos;
- Horários;
- Motivos de cancelamento;
- Motivos de desistência;
- Tipos de resultado;
- Documentos necessários;
- Campos administrativos adicionais autorizados.

Além das 17 funções-base acima, M02 mantém, quando aprovados por D00-09 para unidade/serviço, os parâmetros temporais e operacionais consumidos pelos fluxos: calendário, fuso IANA, dias úteis/feriados/fechamentos, expediente, virada de dia e horário civil, capacidade/recursos, fila sem atribuição, critérios de desempate, unidade e relógio de prazos, pausas/retomadas/reaberturas e escalonamento/SLA. Valores específicos não são inferidos; filas, prazos, alertas e agendamentos só operam após homologação do fluxo consumidor. Expediente de unidade/serviço não é jornada/escala M25 nem disponibilidade de agenda M11.

Cada configuração precisa de identificador estável, estado e vigência definidos, autoria da mudança e histórico versionado conforme regra homologada. Definir se e quando pode reativar, alterar retroativamente ou encerrar vigência; mudanças não podem reescrever silenciosamente o significado de registros históricos. A atualização do parâmetro e sua trilha devem ser atômicas; exclusão física de configuração já referenciada é negada. Alçadas e acesso dependem de D00-15/16; retenção e descarte do histórico dependem de D00-03.

---

## M03 — CRM SOCIAL

### Cadastro de beneficiários

| Campo                      | Regra proposta                        |
| -------------------------- | ------------------------------------- |
| ID institucional           | Automático e obrigatório              |
| Nome completo              | Obrigatório no cadastro regular       |
| Nome social                | Opcional                              |
| CPF                        | Coleta e uso somente após finalidade/necessidade, base legal e retenção aprovadas (D00-03), além de autorização por perfil/ação/campo/escopo (D00-16); quando permitido e informado, validar e normalizar. Ausência continua permitida no cadastro provisório. |
| RG                         | Quando necessário                     |
| Data de nascimento         | Coletar somente se necessária a serviço/finalidade aprovada; não usar disponibilidade como justificativa. Preferir faixa etária quando a data exata não for necessária. |
| Idade                      | Derivar somente se necessária a finalidade aprovada; preferir faixa etária e não persistir idade exata sem necessidade. |
| Cartão SUS/CNS             | Quando necessário ao serviço de saúde |
| Telefone principal         | Quando disponível                     |
| Telefone secundário        | Opcional                              |
| WhatsApp                   | Quando disponível                     |
| E-mail/Gmail               | Opcional                              |
| CEP                        | Quando disponível                     |
| Logradouro                 | Quando disponível                     |
| Número                     | Quando disponível                     |
| Complemento                | Opcional                              |
| Bairro                     | Quando disponível                     |
| Cidade                     | Quando disponível                     |
| Estado                     | Quando disponível                     |
| Referência de endereço     | Quando necessária                     |
| Responsável legal          | Quando aplicável                      |
| Contato de emergência      | Quando necessário                     |
| Origem do primeiro contato | Registrar ou informar desconhecida    |
| Data do cadastro           | Definida pelo servidor a partir do relógio confiável, nunca do payload do cliente. |
| Funcionário responsável    | Atribuição funcional distinta do autor técnico da gravação (`created_by`). Seu preenchimento, vínculo válido e alçada dependem de regra homologada em D00-15/D00-16; não inferir a atribuição pelo usuário que está digitando. |
| Unidade de origem          | Derivada no servidor do contexto explícito de unidade ativa autorizado pelo vínculo M01; não aceitar substituição pelo cliente. |
| Situação cadastral         | Controlada                            |

O número do Cartão SUS não deverá ficar indiscriminadamente disponível a todos os funcionários.

**Condição geral de minimização dos campos:** expressões como “quando disponível”, “opcional” ou “quando aplicável” não autorizam coleta por conveniência. Cada campo pessoal exige finalidade/necessidade aprovada e acesso por campo/ação/escopo (D00-03/D00-16); dados reais permanecem bloqueados até o gate. Telefone, e-mail e WhatsApp são canais distintos: presença do valor não autoriza contato, e um número de telefone não implica uso de WhatsApp. Preferência/autorização de contato deve ser específica por canal e finalidade antes do envio. Endereço completo, referência e contato de emergência só entram se a modalidade de serviço exigir; endereço de visita/Home Care deve permanecer separado do cadastro geral. Nome de responsável legal só quando o tratamento de menor estiver aprovado em D00-04. Se a idade for suficiente, não persistir data de nascimento exata sem necessidade.

Na criação interativa, ator, instante e unidade de origem são metadados de proveniência definidos/verificados no servidor; não confiar em `created_by`, `created_at` ou `origin_unit_id` enviados pelo cliente. Exigir sessão válida e um contexto de unidade ativa autorizado; se ausente ou ambíguo, negar a gravação. Importações seguem o fluxo de proveniência separado aprovado em D00-12.

### Funcionalidades

- Cadastro;
- Edição;
- Pesquisa por nome;
- Pesquisa por CPF, somente após aprovar necessidade/finalidade, base legal e retenção (D00-03) e autorização de papel, ação, campo e escopo (D00-16). Não confirmar a existência nem revelar identidade/unidade de ficha fora do escopo do solicitante.
- Pesquisa por telefone;
- Pesquisa por identificador interno;
- Busca parcial de nomes;
- Cadastro provisório;
- Detecção de duplicidades;
- Unificação autorizada;
- Histórico de endereços;
- Histórico de contatos;
- Inativação;
- Reativação;
- Importação autorizada;
- Auditoria cadastral.

### Regras de identidade

- Validação de dígitos, normalização e unicidade institucional de CPF somente após aprovação de finalidade, base legal, retenção, escopo e controles (D00-03/D00-16); até lá, coleta, validação, busca e restrição ficam desativadas. Após aprovação, resposta de conflito não pode revelar existência, identidade ou unidade fora do escopo; resolução manual exige papel explicitamente autorizado;
- Telefone não será único;
- Cadastros sem CPF receberão identificadores permanentes;
- Unificações preservarão referências;
- Unificação exige revisão humana, autorização explícita e justificativa; a identidade absorvida não é apagada nem redirecionada silenciosamente. A operação deve ser atômica e idempotente, registrar origem/destino, ator, instante e referências afetadas, e permitir reversão somente por ação compensatória autorizada e auditada, após avaliar efeitos e alterações posteriores. Correspondência provável nunca inicia unificação automaticamente;
- Suspeitas de duplicidade exigirão revisão humana.

---

## M04 — ORIGENS E INDICAÇÕES

Registrar separadamente:

- Origem do primeiro contato;
- Canal de comunicação;
- Origem da visita;
- Origem da solicitação;
- Origem do encaminhamento recebido (como a pessoa chegou à instituição; não é o encaminhamento expedido em M08).

### Origens possíveis

- Indicação de amigos;
- Indicação de familiares;
- Indicação de beneficiários;
- Procura espontânea;
- Redes sociais;
- Google;
- WhatsApp;
- Divulgação impressa;
- Eventos;
- Escolas;
- Unidades de saúde;
- CRAS;
- CREAS;
- Instituições parceiras;
- Outros;
- Não informado.

A identificação de terceiros deverá ser limitada à finalidade assistencial.

“WhatsApp”, redes sociais, Google e similares podem identificar como a pessoa conheceu o serviço ou o canal usado no primeiro contato; registrar canal e origem/indicação em dimensões distintas e não inferir uma a partir da outra. A existência de uma origem/canal não autoriza comunicação de saída. Não registrar nome, contato ou identificador do indicante por padrão; se necessário a uma finalidade assistencial aprovada, justificar o campo e limitar acesso e retenção. Não haverá grafo de relações pessoais, ranking de influência política, rede eleitoral de indicações, perfilização ou inferência de intenção de voto.

M04 registra a origem recebida/entrada da pessoa. M08 registra um encaminhamento expedido pela equipe para um destino, ligado a solicitação e com resposta/desfecho. A mesma pessoa pode ter ambos como eventos diferentes; um não substitui nem duplica o outro. Q016 trata de chegada por encaminhamento recebido em M04, não de encaminhamento expedido em M08; evento e vínculo canônicos ainda dependem de homologação antes do DER/implementação.

---

## M05 — RECEPÇÃO

### Tela principal

- Busca rápida;
- Novo beneficiário;
- Novo check-in;
- Check-out;
- Nova solicitação;
- Agendamento;
- Fila;
- Encaminhamento;
- Pendências;
- Retornos;
- Solicitação Home Care;
- Solicitação de transporte;
- Inscrição em curso;
- Solicitação de benefício.

### Check-in

Registrar:

- Beneficiário;
- Unidade;
- Recepcionista;
- Data;
- Horário;
- Motivo;
- Modalidade;
- Serviços procurados;
- Agendamentos existentes;
- Prioridade administrativa aplicável.

### Check-out

Registrar:

- Horário de saída;
- Atendimentos realizados;
- Serviços não realizados;
- Motivo de eventual não atendimento;
- Retornos;
- Pendências;
- Responsável pelo encerramento.

A saída não deverá encerrar automaticamente protocolos pendentes.

### Exceções

- Saída esquecida;
- Desistência;
- Visita interrompida;
- Saída sem atendimento;
- Erro de horário;
- Check-in duplicado;
- Atendimento emergencial;
- Beneficiário sem documentação.

Correções relevantes exigirão justificativa.

---

## M06 — FILAS DE ATENDIMENTO

- Fila geral;
- Fila por setor;
- Fila por profissional;
- Fila por unidade;
- Ordem de chegada;
- Prioridades aplicáveis;
- Tempo de espera;
- Chamadas;
- Rechamadas;
- Transferências;
- Desistências;
- Encaixes;
- Reagendamentos;
- Controle de atendimento espontâneo.

### Status

- Aguardando;
- Chamado;
- Em atendimento;
- Transferido;
- Concluído;
- Desistente;
- Cancelado;
- Não compareceu.

O sistema deverá preservar cada passagem pela fila, inclusive transferências.

---

## M07 — SOLICITAÇÕES E PROTOCOLOS

Toda demanda deverá possuir registro rastreável.

### Campos

- Número de protocolo;
- Beneficiário;
- Categoria;
- Serviço solicitado;
- Canal de entrada;
- Descrição administrativa;
- Unidade;
- Setor;
- Responsável;
- Prioridade;
- Data de abertura;
- Prazo;
- Status;
- Documentação pendente;
- Histórico;
- Resultado;
- Data de encerramento.

### Status

- Aberta;
- Em triagem;
- Em análise;
- Aguardando documentação;
- Aguardando disponibilidade;
- Aguardando terceiros;
- Em execução;
- Parcialmente atendida;
- Resolvida;
- Indeferida;
- Cancelada;
- Reaberta.

### Funcionalidades

- Atribuição de responsável;
- Transferência;
- Alteração de prazo justificada;
- Comentários administrativos;
- Anexos autorizados;
- Resultados;
- Pendências;
- Reabertura;
- Histórico de transições;
- Alertas.

Solicitações resolvidas deverão possuir resultado documentado.

---

## M08 — ENCAMINHAMENTOS

- Beneficiário;
- Solicitação vinculada;
- Setor de origem;
- Setor de destino;
- Profissional responsável;
- Instituição externa, quando aplicável;
- Motivo administrativo;
- Data;
- Prazo;
- Aceite;
- Recusa justificada;
- Resultado;
- Retorno;
- Situação.

O sistema deverá diferenciar encaminhamento realizado de atendimento efetivamente recebido.

---

## M09 — ATENDIMENTOS E RESULTADOS

### Registro administrativo

- Beneficiário;
- Serviço;
- Profissional;
- Modalidade;
- Unidade;
- Solicitação;
- Visita;
- Agendamento;
- Horário de início;
- Horário de encerramento;
- Situação;
- Resultado administrativo;
- Retorno necessário;
- Pendências.

### Situações

- Programado;
- Aguardando;
- Iniciado;
- Interrompido;
- Realizado;
- Parcialmente realizado;
- Não realizado;
- Cancelado.

### Resultados

- Concluído;
- Parcialmente concluído;
- Necessita retorno;
- Encaminhado;
- Aguardando recurso;
- Demanda não atendida;
- Outros resultados configurados.

Os registros clínicos serão mantidos separadamente do registro administrativo.

### Pendências de definição para a Parte 06

A lista de situações/resultados acima é transcrita da fonte e ainda não define a máquina de estados. Homologar transições, motivos, resultados obrigatórios, relação com retorno/pendência e alçadas. Esclarecer se “Programado” é estado de agendamento (M11) ou do atendimento e se “falta” produz apenas evento de agenda ou algum registro administrativo. Definir a semântica de “profissional responsável” para serviços não clínicos; não criar conteúdo clínico em M09 nem presumir habilitação. Distinguir situação do atendimento de seu resultado.

---

## M10 — ACOMPANHAMENTOS E SLA

- Tarefas vinculadas à solicitação;
- Retornos;
- Prazos;
- Responsáveis;
- Cobrança de pendências;
- Escalonamento;
- Alertas;
- Controle de atrasos;
- Histórico de mudanças;
- Pausa justificada de prazo;
- Dias úteis;
- Resultado do acompanhamento.

A gerência deverá possuir uma visão de todas as demandas administrativas que precisam de atenção.

### Entrega por marco (recorte candidato)

- **Parte 05:** registrar acompanhamento manual ligado à solicitação, responsável, prazo, pendência e histórico. Não calcular atraso/SLA nem disparar alerta sem calendário, estados e regras homologados.
- **Parte 06:** registrar retorno e resultado do acompanhamento relacionado ao atendimento administrativo, sem converter resultado administrativo em resultado clínico.
- **Parte 08:** alertas internos e indicadores básicos são entregues pelos recortes M33/M34; só podem usar prazos, calendário, estados, escopo e fórmulas aprovados. Comunicação externa e automação avançada permanecem na Parte 15.

Essa divisão organiza dependências e não homologa regras de prazo, pausa, escalonamento ou métricas.

---

## M11 — AGENDA INTEGRADA

- Agenda diária;
- Agenda semanal;
- Agenda mensal;
- Agenda por setor;
- Agenda por profissional;
- Agenda presencial;
- Agenda domiciliar;
- Agenda externa;
- Horários disponíveis;
- Bloqueios;
- Férias;
- Ausências;
- Agendamentos recorrentes;
- Cancelamentos;
- Reagendamentos;
- Faltas;
- Encaixes;
- Lista de espera;
- Reserva de salas;
- Reserva de veículos;
- Disponibilidade de motoristas.

### Regras

- Impedir sobreposição incompatível de horários;
- Preservar histórico de cancelamentos;
- Identificar recursos indisponíveis;
- Permitir reatribuição autorizada;
- Não contabilizar agendamento como atendimento realizado.

### Pendências de definição para a Parte 07

Homologar grade, duração, intervalos, fuso, elegibilidade de conflitos, regras de recorrência, cancelamento, reagendamento, falta, encaixe, lista de espera e capacidade. Confirmar escopo de cada modalidade e recurso. Reserva de salas/veículos/motoristas não cria nem administra esses recursos; depende de cadastro, disponibilidade e alçada homologados. Agendas domiciliares/clínicas devem expor somente metadados necessários e não conceder acesso a prontuário.

---

## M12 — MEDICINA E ENFERMAGEM

- Cadastro clínico;
- Anamnese;
- Avaliação;
- Sinais vitais;
- Procedimentos;
- Evolução;
- Orientações;
- Prescrições autorizadas;
- Solicitação de exames, quando habilitado;
- Documentos clínicos;
- Encaminhamentos;
- Retornos;
- Alta.

A implantação dependerá da confirmação da habilitação dos profissionais e da homologação dos procedimentos clínicos aplicáveis. Cada leitura/escrita exige papel profissional explicitamente atribuído, habilitação vigente, vínculo assistencial, unidade, finalidade e escopo. Medicina e Enfermagem são domínios distintos; um papel não herda acesso ao outro.

### Pendências de definição para M12

Campos, transições, autoria/assinatura, correção/adendo, documentos, prazo de retenção e critérios de exame/prescrição ficam sujeitos a protocolo clínico institucional e autoridade profissional competente. O sistema não inventa orientação, diagnóstico, prescrição ou conduta, nem habilita função clínica sem configuração e profissional aprovados.

---

## M13 — PSICOLOGIA

- Avaliação inicial;
- Plano de acompanhamento;
- Sessões;
- Comparecimento;
- Faltas;
- Registro psicológico sigiloso;
- Evolução;
- Encaminhamentos;
- Reavaliações;
- Interrupções;
- Alta;
- Documentos psicológicos.

A psicologia presencial e domiciliar reutilizará a mesma identidade do beneficiário, mantendo segregação adequada dos registros. O conteúdo clínico permanece no domínio M13; agenda/rota/endereço operacional pertencem aos módulos de agenda/Home Care e não duplicam a nota psicológica.

### Pendências de definição para M13

Sigilo e classificação dos registros, vínculo terapêutico, campos/documentos, autoria, adendos, acesso excepcional, retenção e fluxo de alta dependem de responsável técnico e política institucional. Outros profissionais, Direção, Gerência e Super Admin não recebem conteúdo por hierarquia.

---

## M14 — FISIOTERAPIA

- Avaliação inicial;
- Avaliação funcional;
- Plano terapêutico;
- Procedimentos;
- Sessões previstas;
- Sessões realizadas;
- Materiais utilizados;
- Evolução;
- Reavaliações;
- Faltas;
- Retornos;
- Alta.

A modalidade presencial ou domiciliar será identificada em cada atendimento. O conteúdo clínico permanece em M14; agenda/rota operacional não substitui plano, sessão ou evolução e não concede acesso clínico.

### Pendências de definição para M14

Protocolos, habilitações, campos, procedimentos, materiais, autoria/adendos, retenção e critérios de conclusão/alta dependem de aprovação profissional. Consumo de estoque deve integrar M21 por evento autorizado, nunca por anotação clínica isolada ou sincronização presumida.

---

## M15 — HOME CARE

### Solicitação domiciliar

- Beneficiário;
- Endereço do atendimento;
- Serviço solicitado;
- Origem;
- Data;
- Avaliação profissional necessária;
- Disponibilidade;
- Situação.

### Plano operacional

- Profissional responsável;
- Modalidade;
- Frequência;
- Período;
- Horários;
- Necessidade de transporte;
- Recursos;
- Orientações logísticas necessárias.

### Atendimento domiciliar

- Data;
- Horário previsto;
- Profissional;
- Motorista, quando necessário;
- Veículo, quando necessário;
- Horário de saída;
- Horário de chegada;
- Check-in externo;
- Início do atendimento;
- Encerramento;
- Check-out externo;
- Resultado administrativo;
- Materiais utilizados;
- Ocorrências;
- Próximo atendimento.

### Situações externas

- Agendado;
- Equipe designada;
- Em deslocamento;
- Equipe no local;
- Em atendimento;
- Concluído;
- Beneficiário ausente;
- Endereço incorreto;
- Cancelado;
- Reagendado;
- Não realizado.

### Critérios de aceite

- Atendimento domiciliar utiliza cadastro único;
- Atendimento é relacionado à agenda;
- Horários são rastreáveis;
- Profissional registra sua própria atividade;
- Motorista não acessa prontuários;
- Cancelamentos preservam justificativa;
- Atendimento externo não duplica indicadores.

**Fronteira de estado:** “Concluído” em M15 encerra a operação logística/visita; não declara atendimento clínico realizado, resultado terapêutico ou alta. O profissional registra atividade e conteúdo clínico somente em M13/M14. Dados de endereço ficam disponíveis à designação ativa apenas pelo período e finalidade aprovados; histórico domiciliar não substitui endereço residencial.

### Pendências de definição para M15

Critérios de entrada/prioridade, necessidade de avaliação profissional, escopo da designação, fonte e validade do endereço da visita, autorização operacional da visita e contato por canal/finalidade, janelas de acesso, exceções (ausência/endereço incorreto/cancelamento), armazenamento offline, tempo de retenção e procedimentos de ocorrência dependem de homologação. Não ativar GPS contínuo; horários/localização somente em eventos necessários e autorizados.

---

## M16 — EQUIPES EXTERNAS

- Cadastro de equipes;
- Integrantes;
- Profissionais;
- Motoristas;
- Turnos;
- Atividades designadas;
- Agenda;
- Distribuição de serviços;
- Deslocamentos;
- Disponibilidade;
- Substituições;
- Ocorrências;
- Recursos necessários.

Uma equipe poderá possuir composição variável.

Não se presumirá que um motorista seja permanentemente vinculado a uma única especialidade. Integrantes, designações e substituições precisam de vínculo, atividade, unidade e vigência explícitos; ser membro da equipe não dá acesso aos demais atendimentos ou prontuários.

### Pendências de definição para M16

Homologar autoridade para formar equipes, papéis mínimos, escopo de turnos, disponibilidade, cobertura de substituições, conflito de capacidade, incidentes e limites de visibilidade entre integrantes. Designação a equipe não amplia habilitação profissional nem autorização de módulo.

---

## M17 — MOTORISTAS

### Jornada

- Horário de entrada;
- Horário de saída;
- Intervalos;
- Disponibilidade;
- Atividades realizadas.

### Deslocamento

- Número da atividade;
- Finalidade;
- Solicitante;
- Motorista;
- Veículo;
- Origem;
- Destino;
- Paradas;
- Equipe transportada;
- Horário de saída;
- Horário de chegada;
- Horário de retorno;
- Quilometragem inicial;
- Quilometragem final;
- Tempo de espera;
- Ocorrências.

### Abastecimento

- Veículo;
- Data;
- Quilometragem;
- Litros;
- Valor;
- Tipo de combustível;
- Estabelecimento;
- Comprovante.

### Interface

O painel do motorista deverá ser otimizado para celular, com poucos passos por operação.

Registros deverão ser realizados com o veículo estacionado em segurança. O sistema não deve incentivar interação durante a condução; não inferir localização contínua.

### Pendências de definição para M17

Alçadas de designação, tipos de deslocamento, transporte de beneficiários, dados mínimos de ocupantes, jornada/intervalos, correções de odômetro/horário, comprovação de abastecimento, ocorrências e fonte autorizada de localização dependem de D00-10/D00-19. Viagem não registra conclusão clínica.

---

## M18 — FROTA E LOGÍSTICA

### Cadastro de veículos

- Placa;
- Marca;
- Modelo;
- Ano;
- Categoria;
- Capacidade;
- Quilometragem;
- Seguro;
- Licenciamento;
- Documentação;
- Disponibilidade;
- Estado de conservação.

### Operação

- Reserva;
- Designação de motorista;
- Checklist;
- Saídas;
- Retornos;
- Rotas;
- Paradas;
- Deslocamentos;
- Abastecimentos;
- Consumo;
- Pneus;
- Manutenções;
- Avarias;
- Multas;
- Acidentes;
- Custos.

### Indicadores

- Quilômetros rodados;
- Consumo médio;
- Custo por quilômetro;
- Custo por veículo;
- Utilização;
- Disponibilidade;
- Manutenções pendentes;
- Tempo de deslocamento;
- Tempo de espera;
- Custo logístico por atendimento.

GPS contínuo não será implementado por padrão. Quilometragem calculada por hodômetro precisa ser distinguida de distância estimada por rota; consumo medido precisa ser distinguido de estimado; custo e disponibilidade só são válidos com fonte/evento, período, veículo e responsável rastreáveis.

### Pendências de definição para M18

Responsáveis por cadastro e liberação de veículo; estados, capacidade/ocupação, documentos e vencimentos; critérios de bloqueio; manutenção preventiva/corretiva e retorno ao serviço; sequência e correção de hodômetro; política de abastecimento/unidade/recibo; custo atribuível e rateio; retenção de multas/acidentes; localização e limites de acesso. Resolver D00-11/D00-19 antes de operar com dados reais. Indicadores gerenciais seguem M34/Parte 16 e não são homologados por esta parte.

---

## M19 — ASSISTÊNCIA E NÚCLEOS FAMILIARES

- Cadastro familiar;
- Responsável familiar;
- Integrantes;
- Dependentes;
- Endereço;
- Necessidades declaradas;
- Informações socioeconômicas necessárias;
- Solicitações;
- Benefícios recebidos;
- Avaliações;
- Encaminhamentos;
- Revisões;
- Acompanhamento.

A coleta de informações familiares deverá ser proporcional à finalidade do benefício solicitado. Parentesco, coabitação ou responsabilidade familiar não concede acesso automático ao cadastro, à avaliação ou ao benefício de outro integrante.

### Pendências de definição para M19

Finalidade e campos obrigatórios/opcionais por serviço; representação de menores e responsáveis; papéis que veem composição familiar; ciclo de revisão, correção, encerramento e retenção; separação de avaliação assistencial de conteúdo clínico. Não usar formulários genéricos para coletar dados sem finalidade aprovada.

---

## M20 — BENEFÍCIOS E CESTAS BÁSICAS

### Categorias

- Cestas básicas;
- Alimentos;
- Roupas;
- Agasalhos;
- Fraldas;
- Brinquedos;
- Materiais escolares;
- Kits de higiene;
- Outros benefícios.

### Fluxo

Solicitação → Avaliação → Aprovação → Reserva → Agendamento → Entrega → Comprovação → Encerramento.

### Registro de entrega

- Beneficiário;
- Núcleo familiar, quando aplicável;
- Benefício;
- Quantidade;
- Data;
- Horário;
- Autorizador;
- Responsável pela entrega;
- Origem do recurso;
- Comprovante;
- Resultado.

### Controles

- Entregas duplicadas;
- Reservas;
- Estoque disponível;
- Entregas parciais;
- Benefícios não retirados;
- Devoluções;
- Cancelamentos;
- Listas de espera;
- Critérios de elegibilidade versionados.

### Pendências de definição para M20

O fluxo é candidato e não autoriza concessão automática. Homologar critérios objetivos, evidências mínimas, períodos, prioridade/lista de espera, impedimentos, alçadas, segregação entre avaliador/aprovador/entregador, revisão/recurso, entregas parciais, cancelamento e não retirada. Nenhum critério pode usar apoio político/eleitoral ou inferir perfil; decisão deve ter explicação, versão da regra e revisão humana. Confirmar vínculo transacional da reserva/entrega com estoque e como evitar dupla concessão.

---

## M21 — ESTOQUE E ALMOXARIFADO

- Cadastro de produtos;
- Categorias;
- Unidade de medida;
- Código interno;
- Localização;
- Estoque mínimo;
- Estoque máximo;
- Estoque físico;
- Estoque disponível;
- Estoque reservado;
- Lotes;
- Validades;
- Entradas;
- Saídas;
- Transferências;
- Consumo;
- Distribuição;
- Devoluções;
- Perdas;
- Descartes;
- Inventários;
- Ajustes;
- Histórico.

Toda movimentação deverá possuir responsável, quantidade, motivo, origem e destino, quando aplicável.

### Pendências de definição para M21

Homologar unidades de medida/conversão, localização e escopo por unidade, lotes/validade, disponibilidade versus reserva, tipos de movimento, inventário/ajuste, dupla autorização, perda/descarte, devolução, transferência e tratamento de itens vencidos/danificados. Saldo deve ser reconciliável a partir do histórico; não corrigir saldo sobrescrevendo movimentos. Benefícios reservam/consomem estoque por operação atômica.

---

## M22 — DOAÇÕES E PARCEIROS

- Cadastro de doadores;
- Cadastro de parceiros;
- Pessoa física ou jurídica;
- Contatos autorizados;
- Tipo de contribuição;
- Doações financeiras;
- Doações materiais;
- Quantidade;
- Valor;
- Destinação;
- Recorrência;
- Restrições;
- Termos;
- Comprovantes;
- Histórico;
- Projetos em parceria.

Doadores e parceiros não terão login na primeira versão e não terão acesso automático aos dados dos beneficiários.

### Pendências de definição para M22

Homologar identificação e retenção de doadores/parceiros, preferências de contato, termos/restrições e destinação. Doação material gera recebimento auditável e movimento de estoque conciliado; doação financeira em M22 não substitui escrituração, conciliação, recibo fiscal ou prestação de contas do M28 (Parte 14). Comprovantes ficam privados. Nenhum doador/parceiro recebe identidade ou situação de beneficiário por padrão.

---

## M23 — CURSOS E EDUCAÇÃO

### Cadastro de cursos

- Nome;
- Descrição;
- Categoria;
- Professor;
- Carga horária;
- Duração;
- Conteúdo;
- Pré-requisitos;
- Capacidade;
- Dias;
- Horários;
- Local;
- Materiais;
- Critérios de conclusão.

### Turmas

- Turmas abertas;
- Turmas ativas;
- Turmas encerradas;
- Vagas;
- Matrículas;
- Lista de espera;
- Transferências;
- Reposição;
- Cancelamentos.

### Alunos

- Pré-inscrição;
- Matrícula;
- Documentação necessária;
- Responsável legal;
- Presenças;
- Faltas;
- Frequência;
- Avaliações;
- Desistência;
- Conclusão;
- Certificação.

### Diário de classe

- Professor;
- Turma;
- Data;
- Horário;
- Conteúdo ministrado;
- Alunos presentes;
- Alunos ausentes;
- Materiais;
- Ocorrências.

O SIGS é interno: pré-inscrição, matrícula, frequência e avaliação são registradas pela equipe autorizada; estudante/responsável não recebe conta ou portal na primeira versão.

### Pendências de definição para M23

Homologar catálogo de cursos, calendário, duração/carga horária, professor autorizado, capacidade, conflitos, períodos, lista de espera/transferência, documentação mínima, tratamento de menores/responsáveis, campos de avaliação, frequência, faltas, reposição, desistência, conclusão e certificação. Frequência e certificado devem usar aulas efetivamente elegíveis, não agendamentos/cancelamentos; critérios de conclusão são aprovados e versionados. Docente só acessa turmas/alunos no vínculo e período atribuídos; parentesco não abre dados fora da matrícula. Nenhuma regra, nota de corte ou critério acadêmico é inferido pelo catálogo.

---

## M24 — EVENTOS E AÇÕES SOCIAIS

- Cadastro de eventos;
- Mutirões;
- Palestras;
- Oficinas;
- Campanhas de arrecadação;
- Ações comunitárias;
- Capacidade;
- Inscrições internas;
- Equipe responsável;
- Lista de presença;
- Check-in;
- Recursos utilizados;
- Benefícios distribuídos;
- Custos;
- Resultados;
- Relatório pós-evento.

### Pendências de definição para M24

Homologar responsável, capacidade, inscrição interna, presença, acessibilidade, recursos, benefício distribuído, custo/fonte e conteúdo do relatório pós-evento. Evento não concede acesso aos inscritos nem transforma presença em atendimento/benefício; comunicação externa depende da Parte 15.

---

## M25 — RECURSOS HUMANOS

- Cadastro funcional;
- Cargo;
- Setor;
- Unidade;
- Tipo de vínculo;
- Data de admissão;
- Jornada;
- Escalas;
- Férias;
- Folgas;
- Ausências;
- Afastamentos;
- Substituições;
- Registro profissional;
- Documentos;
- Treinamentos;
- Atividades;
- Desligamento;
- Revogação de acesso.

### Pendências de definição para M25

Cadastro funcional é separado de conta, papel RBAC e sessão; desligamento deve encaminhar o fluxo de M01 sem duplicar ou contornar revogação. M25 não administra credenciais, papéis ou sessões. Acesso a dados de RH/documentos, jornada, afastamento e habilitação profissional é restrito por finalidade. Para ausências/afastamentos, a operação usa somente estado e período necessários; motivo clínico, diagnóstico, atestado ou conteúdo de saúde não integra escala operacional nem fica visível à gerência. Campos salariais e demais dados confidenciais permanecem negados sem finalidade, perfil e alçada específicos homologados.

---

## M26 — TAREFAS E PROCESSOS INTERNOS

- Criação de tarefas;
- Responsáveis;
- Prazos;
- Prioridades;
- Subtarefas;
- Checklists;
- Comentários;
- Anexos;
- Dependências;
- Aprovações;
- Tarefas recorrentes;
- Quadro Kanban;
- Histórico;
- Notificações;
- Relatórios.

### Status

- A fazer;
- Em andamento;
- Aguardando terceiros;
- Em revisão;
- Concluída;
- Cancelada.

A situação de atraso deverá ser calculada a partir do prazo, independentemente do status.

### Pendências de definição para M26

Homologar transições, responsáveis, delegações, dependências, aprovação, prazo/calendário, recorrência, anexos e retenção. Tarefa comum não representa aprovação financeira, atendimento clínico, incidente ou processo formal sem tipo/fluxo definido. Comentários/anexos respeitam classificação e delegação; notificações seguem M33 e não ampliam acesso.

---

## M27 — PATRIMÔNIO E MANUTENÇÃO

- Cadastro de bens;
- Número patrimonial;
- Número de série;
- Categoria;
- Data de aquisição;
- Valor;
- Origem;
- Unidade;
- Setor;
- Localização;
- Responsável;
- Garantia;
- Estado de conservação;
- Empréstimos;
- Transferências;
- Manutenção preventiva;
- Manutenção corretiva;
- Baixa;
- Inventário.

### Pendências de definição para M27

Homologar identificação patrimonial, distinção entre ativo/consumível, custodiante, localização, empréstimo/retorno, transferência/baixa, inventário, manutenção, garantia, evidências e alçadas. Mudanças de localização, custodiante e estado são eventos com antes/depois e autoria, não sobrescritas sem histórico. Definir relação canônica entre bem patrimonial e veículo de M18 para evitar duplicar identidade, manutenção ou custo; cada domínio mantém apenas os campos que lhe pertencem. Transferência, empréstimo e baixa sem permissão/aprovador nominal ficam negados; cargo não presume alçada. Alteração de valor e destino preserva histórico; não inferir depreciação, classificação contábil ou baixa fiscal sem política aprovada.

---

## M28 — FINANCEIRO

### Receitas

- Doações;
- Contribuições;
- Patrocínios;
- Recursos institucionais;
- Recursos vinculados;
- Outras receitas autorizadas.

### Despesas

- Aluguel;
- Energia;
- Água;
- Internet;
- Pessoal;
- Prestadores;
- Materiais;
- Equipamentos;
- Combustível;
- Manutenções;
- Benefícios;
- Despesas administrativas.

### Funcionalidades

- Contas a pagar;
- Contas a receber;
- Fluxo de caixa;
- Centros de custo;
- Orçamentos;
- Aprovações;
- Comprovantes;
- Conciliação;
- Despesas recorrentes;
- Relatórios;
- Prestação de contas.

O módulo será gerencial, sem substituir automaticamente obrigações contábeis ou fiscais.

### Pendências de definição para M28

D00-20 deve definir categorias, fontes, fundos vinculados, centros de custo, orçamento/competência, alçadas e segregação de criação/aprovação/pagamento, conciliação, ajustes/estornos, comprovantes, fechamento de período, exportações e prestação de contas. Sem regra/fonte/revisão, não declarar saldo conciliado, obrigação fiscal ou lançamento contábil oficial.

---

## M29 — DOCUMENTOS

- Termos;
- Autorizações;
- Declarações;
- Certificados;
- Comprovantes;
- Contratos;
- Regulamentos;
- Documentação funcional;
- Documentação patrimonial;
- Documentação de veículos;
- Documentação clínica segregada;
- Controle de validade;
- Versionamento;
- Modelos de documentos;
- Assinaturas, quando aplicável.

Anexos deverão possuir classificação de acesso e armazenamento privado.

### Pendências de definição para M29

Homologar classificação, donos/leitores, versão, validade, assinatura, retenção/descarte, bucket e exposição/cache por tipo documental. “Documentação clínica segregada” não transfere prontuário ou permissão ao repositório geral. Objetos ficam em buckets privados; leitura autenticada avalia a autorização em cada requisição. URL assinada é uma capacidade bearer que continua utilizável até expirar e não deve ser tratada como revogável imediatamente; se a política exigir revogação efetiva na próxima requisição, não usar URL assinada para aquele documento. A janela de exposição/cache, inclusive CDN/browser quando habilitados, precisa ser aceita e testada; nunca colocar link de acesso em notificação geral.

---

## M30 — OCORRÊNCIAS E INCIDENTES

### Tipos

- Acidentes;
- Ausências;
- Atrasos;
- Problemas estruturais;
- Falhas de equipamentos;
- Falhas de veículos;
- Interrupções de atendimento;
- Perdas;
- Extravios;
- Ocorrências externas;
- Falhas técnicas;
- Incidentes de segurança de dados.

### Registro

- Número da ocorrência;
- Data;
- Horário;
- Local;
- Categoria;
- Responsável pelo registro;
- Descrição necessária;
- Providências;
- Responsável pela resolução;
- Prazo;
- Resultado;
- Histórico.

### Pendências de definição para M30

Homologar severidade, triagem, prazos, evidências, responsável e resposta para incidente operacional e de segurança. Incidente de dados é restrito ao grupo de resposta designado; não incluir segredos ou narrativa clínica em log/tarefa geral nem revelar investigação ao alvo sem procedimento aprovado.

---

## M31 — OUVIDORIA E SATISFAÇÃO

- Reclamações;
- Elogios;
- Sugestões;
- Denúncias;
- Avaliações;
- Protocolos;
- Registro identificado ou confidencial; relato anônimo somente após aprovação do modelo D00-22 e verificação de que autenticação, logs, metadados, notificações e retenção não permitem reidentificação incompatível com a promessa de anonimato;
- Encaminhamentos;
- Prazos;
- Responsáveis;
- Respostas;
- Resolução;
- Indicadores.

O registro será realizado por equipe autorizada, sem necessidade de login do beneficiário.

### Pendências de definição para M31

Homologar classificação/confidencialidade, triagem, impedimento/conflito de interesse, responsável, prazos, resposta, recurso, retenção e tratamento de relatos anônimos conforme D00-22. Uma submissão por funcionário autenticado pode deixar vínculo identificável em autenticação, logs ou telemetria; ocultar identidade do relator da equipe de apuração é confidencialidade, não prova de anonimato. Até validar e homologar o modelo ponta a ponta, desabilitar a opção e não rotular o fluxo como anônimo; só admitir modalidade identificada/confidencial se também homologada. Registro é feito por equipe interna; portal/canal público e envio externo dependem de autorização própria.

---

## M32 — COMUNICAÇÃO INSTITUCIONAL

### Canais futuros

- WhatsApp Business;
- E-mail;
- SMS;
- Notificações internas.

### Finalidades

- Confirmação de agendamento;
- Lembrete;
- Cancelamento;
- Reagendamento;
- Disponibilidade de vaga;
- Confirmação de matrícula;
- Aviso de benefício;
- Solicitação de documentação;
- Retorno de protocolo;
- Pesquisa de satisfação.

### Controles

- Modelos de mensagem;
- Histórico de envio;
- Situação de entrega;
- Falhas;
- Preferências de contato;
- Autorizações e bases legais;
- Restrição de informações sensíveis.

Não haverá mensagens eleitorais originadas do banco assistencial.

---

## M33 — AUTOMAÇÕES E NOTIFICAÇÕES

### Gatilhos

- Solicitação criada;
- Solicitação sem responsável;
- Prazo próximo;
- Prazo vencido;
- Check-out esquecido;
- Cadastro duplicado;
- Atendimento cancelado;
- Falta de profissional;
- Beneficiário ausente;
- Vaga disponível;
- Estoque mínimo;
- Produto vencendo;
- Benefício não retirado;
- Veículo indisponível;
- Manutenção próxima;
- Documento vencendo;
- Falha técnica;
- Falha de backup.

### Requisitos

- Notificações por responsável;
- Preferências configuráveis;
- Escalonamento;
- Registro de envio;
- Confirmação de leitura interna;
- Tratamento de falhas;
- Prevenção de notificações duplicadas.

### Entrega por marco

Parte 08: somente notificações internas/in-app para eventos de fluxos já homologados, idempotentes, com destinatário autorizado e conteúdo mínimo; nenhum e-mail, SMS, integração externa ou automação avançada. Parte 15 habilita comunicação institucional externa e integrações após seus gates. Gatilhos, destinatários, preferências, retenção e escalonamento permanecem sujeitos à homologação.

---

## M34 — BUSINESS INTELLIGENCE

- Dashboard executivo;
- Dashboard operacional;
- Dashboard de recepção;
- Dashboard de saúde;
- Dashboard Home Care;
- Dashboard de transporte;
- Dashboard de cursos;
- Dashboard de benefícios;
- Dashboard de estoque;
- Dashboard financeiro;
- Dashboard territorial agregado;
- Metas;
- Indicadores;
- Comparação de períodos;
- Capacidade operacional;
- Demanda reprimida;
- Funil de atendimento;
- Relatórios personalizados;
- Qualidade dos dados;
- Impacto social.

### Entrega por marco

Parte 08: somente indicadores operacionais básicos, agregados, com fonte, período, escopo e fórmula homologados. O percentual Q249 permanece candidato e exige denominador/catálogo aprovados. Impacto social (Q009), análise territorial de subatendimento (Q018), variação avançada (Q242), metas, capacidade e relatórios personalizados pertencem à Parte 16; crescimento Q134 também não será satisfeito por simples contagem/tendência. Não classificar ou recomendar com dados insuficientes.

---

## M35 — INTELIGÊNCIA ARTIFICIAL GERENCIAL

Módulo futuro, sujeito à homologação.

- Consultas gerenciais em linguagem natural;
- Geração assistida de relatórios;
- Identificação de tendências;
- Previsões de demanda;
- Análise de capacidade;
- Alertas de inconsistência;
- Análise de indicadores;
- Avaliação de metas.

A IA deverá utilizar fontes autorizadas, apresentar limitações e distinguir fatos de estimativas.

Não realizará diagnósticos, decisões clínicas, classificação eleitoral ou concessão autônoma de benefícios.

## Critérios candidatos de aceite por módulo

**Estado:** critérios derivados do catálogo para fechar lacunas de cobertura; são candidatos, não aprovados. Antes do marco correspondente, cada item deve ser decomposto em cenários positivos e negativos com dados fictícios, resultado mensurável e evidência. Regras institucionais, profissionais, prazos e alçadas não definidos permanecem bloqueadores; este quadro não os decide.

| Módulo | Critério candidato verificável |
|---|---|
| M01 Fundação | Autenticação, ciclo de vida do usuário, papéis explícitos e isolamento são verificados nos canais aplicáveis; negar por padrão e auditar tentativas relevantes. Critério detalhado em `docs/05-qualidade/CRITERIOS_DE_ACEITE.md`. |
| M02 Configurações | Parâmetros versionados por unidade/recurso e valores D00-09 (calendário/fuso, expediente, capacidade/fila, prioridades, prazos e SLA) só são configurados após homologação; permissões são explícitas, consumidores usam opções ativas autorizadas e referências históricas são preservadas. M02 não altera identidade estrutural de unidade/setor; expediente não substitui jornada M25 nem agenda M11; canal/origem não autorizam contato nem substituem evento M04; campos extras exigem allowlist. |
| M03 CRM social | Cadastro mínimo, validação de identificadores, busca e correções respeitam escopo; possível duplicidade sinaliza revisão e nunca executa merge automático. |
| M04 Origens e indicações | Origem/referral é registrada e consultável no escopo permitido; alteração preserva histórico e não permite inferir ou expor dados de terceiros fora da finalidade aprovada. |
| M05 Recepção | Check-in, alterações justificadas e check-out mantêm cronologia; repetição incompatível é tratada sem duplicar visita nem encerrar automaticamente protocolo. |
| M06 Filas | Entrada, chamada, transferência, desistência e conclusão preservam eventos e posição conforme regra homologada; acesso se limita à unidade/setor autorizado. |
| M07 Solicitações e protocolos | Criação gera identificador rastreável; transições inválidas e encerramento sem resultado exigido são bloqueados; reabertura mantém histórico. |
| M08 Encaminhamentos | Encaminhamento identifica origem, destino, motivo, estado e responsável conforme política aprovada; acesso e retorno não ampliam permissão por si só. |
| M09 Atendimentos e resultados | Atendimento administrativo distingue realizado, falta e cancelamento; resultado e responsável exigidos são validados e nenhum registro administrativo se apresenta como clínico. |
| M10 Acompanhamentos e SLA | Pendência, responsável, prazo, pausa e conclusão são rastreáveis; indicadores de prazo usam calendário e estados homologados e reproduzem fixture determinística. |
| M11 Agenda | Disponibilidade, reserva, conflito, cancelamento e reagendamento mantêm histórico; dupla reserva incompatível é impedida e visualização respeita profissional, unidade e escopo aprovados. |
| M12 Medicina e enfermagem | Somente profissional habilitado e vinculado acessa registros da própria competência; prontuário e eventos clínicos ficam segregados da operação administrativa e da outra profissão. |
| M13 Psicologia | Sessões e evoluções permanecem sigilosas e acessíveis somente por vínculo profissional autorizado; relatórios gerenciais não expõem conteúdo ou identidade reidentificável. |
| M14 Fisioterapia | Avaliação, plano, sessão e evolução são vinculados ao atendimento e profissional autorizados; histórico clínico não é inferido de evento logístico. |
| M15 Home Care | Designação, deslocamento/chegada, atendimento e ocorrência são eventos distintos; ausência ou falha logística não cria conclusão clínica. Critérios específicos existentes também precisam de homologação. |
| M16 Equipes externas | Escala e designação são válidas para unidade, período e atividade; membro da equipe acessa apenas tarefa atribuída, sem herança de permissões dos demais. |
| M17 Motoristas | Jornada, veículo, quilometragem, saída/chegada e ocorrência são atribuídos e cronológicos; motorista vê somente dados logísticos mínimos da viagem designada, sem prontuário ou CRM amplo. |
| M18 Frota e logística | Disponibilidade, manutenção e alocação impedem uso de veículo indisponível; hodômetro e custos têm origem rastreável e não são calculados a partir de eventos incompatíveis. |
| M19 Assistência e famílias | Composição familiar e avaliação têm finalidade, autoria e escopo de caso; parentesco não concede acesso automático e dados clínicos permanecem protegidos. |
| M20 Benefícios | Critério e decisão aprovados são reproduzíveis; reserva, entrega e comprovante não se duplicam, e operador não autoaprova quando segregação for exigida. |
| M21 Estoque | Entradas, lotes, reservas, baixas e inventários mantêm saldo conciliável; concorrência não permite saldo negativo ou baixa duplicada. |
| M22 Doações e parceiros | Doação, origem, recebimento e destinação têm trilha e conciliação; parceiro externo não recebe login nem dados pessoais sem autorização específica. |
| M23 Cursos e educação | Matrícula, capacidade, turma, frequência e certificação respeitam períodos e responsáveis; dados de menores têm escopo próprio e docente acessa somente turmas atribuídas. |
| M24 Eventos e ações sociais | Capacidade é aplicada atomicamente sob concorrência; inscrição/check-in são idempotentes e correções/cancelamentos mantêm histórico. Voluntário acessa somente tarefa/turno atribuído e dados mínimos. Presença não cria atendimento ou benefício; estoque/benefício/custo têm fonte canônica em M20/M21/M28; encerramento reconcilia recursos e não declara impacto causal. |
| M25 Recursos humanos | Jornada, escala, vínculo e desligamento têm vigência e acesso restrito; salários e documentos confidenciais ficam negados sem autorização específica. |
| M26 Tarefas e processos internos | Estado e responsável são rastreáveis; atribuição permite somente ações explicitamente concedidas e não abre anexos ou processos fora do escopo. |
| M27 Patrimônio e manutenção | Ativo, alocação, inspeção e manutenção preservam histórico; baixa ou transferência exige alçada aprovada e autoria registrada. |
| M28 Financeiro | Receitas, despesas, conciliação e ajustes mantêm documento/origem e segregação; soma reproduz fixture e transações individuais não vazam para perfis de painel agregado. |
| M29 Documentos | Bucket público é vedado para documentos pessoais/sensíveis; leitura direta autenticada do objeto reavalia RLS. URL assinada só pode ser emitida após autorização, funciona como capacidade bearer até expirar e pode ter cache residual; não prometer revogação imediata e não usá-la quando essa garantia for necessária. |
| M30 Ocorrências e incidentes | Relato pode ser criado sem liberar investigação; providências e resolução ficam restritas, com auditoria e sem copiar conteúdo clínico desnecessário. |
| M31 Ouvidoria e satisfação | Caso, confidencialidade/anonimato, responsável e prazo seguem fluxo aprovado; nenhuma promessa de anonimato antes de D00-22 e prova do modelo, e impedidos não leem nem decidem casos. |
| M32 Comunicação institucional | Envio usa finalidade, canal, destinatário e preferência válidos; falha e entrega ficam rastreáveis, sem conteúdo sensível ou mensagem eleitoral. |
| M33 Automações e notificações | Gatilho elegível produz no máximo o envio previsto, registra falha e evita duplicidade; destinatário e conteúdo obedecem às permissões atuais no momento do envio. |
| M34 Business Intelligence | Métrica reproduz fonte, período, filtros e denominador aprovados; agregação respeita limiar de privacidade e exportação/linha individual permanece negada por padrão. |
| M35 Inteligência Artificial gerencial | Resposta usa apenas fontes e permissões autorizadas, distingue dado de estimativa e permite revisão humana; não executa decisão clínica, política ou concessão automática. |

## Adendo SIGS 2.2 — formulários informados pela equipe

### Formulários e campos recebidos

Os nomes e campos abaixo foram encaminhados pela equipe em 03/12/2026. `Data do cadastro` é registrada automaticamente pelo servidor. F01–F08 devem compartilhar a identidade central M03 e abrir solicitações vinculadas ao serviço; não se cria uma ficha de beneficiário por formulário.

| ID | Formulário | Campos informados |
|---|---|---|
| F01 | Falar com Santiago (atendimento institucional) | Data automática, indicação, nome, endereço, bairro, data de nascimento, telefone |
| F02 | Falar com Márcia (atendimento profissional) | Data automática, indicação, nome, RG, CPF, data de nascimento, Cartão SUS, endereço, bairro, CEP, telefone |
| F03 | Currículo | Data automática, indicação, nome, endereço, bairro, data de nascimento, telefone |
| F04 | Psicologia presencial | Data automática, indicação, nome, RG, CPF, data de nascimento, Cartão SUS, endereço, bairro, CEP, telefone, profissional designado |
| F05 | Fisioterapia presencial | Mesmos campos informados para F04 |
| F06 | Psicologia Home Care | Mesmos campos informados para F04 |
| F07 | Fisioterapia Home Care | Mesmos campos informados para F04 |
| F08 | Equipamentos hospitalares | Data automática, indicação, nome, endereço, telefone, equipamento solicitado |

| Campo | F01 institucional | F02 profissional | Currículo | Saúde/Home Care | Equipamentos |
|---|---:|---:|---:|---:|---:|
| Data do cadastro (automática) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Indicação | ✓ | ✓ | ✓ | ✓ | ✓ |
| Nome | ✓ | ✓ | ✓ | ✓ | ✓ |
| RG | — | ✓ | — | ✓ | — |
| CPF | — | ✓ | — | ✓ | — |
| Data de nascimento | ✓ | ✓ | ✓ | ✓ | — |
| Cartão SUS | — | ✓ | — | ✓ | — |
| Endereço | ✓ | ✓ | ✓ | ✓ | ✓ |
| Bairro | ✓ | ✓ | ✓ | ✓ | — |
| CEP | — | ✓ | — | ✓ | — |
| Telefone | ✓ | ✓ | ✓ | ✓ | ✓ |
| Profissional designado | — | — | — | ✓ | — |
| Equipamento solicitado | — | — | — | — | ✓ |

### Regras comuns de implementação candidatas

- Pesquisar a pessoa antes do cadastro e reutilizar os dados centrais já existentes, conforme campos e método de pesquisa autorizados.
- Permitir múltiplas solicitações para o mesmo beneficiário sem criar identidade duplicada.
- Carregar formulário segundo serviço e versão vigente; campos de versões antigas continuam interpretados conforme sua versão original.
- Solicitar apenas os campos necessários à finalidade e ainda não disponíveis com qualidade suficiente.
- Persistir autoria, horário e unidade de origem no servidor.
- Separar dados cadastrais/administrativos de conteúdo clínico.
- Não criar conta, portal, pré-cadastro ou autoatendimento para beneficiários.
- Não utilizar indicação para prioridade, acesso a benefício, ranking de influência política ou finalidade eleitoral.

RG, CPF, Cartão SUS, nascimento, endereço, telefone e campos clínicos não podem ser coletados só porque constam do formulário. Necessidade, finalidade, base legal, acesso por campo, retenção e salvaguardas precisam ser homologados antes de ativá-los. Profissional designado deve ter vínculo funcional ativo e permissão explícita. Quando necessário à finalidade, os campos de saúde do F02 são exibidos apenas a usuários autorizados; as decisões de dados/permissão permanecem pendentes.

### M36 e M37 — propostas de expansão ainda não homologadas

**M36 — Currículos e Empregabilidade (proposto):** receber currículo; escolaridade, formação, área de interesse, experiência, disponibilidade e cursos; armazenar eventual PDF em local privado; acompanhar análise, oportunidade, encaminhamento autorizado, entrevista e retorno. Encaminhamento a empresa exige autorização específica e finalidade de empregabilidade. Contratação só conta após confirmação. Campos complementares e documento são candidatos, não parte do formulário oficial F03 até aprovação.

**M37 — Equipamentos Hospitalares e Assistivos (proposto):** receber pedido conforme F08. Controle patrimonial individual, código, tipo, marca/modelo, estado, origem, estoque, beneficiário vinculado, entrega, empréstimo, devolução, higienização, manutenção e baixa são propostas adicionais. Equipamento indisponível não pode ser reservado; itens aguardando higienização/manutenção ficam indisponíveis; devolução deve registrar condição e a destinação exige alçada aprovada. Não presumir que todos os equipamentos serão reutilizáveis ou emprestados.

### Regras novas do adendo (propostas; pendentes de homologação)

| ID | Regra candidata |
|---|---|
| RN081 | Cada serviço possuirá formulário específico e versionado. |
| RN082 | Dados existentes deverão ser reaproveitados. |
| RN083 | A data de registro será gerada automaticamente. |
| RN084 | A origem da solicitação será registrada separadamente da origem cadastral. |
| RN085 | Uma pessoa poderá possuir múltiplas solicitações simultâneas. |
| RN086 | Campos obrigatórios dependerão do serviço solicitado. |
| RN087 | Campos clínicos serão exibidos somente para perfis autorizados. |
| RN088 | O profissional designado deverá possuir vínculo funcional ativo. |
| RN089 | Alterações de profissional preservarão o histórico. |
| RN090 | Solicitações de atendimento institucional possuirão protocolo próprio. |
| RN091 | Currículos serão armazenados em ambiente privado. |
| RN092 | Encaminhamentos profissionais possuirão finalidade autorizada. |
| RN093 | Contratação somente será contabilizada mediante confirmação. |
| RN094 | Equipamentos reutilizáveis possuirão identificadores individuais. |
| RN095 | Equipamentos indisponíveis não poderão ser reservados. |
| RN096 | Empréstimos possuirão responsável e registro de entrega. |
| RN097 | Devoluções deverão registrar as condições do equipamento. |
| RN098 | Equipamentos que necessitem de higienização ou manutenção não estarão disponíveis. |
| RN099 | A indicação não será critério de preferência política ou concessão de benefícios. |
| RN100 | Alterações nos formulários deverão preservar registros históricos. |

O baseline passa a registrar 37 módulos, 280 questionamentos gerenciais e 100 regras candidatas, mantendo os 18 marcos. Q251–Q280 são propostas do solicitante em 14/12/2026; seus indicadores/fórmulas e os novos módulos exigem homologação; o registro não significa implementação nem liberação de acesso.
