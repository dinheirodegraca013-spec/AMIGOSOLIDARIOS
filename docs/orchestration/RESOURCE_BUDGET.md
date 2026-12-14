# Recursos e cadência

- Capacidade anunciada pelo runtime: 101 slots incluindo o principal; não significa 100 subagentes ativos.
- Snapshot observado às 06:15 UTC: 2 subagentes ativos além do principal (github_checkpoint_manager e public_checkpoint_review). Sem duração individual, throughput, créditos ou atribuição CPU/RAM.
- Limites Plus/5h/semanal não estão expostos; não estimar nem contornar.
- CI run #11 falhou; priorizar a integração das correções e nova validação.
- Atualizar status quando houver mudança verificável, enquanto a sessão estiver ativa.
- Não há garantia de execução em background quando a sessão está parada.
