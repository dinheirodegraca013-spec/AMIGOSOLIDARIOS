# Orquestração do SIGS

Atualizado: 2026-12-14 14:33 UTC.

## Escopo e estado

SIGS 2.1 com adendo 2.2 proposto: 37 módulos, 280 questionamentos, 100 regras e 18 marcos. Q251–Q280, RN081–RN100 e M36/M37 continuam propostas até homologação.

O Draft PR #1 está no código candidato 974839849450f75132c5370975b38aa321eb1421; main permanece em 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a. CI run ID 49307635485 (run #57) falhou no job pgTAP; quatro correções de testes estão locais, com novo CI pendente. O Preview amigosolidariosofc está READY, target=null; health 200 e readiness 503 por publicSignupPolicy=enabled. A migration M06 está na branch remota do PR; não há confirmação de aplicação hospedada.

## Regras

- Dados sintéticos em desenvolvimento.
- Manter RBAC, RLS e grants fechados até homologação.
- Não aplicar migrations hospedadas, mesclar main ou liberar Production sem seus gates.
- Publicar conteúdo sanitizado; remover caminhos locais absolutos e dados pessoais.
- Não inferir throughput, percentual de conclusão ou histórico de agentes.
- Revalidar GitHub, CI e Preview antes de cada checkpoint. O runtime não garante execução em background.

## Caminho crítico

Corrigir falhas CI; repetir workflow; validar M06; fechar gates M01/M02; completar M03/M04 e M05–M08; executar casos formais; obter homologação institucional; aprovar Production separadamente.

## Conclusão

Requisitos aprovados devem estar implementados, integrados, testados e rastreáveis, sem falhas críticas. Preview READY e testes locais não substituem homologação institucional nem autorização de Production.
