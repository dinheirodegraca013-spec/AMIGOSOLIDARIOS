<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:SIGS-OPERATING-RULES -->
# SIGS — regras permanentes de engenharia

- Resultado: concluir o escopo autorizado com evidências funcionais, não volume de atividade. Preserve o código válido e o histórico. Leia o checkpoint e a fila existentes; inspecione somente o necessário.
- Autonomia: execute tarefas técnicas autorizadas sem pedir confirmação rotineira. Respeite aprovações, sandbox e decisões institucionais. Se um bloqueio não impedir outras tarefas, prossiga nelas; se não houver caminho permitido, checkpoint e pare.
- Escopo: 2.1 = 35 módulos, 250 questionamentos, 80 regras, 18 marcos; 2.2 candidato = 37 módulos, 280 questionamentos, 100 regras, 18 marcos. Não trate propostas como aprovadas. Sistema interno, sem acesso de beneficiários; recepção, gerência operacional, separação clínica, Home Care e motoristas preservados.
- Segurança: dados exclusivamente sintéticos, RBAC/RLS, autenticação e segregação desde o início. Sem alteração de main, Production, dados reais, grants institucionais ou ambientes hospedados sensíveis sem autorização. Não contorne controles nem exponha segredos.
- Entrega: priorize jornada M01–M11 e MVP 01–08; mantenha outras frentes independentes produtivas. Demonstração local não é integração. Critérios de aceite exigem interface, API, persistência, autorização, regras e testes aplicáveis.
- Orquestração: use o caminho crítico, ownership de arquivos, contratos e fila existente. Até 100 subagentes apenas se suportado, útil e sustentável; o orçamento prevalece sobre ocupação. Não delegue microtarefas quando execução direta for mais barata.
- Recursos: compare saldo e tempo até renovação das janelas de cinco horas e semanal quando disponíveis; reserve 10–15% como referência. Não presuma que compactação reinicia cotas. Sem telemetria, ondas pequenas e expansão cautelosa. Sem créditos pagos adicionais não autorizados.
- Contexto: use leitura seletiva, diffs, logs filtrados, respostas curtas e compactação nativa quando disponível. Preserve checkpoint antes de compactar ou interromper; não replique históricos entre agentes.
- Validação: testes focados durante desenvolvimento, completos nos checkpoints exigidos. Nunca pule gates ou chame testes ignorados de aprovados. Não repita tentativa falha sem hipótese nova. Não altere arquivos de orquestração concorrentes sem coordenação.
- Publicação: agrupe commits, CI e deployments; publique somente em branches autorizadas. Sem reset destrutivo, force-push ou merge não autorizado. Não confunda CI verde parcial com homologação.
- Consulte `docs/orchestration/OPERATING_PLAYBOOK.md` apenas nas seções relevantes à tarefa. Use os registros existentes em `docs/orchestration/`, sem criar fontes de verdade duplicadas.
<!-- END:SIGS-OPERATING-RULES -->
