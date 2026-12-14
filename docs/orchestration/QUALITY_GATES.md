# Gates de qualidade e liberação

1. Requisitos: registrar origem, versão, regra e critério; separar recebido de proposto.
2. Implementação: UI/API/dados coerentes; validação de servidor; nenhuma permissão inferida.
3. Banco: migration ordenada; ACL/RLS testadas; grants fechados.
4. CI atual: #61 e #60 SUCCESS no commit dbccd01; aplicação, DB/pgTAP/Auth/MFA/01B e secret scan passaram. 691 assertions em 32 arquivos.
5. Preview: READY, target=null; /api/health 200; /api/ready 503 por publicSignupPolicy=enabled. Não é prontidão operacional.
6. Integração: revisar diff e regressões; candidato permanece Draft até validação.
7. Homologação: executar casos formais no ambiente aprovado e obter aceite institucional.
8. Production: exigir ambiente aprovado, backup/rollback e autorização humana. Preview READY não é Production.
