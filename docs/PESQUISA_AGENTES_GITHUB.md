# Pesquisa GitHub — testes Supabase RLS com pgTAP

**Verificado em:** 2026-11-26
**Problema:** orientar testes de isolamento e autorização quando as migrations de negócio forem autorizadas. A Parte 01A ainda não tem tabelas de negócio nem policies; não há implementação RLS a corrigir agora.
**Decisão:** não instalar ferramenta nem importar código. Reavaliar os padrões na 01B após o gate M01 e desenho do schema.

## Candidatos avaliados

| Repositório e revisão | Evidência pública | Adequação / decisão |
|---|---|---|
| [pulore/supabase-rls-pgtap](https://github.com/pulore/supabase-rls-pgtap/tree/46d7bb4f8b00f957dc05702f1210180d06c608eb), commit `46d7bb4f8b00f957dc05702f1210180d06c608eb` | Apache-2.0; atualização/commit em 2026-11-12; zero stars/issues abertas, sem release publicada. README descreve 65 testes pgTAP para um portal fictício e suite de CI. Código de teste usa `SET LOCAL ROLE`, claims sintéticos, comparação de IDs visíveis e rollback transacional; ressalta que HTTP/Auth não estão cobertos. Workflow existe, mas usa referências móveis `actions/checkout@v7` e `supabase/setup-cli@v3`; não foi observado estado de execução CI nesta pesquisa. | **ADAPTAR CONCEITO (3,8/5):** bom exemplo de testar conjunto real de linhas e provar escritas negadas, sem usar somente contagens. Não importar seu schema, fixtures ou workflow; modelo multi-tenant/portal difere do SIGS e o workflow não atende ao pinning do projeto. |
| [khizarkamran/supabase-multitenant-rls](https://github.com/khizarkamran/supabase-multitenant-rls/tree/a6ca414de327d7107b0c183535e9be748e3f294a), commit `a6ca414de327d7107b0c183535e9be748e3f294a` | MIT; último commit/push verificado em 2026-09-17; zero stars/issues abertas, sem release publicada. README classifica como WIP. Contém migration de RLS separada e 13 assertions pgTAP com duas organizações e usuário sem vínculo. Workflow usa referências móveis de Actions e CLI 2.84.2. Execução CI não verificada. | **NÃO RECOMENDADO para adoção agora (3,1/5):** demonstra fixtures de isolamento, mas é um protótipo curto de multi-tenant, com pouca evidência de manutenção e CLI mais antiga que a versão local selecionada. Manter apenas como referência conceitual. |

### Pontuação

Notas 0–5, com pesos da skill `github-agent-research`: aderência 30%, evidência/manutenção 25%, licença/segurança 20%, simplicidade de integração 15%, custo 10%. Componentes (nessa ordem): primeiro candidato 4/2/4/5/5 = 3,8; segundo 3/1/4/4/5 = 3,1. A avaliação é comparativa e não substitui revisão de código ou CI independente.

## Padrões úteis para a 01B

- Em cada teste de RLS, trocar para o papel de API real e definir claims JWT sintéticos; não executar assertions apenas como `postgres`, que pode ignorar RLS.
- Verificar os IDs/conteúdos esperados e rejeitados, não somente contagens que podem mascarar vazamento entre unidades.
- Provar leitura e escrita negativa e usar transações com rollback para fixtures efêmeras.
- Separar o que pgTAP cobre de testes HTTP/Auth/Storage; uma suite SQL não prova o fluxo completo.

**Critério para retomar:** depois da aprovação do gate M01 e do desenho de schema/policies, criar fixtures fictícias próprias para as unidades do SIGS, associar cada assertion a TC aplicável e executar no Supabase local. Não usar schema/código de terceiros como implementação.

## Limites desta pesquisa

Consulta somente leitura pela conexão GitHub em 2026-11-26. Foram inspecionados metadata, README, licença, workflow e trechos de migrations/testes nos commits indicados. Não foi feito clone, execução, auditoria completa de dependências, confirmação de mantenedores/CI verde ou instalação. Fontes: páginas e arquivos vinculados nas linhas da tabela.
