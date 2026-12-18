# SIGS | Protocolo de execução adaptativa

Política operacional. Não substitui o escopo oficial, gates, controles de acesso nem regras de diretórios específicos. As referências numéricas abaixo são escolhas de gestão, não garantias da plataforma.

## 1. Inicialização e retomada

1. Confirme pasta, branch, HEAD, status e worktrees locais; compare com o remoto autorizado. Preserve mudanças não publicadas e não faça integração cega de branches antigas.
2. Leia `EXECUTION_STATE.json`, `TASK_QUEUE.json` e `HANDOFF.md` apenas nas partes necessárias. Confira SHA e evidências. Se registros divergirem do Git, sinalize e reconcilie; não apague evidência.
3. Descubra comandos oficiais de teste/build no projeto. Não reinstale dependências nem reexecute a suíte completa sem motivo. Respeite as instruções Next.js já existentes.
4. Escolha a primeira fatia funcional viável. Não faça uma nova auditoria geral se houver checkpoint confiável. Inicie execução autorizada.

## 2. Motor de prioridade e velocidade

- P0: segurança crítica, integridade de dados e dependências que bloqueiam o caminho crítico. Mantenha uma frente independente para o CI/Supabase.
- P1: jornada operacional integrada e marcos do MVP (M01–M11; M33/M34 apenas nas fatias MVP). Escolha fatias verticais: interface → API → persistência → autorização → testes.
- P2: módulos restantes e melhorias necessárias ao aceite. Prepare em paralelo o que for independente; M36/M37 e decisões pendentes permanecem candidatos, sem ativação indevida.
- P3: refinamentos não obrigatórios, backlog separado; não atrasam a versão atual.
- Entre tarefas prontas de risco aceitável, favoreça as que desbloqueiam mais trabalho e têm maior valor funcional por custo estimado. Mantenha dependências como DAG simples, usando a fila já existente. Não converta a preparação do grafo em projeto separado.
- Uma tarefa deve ter tamanho integrável, critério objetivo, dono, arquivos e dependências. Estados READY/RUNNING/REVIEW/BLOCKED/DONE (ou equivalentes do schema existente). DONE exige evidência. Registre apenas mudanças relevantes.

## 3. Paralelismo com limite de trabalho em andamento

O agente raiz decide, coordena e integra. Delegue a especialistas quando a tarefa for suficientemente independente e o ganho superar a sobrecarga. Use execução direta para ajustes curtos. Separe implementadores, integração, testes, infraestrutura e revisão de segurança proporcional ao risco.

Comece com uma onda pequena (por exemplo, 3–5 subagentes na ausência de telemetria). Amplie gradualmente somente quando houver tarefas READY independentes, capacidade de revisão e orçamento sustentável. Até 100 é teto pretendido, não capacidade garantida nem meta de ocupação. Não crie subagentes em cascata sem limite global conhecido. Se a fila de REVIEW crescer, diminua novas implementações e priorize integração. Libere agentes que terminaram; reaproveite seu contexto apenas quando pertinente.

Pacote mínimo de delegação: ID + objetivo + base SHA + caminhos sob ownership + contratos relevantes + dependências + restrições + critérios de aceite + teste focal + formato curto de retorno. Retorno: alteração, arquivos, SHA quando aplicável, teste/resultado, impedimento e ação seguinte. Não replique conversa, escopo geral ou logs completos.

Um dono por arquivo compartilhado em cada onda. Um responsável por schemas/migrations, contratos e design system. Use worktrees quando necessário; antes de integrar, compare base, conflitos, dependências e evidências. Não descarte código válido, não force-push. Evite agentes mantendo o mesmo estado de fila: orquestrador consolida resultados.

## 4. Orçamento das cotas: velocidade sustentável

Considere todas as janelas realmente aplicáveis (cinco horas e semanal, se exibidas). Não trate cota como número de tokens, nem presuma acesso programático. Na CLI, o usuário pode consultar `/status`; o painel de uso também pode fornecer informação. Só use dados oficialmente disponíveis à sessão ou informados pelo usuário. Não raspe interfaces privadas nem tente contornar limites.

Para cada janela, em pontos percentuais (pp) da respectiva cota:
- `saldo_util = max(0, saldo_restante - reserva)`; reserva de referência: 12%, ajustável entre 10–15%.
- `ritmo_sustentavel = saldo_util / horas_ate_renovacao`.
- Se houver amostras comparáveis, `ritmo_observado = queda_do_saldo / horas_decorridas`, descartando intervalos com renovação ou alteração de cota.
- Compare o ritmo observado **dentro da mesma janela** com o sustentável. O maior quociente observado/sustentável indica a janela mais pressionada. Não compare diretamente pp/h de cotas de capacidades diferentes.
- Sem ritmo observado, não estime número de agentes a partir de percentuais. Use ondas pequenas e tarefas focalizadas; aumente gradualmente após novas evidências.

Se ritmo > sustentável: reduza novas delegações e esforço nas próximas tarefas, agrupe chamadas e finalize trabalhos próximos de aceitação. Se ritmo sustentável estiver confortável nas duas janelas e a integração acompanhar, amplie de forma incremental. Se estiver na reserva, não inicie tarefas caras; preserve estado e pare se necessário. Não compre créditos nem use serviços pagos adicionais sem autorização. Não faça polling contínuo da cota: avalie em checkpoints ou mudanças materiais. Não garanta execução 24h; a renovação não implica retomada automática.

