# Fluxos operacionais — SIGS 2.1

**Estado:** fluxos-base transcritos e organizados para homologação; exceções e prazos locais precisam ser definidos.

## 1. Recepção presencial

1. Funcionário autentica e escolhe unidade/setor autorizados.
2. Localiza cadastro institucional; se não existir, cria cadastro regular ou provisório conforme dados disponíveis.
3. Registra origem e motivo administrativo, sem diagnóstico.
4. Abre visita e check-in; registra uma ou mais necessidades como solicitações independentes.
5. Encaminha cada solicitação ao setor/serviço autorizado e fila adequada.
6. Registra check-out; protocolos e pendências permanecem abertos até resolução própria.

## 2. Solicitação e protocolo

**Fluxo ilustrativo candidato, não máquina de estados homologada:** abertura → triagem/análise → atribuição → execução ou espera → resultado e encerramento conforme estado permitido. O catálogo M07 lista estados mais específicos; a relação entre eles, estados terminais e condições de reabertura deve ser fechada antes da implementação.

Toda solicitação tem pessoa ou vínculo institucional permitido, origem, unidade, categoria, responsável, prazo, histórico de estados e resultado ao resolver. Solicitações podem ser abertas sem visita presencial. Transferências preservam o histórico e exigem responsável de destino. Estado terminal não apaga atividade anterior; reabertura depende de autorização e auditoria. Prazo, pausa, calendário útil, transições e resultado obrigatório seguem regras ainda pendentes de homologação, não inferências deste fluxo.

## 3. Atendimento e resultado

Agendamento, comparecimento, execução e resultado são objetos/eventos distintos. O atendimento administrativo do MVP registra modalidade, responsável, início/fim operacional e resultado administrativo. Nenhum prontuário, diagnóstico ou nota de sessão é criado na Parte 06. Registro clínico só existe nas partes M12–M15, sob permissão profissional própria.

## 4. Agenda e fila

Recepção verifica disponibilidade e conflito antes de agendar. Cancelamento registra ator e motivo; reagendamento mantém vínculo ao anterior. Faltas não contam como atendimentos. Check-out não conclui solicitação. Lista de espera e capacidade seguem regras institucionais homologadas.

## 5. Atendimento Home Care

**Fluxo candidato, sujeito à homologação operacional:** solicitação elegível → avaliação por responsável autorizado quando exigida → designação M16 com integrantes, habilitações/escopo, turno e recursos válidos → agenda/rota → acesso mínimo e temporário ao endereço da tarefa → eventos de deslocamento/chegada → registro profissional em M13/M14 → ocorrência e encerramento logístico em M15. O status “Concluído” de M15 não atesta atendimento clínico, resultado terapêutico ou alta. Ausência, endereço incorreto e cancelamento mantêm estados logísticos próprios e não inferem resultado clínico. Motorista vê somente os dados mínimos da designação ativa; localização só é tratada em eventos autorizados, sem GPS contínuo por padrão.

## 6. Motorista e deslocamento

**Fluxo candidato, sujeito à homologação:** responsável autorizado cadastra/libera veículo e disponibilidade (M18) → designador atribui atividade/veículo/motorista → motorista confirma e realiza checklist com veículo estacionado → registra saída, hodômetro, paradas, retorno, abastecimento ou ocorrência → conferência e encerramento auditados. Um deslocamento pode conter múltiplas atividades; rateio não é presumido e precisa de regra. Distância por hodômetro e estimativa de rota são medidas distintas; consumo/custo são mostrados somente com origem e dados suficientes. Motorista não registra conclusão clínica nem acessa prontuário. GPS contínuo não é requisito padrão.

## 7. Benefício/estoque (futuro)

Solicitação → avaliação por critério objetivo homologado → aprovação conforme alçada → reserva → entrega e comprovação → movimento de estoque → encerramento. Entrega duplicada ou saldo negativo é bloqueado. Benefício nunca depende de apoio político.

## 8. Acesso entre unidades

Solicitação de funcionário identificado para beneficiário e finalidade definidos → validação de papel/unidade e da capacidade explícita `beneficiary.admin_timeline.read` → aprovação pelo Diretor (ou Super Admin quando o Diretor é destinatário) → grant administrativo com início/fim → leitura somente se capacidade e grant continuarem válidos, com auditoria → expiração/revogação. O escopo técnico proposto restringe cada grant a uma origem. A linha do tempo omite eventos clínicos e sinais de que existam. Detalhes e testes planejados: `docs/04-seguranca/acesso-entre-unidades.md`.

## 9. Indisponibilidade e contingência

Usar procedimento institucional temporário, armazenar registros fora do SIGS sob proteção e acesso mínimo, reconciliar após retorno com autoria e duplicidade controlada. O formato de contingência, retenção de papel/arquivo e prioridade de serviços permanecem pendentes de homologação. Não manter prontuários completos offline no MVP.

