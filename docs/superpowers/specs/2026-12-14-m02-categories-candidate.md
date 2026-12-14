# Catálogo de categorias — exploração local M02

## Objetivo e limite

Explorar localmente a função “Categorias”, listada no catálogo M02 e citada no TC073. Esta proposta não constitui aceite de 02B nem conclusão do TC073.

## Modelo exploratório

- Categoria pertence a uma unidade e tem UUID gerado pelo banco, nome obrigatório, estado candidato `active`/`inactive`, versão positiva, autoria e timestamps técnicos gerados pelo banco.
- Cada criação/edição guarda histórico append-only atomicamente. Não há exclusão física nem valores iniciais.
- Status/timestamps não definem vigência efetiva, efeitos retroativos, retenção ou descarte; essas regras continuam indefinidas e não serão simuladas.
- Não inferir taxonomia, código, unicidade de nome, fonte ou consumidor.

## Semântica e gates

- A função M02 não define a fonte das categorias, seus consumidores, gestor/leitor ou efeito operacional. D00-03/09/14/16/18 continuam como gates de privacidade/retenção, parâmetros/lifecycle, homologação, alçadas/escopo e evidências/aceite.
- Capacidades candidatas: `config.categories.read_active` e `config.categories.manage`; a entrada no catálogo de permissões não atribui cargo ou acesso.
- Proposta de leitura pendente de homologação: `read_active` retornaria somente itens ativos; `manage` poderia inspecionar itens ativos e inativos; itens inativos nunca devem ser oferecidos a futuro consumidor. Nenhum consumidor é implementado nesta exploração.
- A API requer AAL2, origem/transporte permitidos, autorização explícita e escopo exato da unidade. Sem mappings, atribuições, policies, grants ou EXECUTE liberado, acesso real segue negado. RLS fica ENABLE+FORCE.
- A interface não mostra dados sem resposta autorizada nem anuncia sucesso sem confirmação válida.

## Evidências esperadas

- Testes unitários com mocks podem demonstrar os caminhos candidatos da API, inclusive um caminho positivo autorizado; isso não prova uma autorização real nem completa TC073.
- pgTAP somente comprova estrutura e negação contínua das roles API; não adicionar policies/grants em local, DEV, hospedagem ou Production.
- Critérios locais incluem histórico imutável, OCC, falha sem gravação parcial, negativa de reativação até D00-09 e unidade inativa. M02/02B só pode ser aceito após decisão/homologação dos gates e teste integrado aprovado.
