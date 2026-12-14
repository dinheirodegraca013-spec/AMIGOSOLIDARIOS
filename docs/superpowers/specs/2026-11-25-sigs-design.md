# SIGS 2.1 — design para homologação

**Projeto:** Amigos Solidários — Sistema Integrado de Gestão Social
**Escopo de referência:** SIGS 2.1, documento recebido em 25/11/2026
**Estado:** proposta de design corrigida; aguarda homologação institucional
**Implementação:** subparte 01A iniciada a pedido do responsável e verificada localmente; autenticação, autorização, dados reais e produção seguem bloqueados por homologação própria

## Intenção e público

Construir um sistema web responsivo, exclusivamente interno, para a equipe autorizada do Amigos Solidários. O SIGS organiza cadastro institucional único, recepção, solicitações, encaminhamentos, atendimentos, recursos e indicadores. Beneficiários não terão credenciais, portal, autoagendamento ou acesso ao SIGS.

## Abordagem escolhida

Foram consideradas duas opções: (1) entregas verticais pequenas com aceite entre elas; (2) construir toda a fundação técnica antes de disponibilizar qualquer fluxo operacional. A orientação já dada pelo responsável é a opção 1: uma etapa é concluída, verificada e homologada antes da seguinte. Segurança e auditoria entram desde a fundação; módulos clínicos ficam isolados e só serão habilitados em sua etapa própria.

## Execução e publicação solicitadas em 26/11/2026

O solicitante pediu a construção do sistema e sua publicação em deployment. A entrega seguirá o roadmap canônico, uma parte por vez, usando o código Next.js/TypeScript existente, Supabase e o projeto Vercel `amigosolidariosofc`. A stack Supabase nativa local continua sendo o destino de desenvolvimento 01B escolhido em D00-23; o projeto `ephujmowttoqckmlizpm`, identificado como produção, não será usado para desenvolvimento.

O solicitante confirmou que o sistema deve funcionar diretamente no deployment Vercel; demonstração visual sem backend não atende ao requisito. A stack Supabase local roda no WSL e não é acessível à Vercel; o projeto informado na conta Supabase está identificado como produção e não possui branch de desenvolvimento. D00-23 continua selecionando a stack local para desenvolvimento da 01B, separada do ambiente hospedado necessário à prévia implantada. Portanto, é obrigatório estabelecer Supabase DEV hospedado e isolado para validar Auth/banco na Vercel. Cotação read-only de 2026-11-26 na organização `amigosolidarios` (Free, um projeto listado): projeto DEV separado US$ 0/mês; branch US$ 0,01344/h (aprox. US$ 9,68 por 30 dias contínuos). Nenhuma opção foi selecionada ou provisionada. Nunca copiar dados de produção para essa prévia.

Plano: construir e validar cada parte na stack local com dados sintéticos; antes de validar o fluxo implantado, obter cotação atual e aceite explícito do ambiente Supabase DEV hospedado, provisioná-lo isolado e sem cópia de produção, validar migrations/RLS/Auth e então criar Preview Vercel funcional. A stack local permanece disponível durante o desenvolvimento. Produção exige gates institucionais aplicáveis, ambiente Supabase de produção configurado/revisado, segurança, backup/operação e autorização específica de release.

Uma prévia somente visual poderia servir apenas como referência temporária, explicitamente marcada como não operacional; ela não conta como entrega nem homologação e não atende ao requisito confirmado de funcionamento direto na Vercel.

O requisito de deployment funcional não revoga os gates institucionais e não autoriza criar infraestrutura paga sem confirmação do custo. O caminho aprovado para desenvolvimento segue local primeiro; Supabase DEV hosted isolado é obrigatório antes da validação integrada na Vercel, e produção continua condicionada aos gates e autorização específica de release. A aprovação formal do design permanece pendente.

Esta aprovação técnica do design, se concedida, autoriza elaborar o plano e implementar conforme os gates do roadmap; ela não designa o homologador institucional D00-14, não aprova bases legais ou decisões profissionais, não libera 01B enquanto os gates aplicáveis estiverem abertos e não equivale à autorização de produção.

## Decisões confirmadas pelo responsável