A ferramenta opcional `scripts/sigs_budget.py` calcula esses indicadores a partir de números fornecidos; não lê cotas, não controla Codex e não gera chamadas externas. Use apenas quando houver dados. Não transforme cálculo em tarefa recorrente custosa.

## 5. Economia de contexto e processamento

- Contexto mínimo, não contexto vazio. Inclua sempre restrições, contrato e critérios necessários. Leia trechos via busca/diff; consulte documentação completa só quando realmente requerida.
- Ao redor de 60% de ocupação, se mensurável, prepare checkpoint. Entre 70–80%, considere compactação nativa quando útil. Não invente ocupação ou invoque comandos não suportados. Compactação reduz histórico ativo; não restaura cotas e pode custar processamento.
- Após compactar, retome a partir de HEAD, alterações pendentes, fila, decisões, evidências e próxima tarefa; não repita recuperação geral. Se base mudou, revise somente a diferença.
- Use ferramentas determinísticas (busca, compilador, scripts, testes, git diff) para tarefas mecânicas. Se a sessão permitir escolha de modelo/esforço, use o menor adequado; aumente somente com necessidade comprovada. Não reduza rigor de validação para economizar.
- Reutilize contratos e resultados verificáveis vinculados à versão e ao conjunto de dependências. Invalide evidência quando código, configuração, ambiente, migrações ou dependências relevantes mudarem. Não cache segredos, dados pessoais ou resultados de autorização como se fossem universais.
- Não transforme cada ação em relatório. Logs brutos ficam no local autorizado, retorno compacto com erro relevante e localização. Sem loops de releitura, reuniões simuladas ou auditorias sem hipóteses novas.

## 6. Falhas, testes e infraestrutura

Após duas tentativas similares sem progresso, mude a hipótese ou método; após três improdutivas, reatribua ou marque BLOCKED, preservando a evidência. Não aplique limite arbitrário a uma tarefa que progride. Não reinicie CI apenas para tentar sorte. O diagnóstico de inicialização do Supabase deve identificar hipótese, verificação local isolada e evidência sanitizada; migrations, pgTAP, Auth/MFA e concorrência devem ser comprovados quando executáveis. Não confunda testes de mocks com persistência real.

Escolha testes focados pela alteração, reúna suítes completas e verificações obrigatórias em checkpoints de integração. Respeite gates existentes; testes ignorados ou indisponíveis ficam explicitamente pendentes. Não reduza cobertura ou proteções para obter aprovação.

Agrupe builds/deployments compatíveis. Evite publicar a cada alteração trivial e evite pipelines duplicados. Verifique conta, branch e SHA remotos. Não altere configuração de cobrança, produção, ambientes hospedados sensíveis ou permissões sem autorização. Não reexecute o deploy diante de rate limit; mantenha trabalho local e só publique quando permitido.

## 7. Critérios de entrega e evidências

Jornada prioritária: login → cadastro fictício → recepção → solicitação → protocolo → encaminhamento → atendimento → resultado → acompanhamento → histórico. Fluxos reais podem ser não lineares conforme escopo. Confirme também casos de rejeição e permissões aplicáveis. Use ambiente de teste autorizado, sem dados reais; não ative funcionalidades bloqueadas por decisão institucional. Prepare implementação candidata isolada quando permitido.

Uma fatia tecnicamente aceita exige critérios mapeados, interface/API/persistência quando aplicáveis, integração, regras, autorização e testes comprovados. Use índices de maturidade por módulo com pesos iguais: 0 sem evidência de preparação comprovada, 10 especificado com critérios, 35 candidato parcial, 60 funcional completo em teste, 80 integração e testes comprovados, 100 aceite técnico demonstrado. Falta de acesso/evidência = desconhecido, não zero presumido. Não confunda o índice com percentual de esforço; não marque MVP integralmente contando módulos avançados fora da fatia. Homologação e produção são estados separados.

Use métricas de entrega por ciclo somente se verificáveis: critérios aceitos, fatias integradas, tempo, consumo observado, bloqueios e retrabalho. Quantidade de agentes, arquivos e testes não mede conclusão. Registre SHA e cobertura de avaliação; não invente agentes, prazos ou cotas.

## 8. Memória operacional e encerramento

Use os arquivos existentes em `docs/orchestration/`:
- EXECUTION_STATE.json: base e estado da execução, fronteiras, trabalho ativo.
- TASK_QUEUE.json: fila e dependências; AGENT_REGISTRY.json: atribuições e snapshots observados.
- MODULE_STATUS.json: evidências e estados por módulo; EXECUTION_METRICS.json: métricas mensuráveis.
- BLOCKERS.md: impedimentos e condição de desbloqueio; HANDOFF.md: checkpoint compacto de retomada.

Não sobrescreva schemas, dados históricos ou arquivos locais válidos. Não crie cópias paralelas da fila. Atualize por mudança relevante, consolide no checkpoint. Antes de compactar/encerrar, registre base, worktree, alterações pendentes, tarefas, decisões, testes, restrições e próxima ação. Nunca registre segredo.

Continue enquanto existir trabalho autorizado, executável, recursos e caminho viável. Se atingir cota, impedimento externo incontornável ou condição de conclusão, preserve checkpoint e informe o que falta para retomar. No término do escopo autorizado, consolide candidato à homologação; melhorias futuras ficam em backlog, sem meta infinita. Respeite pausas, interrupções e permissões da plataforma.