## 10. Patrimônio e manutenção (M27)

**Fluxo candidato; classificação, alçadas, vínculo com frota, contagem e estados de manutenção dependem de D00-19/D00-21.**

1. Cadastrar bem com identificador institucional único, classe, origem/aquisição, unidade inicial e evidência disponível. Distinguir ativo patrimonial, consumível de estoque e veículo operacional; sem categoria e origem aprovadas, manter pendente e não consolidar em relatório.
2. Registrar atribuição de setor/local e custodiante como evento, com ator e vigência. Empréstimo guarda responsável, destino, prazo, saída e aceite de retorno; transferência guarda origem/destino e alçada. Ausência de aprovador autorizado deixa a operação pendente/negada; não presumir alçada por cargo.
3. Fazer contagem física por ativo e local, confrontar com estado vigente e registrar divergência sem sobrescrever cadastro. Ajuste exige reconciliação e aprovação prevista; manter a observação física distinta do movimento corretivo.
4. Abrir manutenção preventiva/corretiva com ocorrência, plano/gatilho, responsável, prazo e evidência. Marcar indisponível conforme regra aprovada; retorno ao uso requer conclusão e verificação autorizada. Garantia usa documento/vigência M29, sem revelar anexo por alerta.
5. Para veículo, ligar M27 ao registro operacional M18 conforme chave e fonte autoritativa homologadas. Não duplicar veículo, manutenção, hodômetro, viagem ou custo; sem vínculo aprovado, manter relatórios separados e bloquear sincronização/contagem combinada.
6. Baixa/inutilização exige alçada, documento e justificativa aprovados; registrar evento compensatório preservando histórico. A baixa patrimonial não cria automaticamente pagamento, estorno, depreciação, lançamento contábil ou baixa fiscal em M28.
7. Relatórios mostram posição na data de corte, distinguem ativo/consumível/veículo, emprestado/indisponível/baixado e não inferem propriedade, depreciação ou valor contábil. Acesso respeita unidade, custodiante, perfil e finalidade.

Cenários planejados: TC361–TC365 e TC401–TC406; ainda não executados.

## 11. Financeiro gerencial (M28)

**Fluxo candidato; categorias, moeda, alçadas, segregação, conciliação e fechamento dependem de D00-20. Não registrar valores reais até a homologação.**

1. Registrar previsão/obrigação com fonte, contraparte mínima, fundo vinculado, centro de custo, competência e vencimento. Manter valor, moeda e precisão conforme padrão aprovado; previsão, compromisso e liquidação são estados distintos.
2. Submeter a alçada definida para valor, fundo e centro de custo. Solicitante, aprovador e executor seguem segregação homologada; ausência de delegação, limite ou segundo responsável exigido bloqueia a operação. Cargo hierárquico não concede permissão automaticamente.
3. Registrar pagamento/recebimento total ou parcial com data, referência e comprovante privado M29. Operação e auditoria devem ser atômicas e idempotentes; falha/reenvio não duplica liquidação nem permite liquidar acima do saldo.
4. Importar evidência de extrato por fonte/período e reconciliar cada linha de forma idempotente. Divergência, duplicidade ou associação ambígua fica pendente de revisão; não marcar como conciliado por edição manual sem evidência e trilha.
5. Corrigir por estorno/lançamento compensatório autorizado, preservando original, autor, motivo e ligação. Período fechado não aceita alteração retroativa; reabertura exige alçada e trilha conforme D00-20.
6. Ratear custo entre unidades/eventos/veículos somente com método e fonte aprovados, mantendo soma igual ao original e sem duplicar origem M18/M21/M22/M24/M27. Relatório distingue caixa/competência e previsto/comprometido/liquidado/conciliado conforme regra homologada.
7. Relatórios permanecem gerenciais; não emitem escrituração, saldo oficial ou obrigação fiscal por inferência. Acesso individual e exportação seguem papel, unidade, fundo e centro de custo autorizados; Direção recebe somente agregado aprovado.

Cenários planejados: TC366–TC374 e TC407–TC409; ainda não executados.

## 12. Documentos e anexos (M29)

**Fluxo candidato; classificação, responsáveis, retenção, assinatura e janela de acesso/cache dependem de D00-03 e D00-21.**

