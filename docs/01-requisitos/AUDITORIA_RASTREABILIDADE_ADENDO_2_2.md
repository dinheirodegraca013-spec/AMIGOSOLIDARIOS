# Auditoria de rastreabilidade do adendo SIGS 2.2

**Data:** 14/12/2026

**Escopo:** documentação e matriz F01–F08, M36/M37, Q251–Q280 e RN081–RN100.
**Estado de homologação:** pendente; esta auditoria não aprova coleta, indicadores, módulos, permissões ou acesso operacional.

## Resultado

- **F01–F08:** os oito formulários e os campos oficiais estão listados em [CATALOGO_FUNCIONALIDADES.md](CATALOGO_FUNCIONALIDADES.md) e resumidos no [SRS.md](SRS.md). As diferenças de rótulo entre as fontes foram corrigidas para explicitar “Falar com Santiago” e “Falar com Márcia”. Os documentos mantêm os formulários como requisitos recebidos, com coleta e acesso sujeitos aos gates aplicáveis.
- **M36/M37:** constam como propostas nos requisitos e no backlog. Os campos complementares, anexos, compartilhamento, empréstimos, manutenção e métricas continuam candidatos; a documentação não os declara implementados ou homologados.
- **Q251–Q280:** a matriz CSV contém os IDs Q001–Q280, cada qual associado a `FR-Qnnn`. As novas 30 perguntas são identificadas como propostas do solicitante e permanecem `TODO`/pendentes de homologação. O nome `matriz-rastreabilidade-Q001-Q250.csv` é legado, explicitamente explicado no README da matriz.
- **RN081–RN100:** as 20 regras aparecem como propostas no backlog e nas regras de negócio. O README da matriz registra que RN081, RN082, RN084–RN089, RN092, RN095–RN097, RN099 e RN100 ainda não têm vínculo RN→Q aprovado; essa lacuna continua aberta e não foi preenchida por inferência.

## Correções documentais

1. [ETAPA_00.md](../00-governanca/ETAPA_00.md) dizia “250 IDs” embora a matriz atual contenha Q001–Q280. Corrigido para 280 IDs e documentadas as faixas de proveniência.
2. [SRS.md](SRS.md) e [CATALOGO_FUNCIONALIDADES.md](CATALOGO_FUNCIONALIDADES.md) agora identificam F01 como “Falar com Santiago” e F02 como “Falar com Márcia”, preservando a descrição institucional/profissional.

## Verificação

- `npx vitest run src/lib/quality/requirements.test.ts`: **48/49 na execução atual**. A única falha está em `requirements.test.ts:669`: o teste do workflow ainda espera a forma antiga de iniciar Supabase, enquanto o workflow foi atualizado em paralelo para invocar o resumo sanitizado. A primeira execução antes dessa alteração concorrente passou 49/49; atualizar a expectativa do teste é pendência de integração, não divergência do adendo 2.2.
- `git -c core.whitespace=cr-at-eol diff --check`: validação de whitespace respeitando CRLF dos arquivos existentes.
- `npm test -- src/lib/quality/requirements.test.ts` executou a suíte completa por causa do script configurado e teve um timeout no teste de varredura do código; 1.000 testes passaram. Não representa verificação do escopo total nem substitui a suíte focada.

## Evidência canônica

- Baseline e decisões: [ESCOPO_BASELINE.md](../00-governanca/ESCOPO_BASELINE.md), [BACKLOG.md](../00-governanca/BACKLOG.md) e [REGISTRO_DECISOES_PENDENTES.md](../00-governanca/REGISTRO_DECISOES_PENDENTES.md).
- Requisitos: [SRS.md](SRS.md), [REGRAS_DE_NEGOCIO.md](REGRAS_DE_NEGOCIO.md), [README-matriz.md](README-matriz.md) e [matriz-rastreabilidade-Q001-Q250.csv](matriz-rastreabilidade-Q001-Q250.csv).
- Aceite planejado, ainda não executado: [PLANO_DE_TESTES.md](../05-qualidade/PLANO_DE_TESTES.md).
