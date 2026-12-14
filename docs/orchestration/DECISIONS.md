# Decisões e regras de execução

Atualizado: 2026-12-14 06:15 UTC.

## Confirmadas

- Desenvolvimento local/DEV com dados sintéticos; Production como gate separado.
- Permissões explícitas por função, sem herança automática.
- Acesso entre unidades caso a caso, autorizado e auditado.
- F01–F08 vieram da equipe; manter sua origem distinta das propostas do solicitante.
- Manter os 18 marcos; adendo proposto registra 37 módulos, 280 questões e 100 regras.
- GitHub é o registro externo revisável; código candidato segue em branch e Draft PR.
- Draft PR #1 está aberto, com 46 arquivos, head 30750bc4e45d8258877383f022011de0bcc3d7da, base main 9c9dbf97f8697b712f8923d2898bfefb8e21ec4a.
- CI run #11 falhou; correções permanecem locais.
- Não mesclar main, liberar Production, abrir acessos ou aplicar migration hospedada sem aprovação específica.

## Aguardando homologação

RBAC completo; necessidade e retenção dos dados; valores operacionais de agenda e catálogos; compartilhamento de currículos; operação de equipamentos; M36/M37 e RN081–RN100.

## M05 — cadastro único e auditoria de alteração (decisão operacional local, 14/12/2026)

- Proibido copiar endereço, bairro, nascimento, telefone ou CEP para `requests`; esses dados pertencem ao beneficiário central.
- Não habilitar coleta/alteração desses campos até homologar um fluxo de update central com before/after e autoria auditáveis. O mecanismo de auditoria existente só cobre snapshots de unidade; não criar evento ad hoc para beneficiários.
- CPF/RG/Cartão SUS permanecem ocultos e rejeitados até aprovação específica de finalidade, necessidade, acesso e retenção.
- A origem recebida dos formulários não define obrigatoriedade por campo; não tornar campos obrigatórios por inferência. M03 deve validar data real ao implementar gravação central; os campos não são aceitos pelo endpoint de solicitação neste candidato.
- Enquanto pendente, o endpoint M07 aceita apenas vínculo pessoa/formulário, indicação e equipamento solicitado de F08. Isso é candidato parcial, sem acesso institucional/grants/RLS ou homologação.