1. Usuário autorizado seleciona tipo, finalidade e registro de origem. O sistema valida permissão de anexar naquele domínio; arquivo clínico, funcional, financeiro, patrimonial ou de denúncia mantém classificação do domínio e não é copiado para pasta genérica.
2. Antes de armazenar, validar tipo real do conteúdo, tamanho e política de upload; rejeitar formato proibido e registrar resultado sem gravar conteúdo em log. O objeto é privado e tem chave técnica opaca; o path não revela nome, CPF, unidade sensível ou classificação.
3. Metadados do documento guardam origem, versão, validade, autor funcional e estado; o arquivo físico não substitui a autorização do registro. Substituição cria nova versão e mantém histórico de versões e usos, sem sobrescrever evidência vinculada a processo fechado.
4. Download autenticado consulta estado atual do usuário, função, vínculo, origem e classificação em cada requisição. Bucket público é vedado para arquivo pessoal/sensível; caminho direto de objeto não constitui permissão.
5. URL assinada é bearer e não reavalia a permissão SIGS em cada uso; pode permanecer utilizável até expiração e cache CDN/browser pode prolongar exposição conforme configuração. Por isso, não emitir URL assinada quando revogação imediata for exigida. Para outros casos, duração e cache precisam de aprovação, limite e teste; não inserir URL bearer em notificações.
6. Alertas de validade mostram somente metadados ao destinatário autorizado; abrir documento exige nova checagem. Assinatura registrada no arquivo não é declarada juridicamente válida sem procedimento próprio aprovado.
7. Retenção, acesso do titular, arquivamento e descarte seguem finalidade, decisão institucional e relação com o módulo de origem. Não apagar metadados/histórico nem destruir objeto sem fluxo aprovado e trilha de evidência.

Cenários planejados: TC375–TC379 e TC396; ainda não executados.

## 13. Ocorrências e resposta a incidentes (M30)

**Fluxo candidato; severidade, prazos, resposta, grupos e alçadas dependem de D00-05 e D00-21. Nenhum procedimento de resposta real é ativado apenas por este documento.**

1. Funcionário com `incident.report` registra o mínimo necessário sobre ocorrência ligada à própria atividade: quando/onde, tipo, impacto observado, ação imediata e referência operacional permitida. Reportar não libera investigação, prontuário, caso de Ouvidoria nem dados de terceiros.
2. Triagem autorizada classifica ocorrência operacional comum, segurança física, veículo, continuidade, segurança da informação ou privacidade. Incidente de segurança/privacidade segue a equipe designada em D00-05; não é enviado a fila geral nem replicado em tarefa ou log comum. Se houver impedimento/conflito, encaminhar a responsável neutro sem expor conteúdo além do necessário.
3. Antes de atribuir ou abrir detalhes, valida-se vínculo, escopo e conflito de interesse. Pessoa citada, alvo, envolvida ou impedida não recebe acesso, atribuição, aprovação, revisão ou encerramento; caso conflitado é encaminhado a responsável neutro e registrado.
4. Responsável designado estima severidade e impacto segundo taxonomia aprovada, define ações de contenção e responsáveis. Acessa só os dados-fonte indispensáveis por referência autorizada; não copia narrativa clínica, segredo, credencial ou conteúdo de denúncia para o registro operacional.
5. Evidências são anexadas em Storage privado, classificadas e acessadas apenas pelo grupo responsável. Registrar identidade da evidência, versão, origem, horário e eventos de acesso/transferência; detectar alteração ou substituição por verificação de integridade aprovada, sem registrar conteúdo sensível no log. Correção ou descarte nunca sobrescreve silenciosamente a evidência original; retenção, cópia preservada e cadeia de custódia dependem de D00-05/D00-21 e da capacidade técnica validada. Notificação interna revela somente metadados mínimos e não concede acesso ao anexo.
6. Escalonamento interno respeita contatos, prazo e aprovadores formalizados. Comunicação externa, legal/regulatória ou a titulares não é disparada automaticamente; segue o procedimento institucional e a autorização aplicável. Integrações automatizadas de saída aguardam a Parte 15, sem impedir resposta manual autorizada por D00-05. Nenhuma promessa de prazo legal é inferida pelo fluxo.
7. Resolução exige providência, resultado, responsável, data e evidência permitida; correções/reabertura preservam histórico e motivo. Usuários operacionais não podem apagar fisicamente a ocorrência nem sobrescrever evidências. Conservação após o término da finalidade e eliminação/descarte devem seguir a política de retenção homologada, obrigações aplicáveis e revisão institucional/jurídica (D00-03/D00-05/D00-21), com fluxo controlado e sem manter conteúdo pessoal além do necessário. Referência: [LGPD, arts. 15–16](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm).
8. Relatórios mostram contagens agregadas por categoria/período/unidade somente quando não expõem pessoa, denúncia ou incidente raro. Não derivar culpa, avaliação de funcionário ou elegibilidade de benefício a partir do registro.

