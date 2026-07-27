# KLAWS CRM — Audit Suite

Pacote de auditoria automatizada para execução sequencial e sem confirmação entre etapas.

## Auditorias

1. `01_CODE_QUALITY_AUDIT.ps1`
2. `02_DATABASE_AUDIT.ps1`
3. `03_SECURITY_AUDIT.ps1`
4. `04_OPERATIONAL_PREFLIGHT_AUDIT.ps1`
5. `05_FINAL_ASSESSMENT.ps1`

## Execução

Abra o PowerShell:

```powershell
cd C:\KLAWS\KLAWS_AUDIT_SUITE
powershell -ExecutionPolicy Bypass -File .\RUN_ALL_AUDITS.ps1
```

Os relatórios serão salvos em:

```text
C:\KLAWS\audit-results
```

A execução avança automaticamente entre auditorias. Ela só interrompe diante de bloqueadores técnicos graves definidos no `MASTER_EXECUTION_PROMPT.md`.
