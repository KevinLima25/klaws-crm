# MATRIZ DE DEPENDÊNCIAS

**Documento ID:** DOC-0132
**Nome:** DEPENDENCY_MATRIX
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Mapear as dependências entre módulos, integrações e serviços do KLAWS CRM.

---

## DEPENDÊNCIAS ENTRE MÓDULOS

| Módulo | Depende de | Fornece para |
|--------|-----------|-------------|
| Core (auth) | Supabase Auth | Todos os módulos |
| Employee | Core | Customer, Documents, Communication |
| Customer | Core, Employee | Communication, Documents, Scheduling |
| Documents | Core, Employee, Storage | Customer, Communication |
| Communication | Core, Employee, Customer | — |
| Scheduling | Core, Employee, Customer | — |
| Reconciliation | Core, Employee, Customer | — |
| Analytics | Core | — |

---

## DEPENDÊNCIAS DE INTEGRAÇÃO

```
CRM Web ──────────► Supabase (PostgreSQL + Auth + Storage)
    │
    ├─────────────► n8n (webhooks)
    │
    └─────────────► OCR Service (Tesseract)

n8n ──────────────► Supabase (service_role)
    │
    ├─────────────► WAHA (WhatsApp API)
    ├─────────────► OCR Service
    ├─────────────► Google Drive API (via OAuth2)
    ├─────────────► Google Calendar API (via OAuth2)
    ├─────────────► Google Gemini API
    └─────────────► Telegram API

WAHA ─────────────► WhatsApp Web (via Puppeteer)
    │
    └─────────────► n8n (webhook)
```

---

## MATRIZ DE IMPACTO

| Serviço | Impacto se Indisponível | Dependências Críticas |
|---------|------------------------|----------------------|
| Supabase | Sistema completamente inoperante | Nenhuma (é a base) |
| n8n | Chat + OCR + WhatsApp não processam | CRM depende de n8n started |
| CRM | Frontend + API indisponíveis | n8n |
| OCR | OCR de comprovantes não funciona | Nenhum (standalone) |
| WAHA | WhatsApp não funciona | Nenhum (standalone) |

---

## DEPENDÊNCIAS DE DADOS

```mermaid
graph TB
    AUTH[Supabase Auth] --> PROFILES[profiles]
    AUTH --> EMPLOYEES[employees]
    EMPLOYEES --> ASSIGNMENTS[employee_assignments]
    ROLES[roles] --> ASSIGNMENTS
    ROLES --> ROLE_PERMS[role_permissions]
    PERMS[permissions] --> ROLE_PERMS

    CUSTOMERS[customers] --> ADDRESSES[customer_addresses]
    CUSTOMERS --> CONTACTS[customer_contacts]
    CUSTOMERS --> ENROLLMENTS[customer_enrollments]
    ENROLLMENTS --> DEPENDENTS[customer_dependents]

    DOCUMENTS[documents] --> VERSIONS[document_versions]
    DOCUMENTS --> PROCESSING[document_processing]
    DOCUMENTS --> LINKS[document_links]

    CONTACTS[communication_contacts] --> CONVERSATIONS[communication_conversations]
    CONVERSATIONS --> MESSAGES[communication_messages]
    CONVERSATIONS --> ASSIGN[communication_assignments]

    APPT_TYPES[appointment_types] --> APPOINTMENTS[appointments]
    APPOINTMENTS --> APPT_EVENTS[appointment_events]

    RECEIPTS[payment_receipts] --> MATCHES[reconciliation_matches]
    TX[bank_transactions] --> MATCHES
    MATCHES --> RUNS[reconciliation_runs]
```

---

## DEPENDÊNCIAS DE AMBIENTE

| Serviço | Docker | Porta | Rede | Volume |
|---------|--------|-------|------|--------|
| CRM | node:20-alpine | 3000→3001 | klaws_infra | ../crm:/app |
| n8n | n8nio/n8n | 5678 | klaws_infra | ./n8n/data |
| OCR | alpine:3.24 | 3002 | klaws_infra | — |
| WAHA | devlikeapro/waha | 3000 | klaws_infra | ./waha/sessions |

---

## REFERÊNCIAS

- DOC-0131_EXECUTION_PLAN.md
- ARCHITECTURE_BASELINE.md (Seção 23)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