O relato para M31 Ouvidoria permanece caso separado; não copiar denúncia ou identidade para M30 automaticamente. Se uma triagem identificar necessidade de encaminhamento, registrar apenas referência mínima autorizada e verificar conflito em ambos os fluxos. Cenários planejados: TC380–TC384, TC397–TC398 e TC410, ainda não executados.

## 14. Ouvidoria, reclamações e denúncias (M31)

**Fluxo candidato; responsável, prazos, classificação e retenção dependem de homologação. Nenhum canal público/externo é presumido.**

1. Funcionário autorizado registra o relato para protocolo interno e identifica separadamente quem forneceu o relato e quem o digitou. Até aprovação do modelo D00-22, não oferecer opção nem promessa de anonimato; modalidade identificada/confidencial também exige fluxo e acesso homologados.
2. O registro recebe categoria e classificação controladas. Reclamação, sugestão, elogio, avaliação e denúncia não são tratados como equivalentes; conteúdo livre recebe acesso restrito e não é copiado para tarefa, log geral ou notificação.
3. Responsável autorizado faz triagem de completude, urgência e conflito. Pessoa citada, alvo, envolvida ou impedida não lê, atribui, aprova, investiga, revisa nem encerra o caso; o sistema encaminha a pessoa neutra conforme alçada e registra a decisão sem expor identidade desnecessária.
4. Tratador nominalmente designado recebe acesso mínimo ao conteúdo. Gerência acompanha somente metadados de protocolo quando explicitamente permitido; auditor só recebe escopo formal e passa também pela checagem de conflito. Identidade do relator, quando coletada, tem controle separado do conteúdo.
5. A apuração registra mudanças de estado, responsável, prazo, providências, resposta e eventual reabertura, cada qual segundo regra homologada. A reatribuição por conflito exige responsável neutro, motivo codificado e trilha; notificação ao novo tratador não expõe identidade ou conteúdo além do escopo. O registro/auditoria preserva trilha sem replicar o texto do caso em canais operacionais gerais.
6. Resposta ou pedido de complementação usa apenas canal, preferência e destinatário aprovados; retorno não pode desfazer anonimato prometido. Notificações externas ficam bloqueadas até a Parte 15 e aprovação da finalidade/provedor.
7. Encerramento exige resultado, justificativa e ator autorizados. Retenção, descarte, revisão independente, medidas contra retaliação e atendimento a solicitações de titulares seguem D00-03 e D00-22; nenhuma exclusão ou divulgação é automática.

Indicadores usam categorias e estados aprovados, sem texto livre nem identidade. Suprimir grupos pequenos e combinações que revelem denúncia ou pessoa. Casos e notificações nunca são fonte automática de perfil, elegibilidade ou decisão sobre beneficiário/funcionário. Cenários planejados: TC385–TC391 e TC411, ainda não executados.

## 15. Eventos e ações sociais (M24)

**Fluxo candidato; capacidade, inscrição, presença, recursos, acessibilidade, custos e responsáveis dependem de D00-21. Inscrição não libera dados do participante nem substitui atendimento/benefício.**

1. Responsável autorizado cria evento interno com unidade organizadora, finalidade, período/fuso, capacidade aprovada, equipe e recursos previstos. Alteração de capacidade ou cancelamento fica versionada e notificada somente a quem tem vínculo operacional.
2. Inscrição identifica a pessoa pelo mínimo necessário, valida duplicidade, elegibilidade operacional homologada e limite de capacidade. Sob concorrência, o servidor reserva vagas atomicamente; excedente vai para espera apenas se esse fluxo tiver sido aprovado. Não abrir portal ou divulgar lista publicamente.
3. Registrar presença/ausência como evento de check-in com ator, hora e origem. Repetição é idempotente; correção/cancelamento mantém histórico. Inscrição, presença ou ausência não criam atendimento, diagnóstico, benefício, matrícula nem elegibilidade automaticamente.
4. Designar voluntário somente para tarefa, turno e conjunto mínimo de dados do evento; encerrada a atribuição, acesso operacional expira. Participante não recebe visibilidade sobre outros inscritos. Dados de acessibilidade/necessidade especial não ficam em campo livre geral; qualquer coleta exige finalidade e acesso aprovados.
5. Recursos e benefícios passam por M21/M20 com reserva, autorização e baixa próprias; evento mantém apenas referência. Custos e doações financeiras seguem M28, e custo compartilhado conserva a fonte/rateio sem duplicidade. Falha parcial não marca evento/estoque/benefício como concluído.
6. Encerrar com responsável, ocorrências e recursos reconciliados. Relatório pós-evento apresenta fontes, período e contagens autorizadas; presença não prova impacto social ou resultado causal. Avaliação de impacto, metas e recomendação pertencem à Parte 16.

Cenários planejados: TC392–TC395 e TC412–TC414, ainda não executados.
