# Patch UAT — Porta 3001 e integrações via n8n

Este patch corrige duas premissas incorretas da primeira versão:

1. O CRM do KLAWS roda em `http://localhost:3001`.
2. Credenciais do Google Drive, Google Calendar e outras integrações podem estar gerenciadas no n8n, não necessariamente no `.env` do CRM.

## Aplicação

Copie os arquivos deste patch para:

```text
C:\KLAWS\KLAWS_UAT_PACKAGE
```

Substitua os arquivos existentes quando solicitado.

Depois execute:

```powershell
cd C:\KLAWS\KLAWS_UAT_PACKAGE
powershell -ExecutionPolicy Bypass -File .\RUN_UAT_PREFLIGHT.ps1
```
