# Backup e recuperação — SIGS 2.1

**Estado:** requisitos para orçamento e homologação; não há backup configurado por este documento.

## Requisitos

- Ambientes de desenvolvimento, homologação e produção têm dados e credenciais separados.
- Inventariar a recuperação por componente: banco PostgreSQL (incluindo Auth e metadados), objetos do Storage, migrations/seed, código/configuração de implantação e referências necessárias para recuperar segredos por um processo separado. Não armazenar valores de segredo junto com o backup nem copiar conteúdo real de produção para desenvolvimento.
- Backups são protegidos, monitorados e sujeitos à retenção aprovada; acesso e restauração são auditados.
- Restauração é testada periodicamente em ambiente isolado e gera evidência de integridade e tempo.
- O plano contempla corrupção, erro de migração, perda de credencial, indisponibilidade do provedor e incidente de segurança.
- Chaves e cópias de backup não ficam no repositório nem disponíveis ao navegador.
- Retenção de backup deve ser compatível com retenção/descarte do dado de origem: documentar prazo de expiração das cópias, tratamento de exclusões/correções pendentes e exceções legais aprovadas. Expirar cópia não substitui o descarte operacional da fonte.

## Evidência mínima de restauração

Cada exercício aprovado registra ambiente de origem e destino, versão/commit, componentes incluídos e ausentes, identificação não secreta do backup, instante da cópia e da restauração, checksums ou validações de integridade, erros encontrados, RPO/RTO observados e responsável/aprovador. Usar ambiente isolado e dados sintéticos; não validar restauração de produção copiando dados pessoais para desenvolvimento. Logar identificadores técnicos mínimos, nunca o conteúdo restaurado.

Falha, componente não recuperado, integridade divergente ou meta excedida mantém o gate de resiliência fechado; registrar correção, novo exercício e evidência do resultado antes de release.

## Metas propostas pela fonte

RPO de até 24 horas e RTO de até 4 horas aparecem como propostas no documento mestre. Não são SLO aprovado. Validar criticidade, orçamento, plano Supabase/Vercel, retenção e capacidade de restauração antes de definir meta.

## Gate antes de produção

Definir responsável e substituto, frequência, retenção e descarte, criptografia, localização/região, segregação e recuperação de chaves, acesso de emergência, alerta de falha, componentes cobertos e exceções, exercícios de restauração e aprovador institucional. Nenhuma dessas definições ou operações está configurada/aprovada por este documento.
