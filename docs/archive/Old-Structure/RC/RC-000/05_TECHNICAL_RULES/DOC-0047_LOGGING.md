# REGRAS TÉCNICAS — LOGGING

**Documento ID:** DOC-0047
**Nome:** LOGGING
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os padrões de logging para o KLAWS CRM.

---

## TIPOS DE LOG

| Tipo | Onde | O quê |
|------|------|-------|
| Application | Docker stdout (container logs) | Erros de aplicação, requisições |
| n8n | n8n Event Logs (SQLite) | Execução de workflows |
| WAHA | Waha logs (Docker) | Eventos WhatsApp |
| OCR | Docker stdout | Requisições OCR |
| Audit | Tabelas de auditoria (banco) | Ações de usuário (ver DOC-0039) |

---

## AUDITORIA (LOGS DE NEGÓCIO)

### Tabelas
| Tabela | Eventos |
|--------|---------|
| `document_audit_events` | download, create, update, delete, archive |
| `employee_audit_events` | create, disable, session_revoke |
| `communication_events` | assign, transfer, close |
| `appointment_events` | created, cancelled |
| `customer_status_history` | status changes |
| `conciliacao_logs` | execution steps |

### Estrutura Padrão
```sql
id uuid primary key default gen_random_uuid(),
event_type text not null,
payload jsonb not null default '{}',
created_at timestamptz not null default now()
```

---

## LOGS DE APLICAÇÃO (DOCKER)

Os logs de cada container podem ser acessados via:
```bash
docker logs crm       # Logs do Next.js (console.log, erros)
docker logs n8n       # Logs do n8n (workflows, erros, execuções)
docker logs ocr-service  # Logs do OCR (requisições, erros Tesseract)
docker logs waha      # Logs do WAHA (WhatsApp, sessão)
```

---

## LOGS DO N8N

O n8n possui arquivos de log em:
```
infrastructure/n8n/data/n8nEventLog.log
infrastructure/n8n/data/n8nEventLog-1.log  (rotacionado)
infrastructure/n8n/data/n8nEventLog-2.log
infrastructure/n8n/data/n8nEventLog-3.log
```

---

## REGRAS DE LOGGING

| # | Regra |
|---|-------|
| LOG-001 | Toda operação crítica deve ter log de auditoria no banco |
| LOG-002 | Erros devem ser logados antes de retornar resposta |
| LOG-003 | Logs de auditoria são imutáveis (append-only) |
| LOG-004 | Não logar dados sensíveis (senhas, tokens) |
| LOG-005 | n8n Event Logs são auto-gerenciados |

---

## REFERÊNCIAS

- DOC-0039_AUDIT.md — Regras de auditoria
- docker-compose.yml — Configuração de logs

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
