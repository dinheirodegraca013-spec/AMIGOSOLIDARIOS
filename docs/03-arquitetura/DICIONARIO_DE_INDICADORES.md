# Dicionário de indicadores — SIGS 2.1

**Estado:** definições iniciais transcritas do SIGS 2.1; períodos, elegibilidade, limiares e fontes ainda precisam de homologação. Nenhuma fórmula abaixo prova impacto social por si só.

| Indicador | Definição/fórmula inicial | Proteção/pendência |
|---|---|---|
| Beneficiários cadastrados | Identidades válidas distintas | Definir estados incluídos; sem lista nominal em painel estratégico |
| Beneficiários atendidos | Pessoas distintas com atendimento realizado | Não contar agendamento como atendimento |
| Visitas | Check-ins válidos | Excluir duplicidade e contingência não reconciliada |
| Retornos | Visitas posteriores à primeira | Definir período e deduplicação institucional |
| Atendimentos | Serviços efetivamente realizados | Excluir cancelado/falta; por modalidade autorizada |
| Atendimentos clínicos por modalidade/profissional (Q106) | Eventos canônicos concluídos por modalidade; participações profissionais são medida separada quando houver coatendimento | Um evento clínico conta uma vez no total institucional; vincular participação ao profissional habilitado no evento. Excluir agenda, falta, cancelamento e logística; não expor conteúdo clínico; acesso/limiar dependem de autorização própria |
| Pessoas em acompanhamento | Beneficiários distintos com plano/vínculo clínico ativo no corte | Critério ativo por profissão, deduplicação entre unidades e limiar pendentes; consulta futura não prova acompanhamento |
| Altas clínicas | Beneficiários distintos com evento formal de alta; total de eventos/episódios separado | Alta exige ato profissional autorizado; fechamento administrativo de plano não conta como alta |
| Interrupções de acompanhamento | Planos/episódios com evento explícito de interrupção; pacientes distintos em medida separada | Não inferir por ausência de retorno; distinguir alta, transferência e perda de contato; códigos e escopo clínico pendentes |
| Home Care — planos/pessoas/sessões (Q151–Q161) | Pessoas e planos ativos distintos; sessões clínicas concluídas; visitas logísticas e previsões em contagens próprias | Não confundir evento e pessoa, plano e sessão ou logística e clínica; fonte/status por modalidade e vínculo visita–sessão precisam de aprovação |
| Home Care — cancelamento/ausência/alta (Q162–Q165) | Visitas canceladas, eventos/motivos, faltas explícitas e pacientes/eventos de alta formal | Motivo/ausência sem código não é inferido; falta, cancelamento e ausência de equipe separados; alta clínica não é fechamento administrativo |
| Home Care — continuidade, duração e espera (Q166–Q167, Q171–Q173) | Interrupções formais, duração por evento e intervalos de espera com coorte/marcos declarados; eventos de reagendamento e visitas afetadas em medidas próprias | Não inferir interrupção; separar clínica/logística, marcos de espera, atrasos e pausas; método, calendário, fuso e cobertura pendentes |
| Home Care — território, capacidade e novas vagas (Q168–Q170) | Solicitações/pessoas por área histórica segura; capacidade planejada/disponível/realizada e estimativa operacional de vagas | Não inferir necessidade por volume; suprimir grupos pequenos; deduplicar recursos simultâneos; estimativa não cria admissão nem substitui decisão humana |
| Home Care — materiais e custo (Q174–Q175) | Movimentos efetivos de consumo; custos aprovados atribuíveis por visita logística ou sessão clínica elegível | Reserva não prova uso; devolução/perda/ajuste separados; rateio e denominador devem ser aprovados, sem custo duplicado entre módulos |
| Motoristas e deslocamentos (Q176–Q190) | Viagens/jornada, disponibilidade no corte, finalidade/passagem autorizada, km/tempos por evento, atrasos e conflitos conforme unidade aprovada | Separar condução, espera e atendimento; atraso/motivo causal exigem evento e regra; passageiro depende de política; capacidade de equipe apoia decisão humana, sem ranking ou contratação automática |
| Frota e custos (Q191–Q200) | Estados de veículo disponíveis/em uso/manutenção; abastecimento conciliado; consumo, custo por km/manutenção/mês e utilização por unidade aprovada | Cadastro não significa disponibilidade; estorno e movimentos deduplicados; unidades, competência, disponibilidade, rateio e cobertura precisam de método aprovado; base zero/incompleta fica indisponível |
| Manutenção, eficiência e decisão logística (Q201–Q215) | Alertas por plano/documento, ocorrências, custo por Home Care, produção/capacidade, tempos, pontualidade, comparação de custo e resultados | Alertas seguem janelas aprovadas; custos são alocados sem duplicidade; regiões não expõem endereço; capacidade/expansão apoia decisão humana; volume não é impacto e instrumento/resultados não presumem causalidade |
| Solicitações | Protocolos registrados | Separar da visita e do atendimento |
| Pendências | Solicitações em estados não terminais | Definir estados terminais por serviço |
| Tarefas pendentes por pessoa (Q107) | Tarefas internas distintas atribuídas vigentes e não terminais no corte | Protocolos/casos são medida separada; contagem não libera leitura do conteúdo |
| Capacidade disponível/ociosa (Q109, Q112) | Slots ou horas gerados menos bloqueios/reservas e utilização elegível, na mesma unidade e janela | Gate de capacidade/Parte 16; excedente sobre capacidade é exibido separado, nunca escondido como ociosidade zero |
| Sobrecarga (Q111) | Demanda elegível comparada à capacidade operacional aprovada | Não rotular/rankear setores sem denominador, janela, limiar e cobertura homologados |
| Produtividade operacional (Q113) | Indicador agregado condicionado a método, horas/capacidade, qualidade e período aprovados | Volume bruto não é produtividade nem impacto; sem ranking individual ou decisão de pessoal, clínica ou emprego |
| Taxa de resolução | Resolvidas de uma coorte ÷ abertas na mesma coorte | Mesmo período/coorte; divisão por zero = indisponível |
| Taxa de comparecimento | Comparecimentos ÷ agendamentos elegíveis | Definir cancelamentos e reagendamentos |
| Taxa de faltas | Faltas ÷ agendamentos elegíveis | Mesma elegibilidade do comparecimento |
| Tempo de espera | Início do atendimento − entrada na fila | Definir relógio, pausas e faltas |
| Tempo de resolução | Encerramento − abertura | Definir estados de espera por terceiros |
| Atividades diárias/responsável (Q114–Q115) | Eventos canônicos de conclusão por data local; atribuição vigente, executor e concluidor separados | Aprovar catálogo e semântica; deduplicar transições/fontes; não expor conteúdo clínico por métrica operacional |
| Recebimentos e desembolsos (Q117, Q119) | Caixa liquidado por moeda/data, visão separada de competência | Não duplicar transação/liquidação; estornos e transferências separados; regime oficial bloqueado por D00-20 |
| Origem dos recursos (Q118) | Classificar recebimentos liquidados por código de origem vinculado ao evento financeiro e à evidência; origem ausente permanece desconhecida | Catálogo, proveniência, cobertura e acesso dependem de D00-20; não inferir origem por conta, doador, ator ou texto livre |
| Despesas por finalidade/categoria (Q120) | Classificar despesa por código versionado e centro de custo ligados à transação aprovada; ausência fica como lacuna | Taxonomia, exigibilidade e visibilidade dependem de D00-20; não inferir por fornecedor ou autor |
| Custo mensal/setorial/por atendimento ou pessoa (Q121–Q124) | Despesas reconhecidas e atribuídas por método/regime aprovados; médias usam denominador do mesmo escopo | Separar direto, rateado e não alocado; não somar moedas sem conversão aprovada; pessoa distinta não é evento; denominador zero/sem atribuição = indisponível |
| Doações financeiras, despesas e comprovantes (Q125–Q128) | Recebimentos vinculados/liquidados; categorias versionadas; obrigações com saldo; documento requerido por tipo | Promessa não é recebimento; fixa/variável não se infere por frequência; anexo não prova validade jurídica; cada visão exige D00-20 |
| Pessoas/famílias atendidas e atendimento histórico (Q129–Q133) | Pessoas/famílias distintas com evento elegível; atendimentos como eventos canônicos | Atendimento/entrega não prova impacto; declarar data inicial, cobertura, unidade, fuso e lacunas; família usa composição válida no evento |
| Crescimento mensal/demanda geográfica (Q134–Q135) | Comparação de grandeza/coorte em meses completos; pedidos ou pessoas por área histórica | Base zero não produz percentual; volume não mede necessidade sem denominador externo; suprimir áreas/grupos pequenos e não exibir endereço preciso |
| Resultados/satisfação/qualidade de vida (Q136–Q137, Q145) | Instrumento versionado, coorte, linha de base e acompanhamento comparáveis | Resposta, não resposta e cobertura explícitas; não afirmar causalidade ou representatividade sem desenho válido; dado sensível protegido |
| Reclamações/sugestões (Q138–Q139) | Manifestações únicas classificadas em taxonomia aprovada | Separar denúncia e manifestação; texto livre/identidade não entram em painel e grupos pequenos são suprimidos |
| Resolução/retorno (Q140–Q141) | Solicitações resolvidas na mesma coorte; pessoas com novo atendimento em janela completa | Reabertura, cancelamento e retorno agendado/espontâneo têm regras separadas; zero denominador/cobertura insuficiente = indisponível |
| Metas/capacidade/gargalos/custo por resultado (Q143–Q150) | Evidências de demanda/recursos/resultados; metas com indicador/alvo válidos; custo alocado por método reproduzível | Suporte à decisão humana; oferta respeita recursos concorrentes; sem recomendação automática, culpabilização, ROI ou causalidade presumida |
| Taxa de retorno | Pessoas do período com visita anterior ÷ pessoas do período | Definir janela histórica e coorte |
| Capacidade por especialidade | Horas ou slots habilitados/vigentes menos bloqueios e reservas incompatíveis | Definir unidade e calendário; resolver sobreposição de agenda/profissional/recurso antes da soma; planejada distinta da realizada |
| Utilização da capacidade | Slots realizados ÷ slots líquidos programados, ou horas realizadas ÷ horas disponíveis | Numerador/denominador devem usar a mesma unidade/período/escopo; zero = indisponível; valor acima de 100% não é truncado e requer análise de sobrecarga/conflito |
| Ocupação de turma | Matrículas ativas ÷ capacidade da turma | Capacidade aprovada por turma/período |
| Frequência | Presenças ÷ aulas aplicáveis | Considerar matrícula ativa e calendário |
| Taxa de conclusão (Q074) | Matrículas/episódios com conclusão válida ÷ coorte de matrículas/episódios elegíveis cujo prazo de conclusão venceu | Publicar numerador, denominador e janela; critério versionado pendente de homologação. Taxa por pessoas é indicador candidato separado e exige decisão própria. |
| Taxa de evasão | Desistentes ÷ matriculados da coorte | Mesma coorte e janela definida |
| Custo por pessoa | Custo atribuível ÷ pessoas atendidas | Regra de alocação e financeiro restrito |
| Custo por atendimento | Custo atribuível ÷ atendimentos | Evitar dupla contagem de custo compartilhado |
| Quilômetros rodados | Soma das distâncias válidas | Validar hodômetro inicial/final e correções |
| Consumo médio | Quilômetros atribuíveis ÷ litros consumidos ou estimados | Separar medida e estimativa |
| Custo por quilômetro | Custos atribuíveis ÷ quilômetros | Definir classes de custo e veículo |
| Pontualidade | Atividades pontuais ÷ atividades elegíveis | Definir tolerância e eventos excluídos |
| Satisfação | Avaliações positivas ÷ avaliações válidas | Amostra mínima, anonimização e canal voluntário |
| Cumprimento de SLA | Protocolos resolvidos no prazo ÷ resolvidos elegíveis | Definir pausa, terceiro, calendário e coorte |

| Propostas Q216–Q250 (fora do baseline) | Indicadores candidatos de qualidade cadastral, segurança/continuidade, fluxo/SLAs, capacidade, privacidade e evidências para decisão | Permanecem indisponíveis até aprovação de escopo e método; não habilitam merge, acesso, comunicação, contingência digital, anonimato ou decisão automatizada por inferência |

## Regras de cálculo

Cada medida precisa de período, unidade, fonte, numerador, denominador, filtros, inclusões/exclusões, ausências, tratamento de contingência, cobertura e perfil autorizado. Divisão por zero retorna indisponível, nunca zero artificial. O funil compara uma mesma coorte. Exibir limitações e não tratar volume como impacto social comprovado.

## Acesso

Direção recebe somente métricas institucionais agregadas; Gerência vê operação autorizada; Recepção vê fluxo da unidade; profissionais veem apenas agregados compatíveis com a própria função. Dados clínicos não são exportados para BI por padrão. Aplicar limiar contra reidentificação, especialmente em unidade pequena, menores e categorias raras.
