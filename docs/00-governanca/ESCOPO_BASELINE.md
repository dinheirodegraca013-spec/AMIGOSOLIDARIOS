# Baseline de escopo — SIGS 2.2 (adendo sujeito à homologação)

**Estado:** requisitos aguardam homologação institucional. A execução técnica da 01C foi aprovada somente em DEV/Preview com conta sintética; isso não autoriza usuários/dados reais nem Produção.
**Fonte principal:** documento mestre SIGS 2.1, recebido em 25/11/2026.
**Adendo:** requisitos de formulários encaminhados pela equipe Amigos Solidários em 03/12/2026; módulos, campos complementares e regras novas estão identificados abaixo como propostos/candidatos até homologação.
**Instituição:** Amigos Solidários.
**Ambientes:** stack Supabase local isolada no WSL foi escolhida para desenvolvimento 01B (D00-23). O solicitante confirmou `ephujmowttoqckmlizpm` como DEV e aprovou a 01C técnica para DEV/Preview com conta sintética. Revalidação em 2026-12-11: Supabase está `ACTIVE_HEALTHY`, há 5 migrations remotas, uma tabela auxiliar `private.sigs_auth_recovery_grants` com RLS e zero linhas, nenhuma tabela em `public`, e um usuário Auth confirmado e ativo. A senha não foi consultada. `postgres` tem defaults de privilégios endurecidos; defaults de `supabase_admin` continuam sob gestão da plataforma. Produção exige projeto Supabase separado, ainda não selecionado/configurado; o estado da Vercel é registrado na linha seguinte.
**Vercel selecionada:** `amigosolidariosofc`; Preview direta `[identificador de deployment omitido]` ficou READY em 2026-12-13, `target=null`, sem alias confirmado; SSO habilitado e projeto `live=false`. Smoke autenticado: `/`, assets CSS/JS e `/api/health` 200; `/api/ready` 503 por cadastro público ativo no DEV. Login hospedado não testado. Production segue sem deployment ativo confirmado.

## Objetivo e limites

Entregar uma aplicação web responsiva para gestão interna dos serviços e recursos do Amigos Solidários. Beneficiários não terão conta, portal, autoatendimento, pré-cadastro ou acesso individual ao sistema. O escopo inclui uma instituição com múltiplas unidades; multi-instituição não faz parte da primeira versão.

O roadmap oficial tem 18 marcos: Etapa 00 de engenharia de requisitos e Partes 01–17. Cada marco deve ser concluído, verificado e homologado antes de iniciar o seguinte. O roadmap de referência está em `ROADMAP.md`.

## Decisões confirmadas

- Hierarquia organizacional: Super Admin; Direção e Vereador no mesmo nível; Gerência; Recepção; Medicina e Enfermagem; demais executores/operadores. A hierarquia não concede permissão automaticamente. Direção e Vereador são perfis distintos; vereador permanece candidato, sem acesso até receber permissões explícitas aprovadas.
- RBAC explícito, sem herança automática. Acúmulo de função exige atribuição explícita e auditada.
- Dados clínicos exigem papel profissional, habilitação, vínculo assistencial, finalidade e escopo próprios.
- Acesso entre unidades não é automático. O grant é condição de compartilhamento para um beneficiário e funcionário específicos, com finalidade, motivo, aprovação, validade e revogação; só permite leitura com a capacidade explícita `beneficiary.admin_timeline.read` também atribuída ao funcionário. Nenhuma condição isolada libera conteúdo; nunca há acesso clínico.
- Diretor aprova grants para outros funcionários. Super Admin aprova quando o Diretor é o destinatário e não recebe acesso ao conteúdo.
- Códigos controlados de finalidade/motivo para a tela de aprovação do Super Admin são proposta técnica de minimização; taxonomia e validação permanecem pendentes de homologação na Etapa 00. Não exibir texto livre nessa aprovação.
- Q001–Q215 derivam das categorias/faixas explicitadas no §11 do SIGS 2.0 e também organizadas no §11 do SIGS 2.1; os domínios Q151–Q215 são detalhados ainda em M16–M18 do SIGS 2.0 (Home Care/operações externas, motoristas e frota/logística). O SIGS 2.0 não fornece enunciados literais; as redações Q001–Q215 foram elaboradas internamente. Q216–Q250 são propostas adicionais elaboradas pela equipe. Q251–Q280 são propostas do solicitante apresentadas em 14/12/2026 e continuam candidatas até homologação de fonte, fórmula, escopo e privacidade. A proveniência deve constar por linha na matriz. Nada aqui autoriza coleta ou ativação de métricas.
- Nenhuma informação de atendimento será usada para perfil político/eleitoral, persuasão ou condicionamento de benefício.
- O adendo 2.2 mantém 18 marcos e propõe atualizar o inventário para 37 módulos, 280 questionamentos gerenciais e 100 regras de negócio. Q251–Q280 foram propostas pelo solicitante; fórmulas, fontes, escopos, privacidade e critérios ainda precisam de homologação. RN081–RN100 também são propostas do solicitante, não regras institucionais aprovadas.
- Os formulários F01–F08 são requisitos operacionais recebidos da equipe. Seus campos e fluxos devem integrar Partes 02–05 sem criar cadastros de beneficiários por formulário. O formulário só pode coletar dados após finalidade, necessidade, base legal, retenção e acesso serem aprovados; os campos RG, CPF, Cartão SUS e demais dados sensíveis permanecem bloqueados enquanto isso não ocorrer.
- M36 (Currículos e Empregabilidade) e M37 (Equipamentos Hospitalares e Assistivos) são módulos propostos para ampliação do escopo. Campos adicionais, documentos, compartilhamento com empresas, empréstimos, manutenção, higienização e indicadores são candidatos sujeitos à aprovação. Não iniciar implementação completa ou habilitar acesso antes do aceite do respectivo requisito e da etapa prevista.
- O campo Indicação deve ser registrado como informação de origem assistencial, se aprovado. Não será critério para prioridade, concessão de benefício, ranking de influência, perfilização política ou uso eleitoral. Identificação de terceiros e compartilhamento dependem de finalidade e autorização específicas.

## MVP

Partes 01–08: Fundação; Configurações; CRM Social; Recepção; Solicitações; Atendimentos administrativos; Agenda básica; Gestão operacional inicial. Itens clínicos completos, assistência/benefícios completos, estoque, Home Care clínico, frota completa, educação, ERP, comunicação externa, BI avançado e IA são entregas posteriores descritas no roadmap.

## Regras de mudança

Mudança de escopo requer registro de origem, justificativa, impacto em partes, privacidade, permissões, dados, aceite e testes. Mudança de finalidade ou acesso sensível depende de homologação institucional. Ideias e perguntas propostas permanecem separadas de requisitos aprovados.

## Pendências que impedem a homologação final da Etapa 00

Natureza jurídica/controlador e bases legais; retenção/descarte; tratamento de menores; responsável por privacidade/incidentes; profissionais habilitados e protocolos clínicos; critérios e alçadas de benefícios; donos dos módulos de estoque, finanças e Ouvidoria; escala/horário/capacidade; transporte de beneficiários ou apenas de equipes; quantidade de professores/veículos; migração, orçamento e responsáveis formais pela homologação. Permanecem listadas em `docs/superpowers/specs/2026-11-25-sigs-design.md` até decisão institucional.