- Uma instituição, Amigos Solidários, com várias unidades; multi-instituição fica fora da primeira versão.
- Permissões explícitas por função, recurso, ação e contexto; não há herança automática por hierarquia. A hierarquia organiza autoridade e escalonamento, mas não concede acesso.
- A lista de perfis é a do SIGS 2.1. Um funcionário pode acumular papéis apenas por atribuição explícita e auditada.
- Histórico entre unidades não é compartilhado automaticamente. Um grant é condição de compartilhamento para a linha do tempo administrativa de um beneficiário e um funcionário específicos, com motivo, finalidade, início, expiração e revogação; a leitura também exige a capacidade explícita e homologada `beneficiary.admin_timeline.read`. O Diretor aprova grants a outros funcionários; quando o Diretor é o destinatário, o Super Admin aprova usando apenas metadados da solicitação e não recebe acesso ao conteúdo. Códigos controlados de motivo/finalidade, sem texto livre para o Super Admin, são proposta de minimização pendente de homologação. Não há autoaprovação. Nenhuma condição isolada libera dados clínicos nem outros módulos.
- Refinamento técnico pendente de homologação: um grant deve limitar-se a uma unidade de origem e uma unidade de destino; mais de uma origem exige grants separados. A linha do tempo não pode expor eventos clínicos nem sinais de que foram omitidos.
- Super Admin tem privilégios técnicos de M01 (contas, autorização e controles da plataforma) sob alçada homologada; isso não concede leitura ou gestão dos catálogos/parâmetros operacionais M02 sem capacidade explícita por recurso/unidade. Também não recebe acesso social ou clínico por padrão. A Direção vê indicadores institucionais agregados; a Gerência supervisiona a operação somente nos limites RBAC explícitos; a Recepção organiza entradas e demandas, sem autoridade clínica ou superioridade administrativa sobre executores.
- Vercel selecionado: `amigosolidariosofc`. Embora `ephujmowttoqckmlizpm` tenha sido informado como desenvolvimento, o painel o identifica como **PRODUÇÃO** e permanece bloqueado. Em 2026-11-26, o solicitante escolheu a stack Supabase nativa local como destino da 01B em D00-23; fixtures Auth e migrations de domínio continuam bloqueadas até aceite da 01A e homologação dos demais gates aplicáveis. A escolha local não aprova integração Supabase hospedada/Preview nem uso de dados reais. Nenhum segredo deve ser versionado.
- O SIGS 2.0 lista as categorias/faixas Q001–Q215 no §11; Q151–Q215 também têm domínios detalhados em M16–M18. O SIGS 2.1 organiza as mesmas faixas no §11. Nenhuma das fontes fornece enunciados literais Q001–Q215, que foram redigidos internamente; Q216–Q250 são propostas adicionais da equipe. A homologação do baseline, fórmulas e escopos continua pendente.
- Desenvolvimento usa somente dados fictícios. Produção e dados pessoais reais dependem de autorização específica e conclusão das decisões institucionais de privacidade e operação.

## Hierarquia e autorização

Ordem organizacional: Super Admin; Direção e Vereador no mesmo nível; Gerência; Recepção como centro operacional; Medicina e Enfermagem; demais executores e operadores. Essa ordem não é regra de autorização. A matriz lista 19 perfis-base do catálogo de origem e o `COUNCIL_MEMBER` como 20º código candidato separado, sem permissões concedidas até homologação. Diretor e vereador não herdam permissões entre si. O backend, PostgreSQL/RLS, APIs e Storage deverão aplicar a mesma matriz; a visibilidade de menu nunca será considerada controle de segurança.

Dados clínicos são autorizados separadamente, segundo perfil profissional, habilitação confirmada, unidade, vínculo assistencial, finalidade e validade. Gerência ou Direção não adquire acesso clínico por cargo. Psicologia presencial e domiciliar mantêm conteúdo sigiloso. Motoristas recebem somente os dados logísticos necessários à designação.

## Limites e itens fora do MVP

O MVP cobre as Partes 01–08 abaixo. Saúde e prontuários, benefícios completos, estoque, doações, Home Care clínico, frota completa, educação completa, financeiro, patrimônio, integrações externas, comunicação automatizada, BI avançado e IA ficam em partes posteriores. Portal, login, aplicativo, autoagendamento e consultas públicas para beneficiários ficam fora do escopo. Não haverá classificação eleitoral, perfil político nem condicionamento de benefício a apoio político.

## Roadmap canônico: 18 marcos principais

