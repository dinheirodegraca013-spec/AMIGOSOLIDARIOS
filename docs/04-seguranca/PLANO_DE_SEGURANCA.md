# Plano de segurança — SIGS 2.1

**Estado:** requisitos iniciais, não auditoria técnica nem aprovação de operação.

## Ativos e ameaças prioritárias

Ativos: identidade de funcionários, cadastro/contatos/endereço, informações clínicas e psicológicas, dados de menores/famílias, protocolos, benefícios, finanças, documentos, relatos de Ouvidoria e identidade de relatores, credenciais, trilhas de auditoria e backups. Ameaças: conta comprometida, atribuição indevida de papel, acesso entre unidades, enumeração por API, fuga por relatório/Storage/log, correlação de remetente por autenticação/telemetria, retaliação por denúncia, conflito de interesse no tratamento, abuso de privilégio técnico, erro humano, indisponibilidade, perda/corrupção de dados e uso eleitoral incompatível.

## Controles exigidos

- Autenticação individual, MFA conforme decisão institucional, sessão revogável, inativação rápida e proteção contra força bruta.
- Menor privilégio, papéis sem herança, autorização contextual no servidor e RLS negando por padrão.
- Segregação de clínica/psicologia, campos mínimos para recepção/transporte e armazenamento privado.
- Auditoria de autenticação, privilégios, grants, consulta clínica, operações críticas, exportação e ações corretivas.
- Segredos fora de Git/browser; revisão de dependências, validação de entradas e proteção de API/RPC.
- Respostas HTML de produção usam CSP nonce por requisição, restringem scripts/conexões, bloqueiam objetos/frames e atualizam recursos inseguros para HTTPS; nenhuma exceção de desenvolvimento vaza para produção. Cabeçalhos também reduzem MIME sniffing, enquadramento e vazamento de referrer.
- Dados fictícios em desenvolvimento; ambientes, chaves e backups separados; nenhum dado real em log de teste.
- Monitoramento, alertas, resposta a incidente e restauração praticada.
- Ouvidoria: separar identidade, narrativa e autoria de digitação; impor checagem server-side de conflito em leitura e transições; impedir que logs/telemetria/notificações revelem relato; anonimato permanece desativado até D00-22 e evidência de não reidentificação.

## Processo de revisão por entrega

Inventário de dados e tabelas → modelo de ameaça da parte → matriz papel/recurso/ação/escopo → revisão de policy RLS/API/Storage → testes negativos e positivos → revisão de logs/segredos → aprovação do responsável. Incidente crítico de acesso impede homologação.

## Pendências

MFA obrigatório, requisitos de sessão, classificação de risco, gestão de chaves, responsáveis por incidentes, prazo de comunicação, fornecedor/região, política de vulnerabilidades, revisão periódica de acessos e auditoria independente precisam de aprovação e avaliação institucional.
