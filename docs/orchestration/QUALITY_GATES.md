# Gates de qualidade e liberação

1. Requisitos: registrar origem, versão, regra e critério; separar recebido de proposto.
2. Implementação: UI/API/dados coerentes; validação de servidor; nenhuma permissão inferida.
3. Banco: migration ordenada; ACL/RLS testadas; grants fechados.
4. CI atual: run ID 49307635485 (#57) falhou em 01h/01i/01r/01x; causas conhecidas e correções locais prontas. Só considerar resolvido após novo CI integral verde.
5. Preview: READY, target=null; /api/health 200; /api/ready 503 por publicSignupPolicy=enabled. Não é prontidão operacional.
6. Integração: revisar diff e regressões; candidato permanece Draft até validação.
7. Homologação: executar casos formais no ambiente aprovado e obter aceite institucional.
8. Production: exigir ambiente aprovado, backup/rollback e autorização humana. Preview READY não é Production.