O contador oficial é **Etapa 00 + Partes 01–17 = 18 marcos**. “Fases 1–9” no documento SIGS 2.1 são agrupadores de planejamento, não marcos adicionais. Subpartes (como 09A ou 10A) são checkpoints internos e não alteram essa contagem. Nenhuma parte começa antes da homologação da anterior.

| Marco | Escopo principal | Módulos SIGS 2.1 |
|---|---|---|
| 00 | Engenharia de requisitos, PRD/SRS, processos, DER, dados, indicadores, RBAC/RLS, rastreabilidade, arquitetura e qualidade | Todos como requisitos |
| 01 | Fundação, identidade, unidades, funções, autorização e auditoria | M01 |
| 02 | Configurações operacionais | M02 |
| 03 | CRM, cadastro único, origens e contatos | M03–M04 |
| 04 | Recepção, visitas, check-in/out e filas | M05–M06 |
| 05 | Solicitações, protocolos, encaminhamentos e SLA básico | M07–M08, recursos iniciais de M10 |
| 06 | Atendimentos administrativos, resultados e acompanhamento | M09, acompanhamento básico |
| 07 | Agenda presencial e externa básica | M11 |
| 08 | Gestão operacional, qualidade, histórico e indicadores básicos | recursos básicos de M33–M34 |
| 09 | Assistência, família, benefícios, estoque e doações | M19–M22 |
| 10 | Medicina, enfermagem, psicologia e fisioterapia | M12–M14 |
| 11 | Home Care e equipes externas | M15–M16 |
| 12 | Motoristas, deslocamentos, frota e logística | M17–M18 |
| 13 | Educação, cursos, turmas, matrículas e frequência | M23 |
| 14 | ERP administrativo, RH, tarefas, patrimônio, financeiro, documentos, ocorrências, ouvidoria e eventos | M24–M31 |
| 15 | Comunicação e integrações autorizadas | M32–M33 |
| 16 | BI avançado, metas e impacto social | M34 |
| 17 | IA gerencial autorizada | M35 |

## Etapa 00 — condições de saída

Antes do código, produzir e revisar: baseline 2.1; PRD; SRS; catálogo de regras; processos; DER e dicionário de dados; dicionário de indicadores; matriz RBAC por perfil/recurso/ação/escopo; especificação RLS; grants entre unidades; arquitetura; plano de segurança e privacidade; matriz de rastreabilidade individual para perguntas homologadas; plano de testes; critérios de aceite; backlog e Definition of Done.

Cada pergunta precisa ter requisito, regra, entidade/campos, fórmula ou fonte, filtros e período, perfil/escopo, parte, critério verificável e caso de teste. Fórmulas, campos ou permissões ainda não decididos ficam marcados TODO; não são inferidos como fatos. Métricas que envolvam estimativas ou juízo humano devem mostrar limites e fonte.

O pacote de rascunho está organizado em `docs/00-governanca/ETAPA_00.md`, que lista entregáveis, situação e bloqueios de homologação. Ele ainda não autoriza iniciar a Parte 01.

## Condições institucionais pendentes

Estas decisões não serão inventadas: natureza jurídica e controlador; bases legais/finalidades; retenção e descarte; processo para menores e titulares; protocolos e habilitação dos profissionais; critérios de benefícios; responsáveis por benefícios/estoque/finanças; quantidade de professores e veículos; horários e capacidades; se transporte inclui beneficiários; frequência de Home Care; orçamento/infraestrutura; migração; responsáveis pela homologação. Antes de dados reais, a instituição também deve validar incidentes, direitos dos titulares, backup/restauração e responsabilidades profissionais.

## Critério de homologação por parte

Uma parte só passa quando seus requisitos e limites estiverem confirmados, critérios de aceite verificáveis, implementação revisada, testes automatizados e funcionais aprovados, revisão de segurança/RLS concluída, migrações e documentação versionadas, sem credenciais ou dados reais em desenvolvimento, e o responsável institucional tiver homologado. Falha reabre a parte atual; não inicia a próxima.

## Aprovação

Este arquivo incorpora a correção documental solicitada e a proposta de execução/publicação de 26/11/2026. Continua aguardando revisão/aprovação técnica do solicitante e não declara o SIGS 2.1 homologado. A aprovação deste design permite preparar o plano de implementação e iniciar somente o trabalho liberado pelos gates vigentes; não substitui homologação institucional por parte, decisões de privacidade/segurança nem autorização específica para deployment de produção.
