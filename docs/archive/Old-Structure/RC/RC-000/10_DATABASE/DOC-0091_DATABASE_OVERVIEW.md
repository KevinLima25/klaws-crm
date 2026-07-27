# BANCO DE DADOS — VISÃO GERAL

**Documento ID:** DOC-0091
**Nome:** DATABASE_OVERVIEW
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Apresentar a visão geral do banco de dados do KLAWS CRM, incluindo arquitetura, tecnologias e organização.

---

## INFORMAÇÕES GERAIS

| Elemento | Valor |
|----------|-------|
| Tecnologia | PostgreSQL 15+ (Supabase Cloud) |
| Schema | `public` |
| Tabelas | 59 |
| Enums | 22 |
| Funções (RPCs) | 10 |
| Triggers | 3 |
| Migrações | 17 |
| RLS habilitado | 59/59 tabelas (100%) |

---

## DIAGRAMA DE RELACIONAMENTO (MÓDULOS)

```mermaid
erDiagram
    CUSTOMERS ||--o{ CUSTOMER_ADDRESSES : has
    CUSTOMERS ||--o{ CUSTOMER_CONTACTS : has
    CUSTOMERS ||--o{ CUSTOMER_ENROLLMENTS : has
    CUSTOMERS ||--o{ CUSTOMER_NOTES : has
    CUSTOMERS ||--o{ CUSTOMER_STATUS_HISTORY : has
    CUSTOMER_ENROLLMENTS ||--o{ CUSTOMER_DEPENDENTS : has
    CUSTOMER_ENROLLMENTS ||--o{ CUSTOMER_INTEGRATION_REFS : has

    EMPLOYEES ||--o{ EMPLOYEE_ASSIGNMENTS : has
    EMPLOYEES ||--o{ EMPLOYEE_AUTH_LINKS : has
    EMPLOYEES ||--o{ EMPLOYEE_SESSIONS : has
    EMPLOYEES ||--o{ EMPLOYEE_AUDIT_EVENTS : has
    ROLES ||--o{ ROLE_PERMISSIONS : defines
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines

    DOCUMENTS ||--o{ DOCUMENT_VERSIONS : versions
    DOCUMENTS ||--o{ DOCUMENT_PROCESSING : processes
    DOCUMENTS ||--o{ DOCUMENT_LINKS : links
    DOCUMENTS ||--o{ DOCUMENT_SHARES : shares
    DOCUMENTS ||--o{ DOCUMENT_AUDIT_EVENTS : audits
    DOCUMENTS ||--o{ DOCUMENT_TAG_LINKS : tags

    APPOINTMENTS ||--o{ APPOINTMENT_EVENTS : logs
    APPOINTMENT_TYPES ||--o{ APPOINTMENTS : typed

    COMMUNICATION_CONVERSATIONS ||--o{ COMMUNICATION_MESSAGES : has
    COMMUNICATION_CONVERSATIONS ||--o{ COMMUNICATION_ASSIGNMENTS : assigned
    COMMUNICATION_CONVERSATIONS ||--o{ COMMUNICATION_QUEUE_ENTRIES : queued
    COMMUNICATION_CONTACTS ||--o{ COMMUNICATION_CONVERSATIONS : from

    RECONCILIATION_RUNS ||--o{ RECONCILIATION_MATCHES : produces
    PAYMENT_RECEIPTS ||--o{ RECONCILIATION_MATCHES : matched
    BANK_TRANSACTIONS ||--o{ RECONCILIATION_MATCHES : matched
```

---

## MIGRAÇÕES

| # | Arquivo | Novas Tabelas | Data |
|---|---------|--------------|------|
| 0001 | 00001_initial.sql | profiles, chat_messages | 07-17 |
| 0002 | 00002_add_cargo_to_profiles.sql | — (alter) | 07-17 |
| 0003 | 00003_add_comprovantes_agentes_config.sql | comprovantes, message_buffer, agentes_config | 07-17 |
| 0004 | 00004_create_importacoes.sql | importacoes | 07-17 |
| 0005 | 00005_add_observacao_to_importacoes.sql | — (alter) | 07-17 |
| 0006 | 00006_create_conciliacoes.sql | conciliacoes | 07-17 |
| 0007 | 00007_create_conciliacao_logs.sql | conciliacao_logs | 07-17 |
| 0008 | 00008_conciliacao_archecture_refactor.sql | — (refactor) | 07-17 |
| 0009 | 00009_create_rpc_get_conciliacao_status_counts.sql | — (function) | 07-17 |
| 0010 | 00010_communication_core.sql | 7 enums, 9 tables | 07-23 |
| 0011 | 00011_customer_core.sql | 12 tables | 07-23 |
| 0012 | 00012_employee_core.sql | 14 tables | 07-23 |
| 0013 | 00013_documents_core.sql | 9 tables | 07-23 |
| 0014 | 00014_scheduling_core.sql | 4 tables | 07-23 |
| 0015 | 00015_reconciliation_core.sql | 4 tables | 07-23 |
| 0016 | 00016_analytics_core.sql | 3 tables | 07-23 |
| 0017 | 00017_seed_role_permissions.sql | — (seed) | 07-24 |

---

## FUNÇÕES (RPCs)

| Função | Retorno | Módulo |
|--------|---------|--------|
| `handle_new_user()` | TRIGGER | Core |
| `communication_has_cargo(text[])` | BOOLEAN | Communication |
| `communication_assign_conversation(...)` | UUID | Communication |
| `communication_queue_position(uuid)` | INTEGER | Communication |
| `change_customer_status(...)` | VOID | Customer |
| `get_conciliacao_status_counts()` | TABLE | Reconciliation |
| `disable_employee_access(uuid)` | VOID | Employee |
| `prevent_enrollment_number_update()` | TRIGGER | Customer |
| `show_limit()` | TEXT | Core |
| `show_trgm()` | TEXT | Core |

---

## CONVENÇÕES DO BANCO

| Elemento | Padrão |
|----------|--------|
| Tabelas | snake_case, plural |
| PK | UUID v4, `gen_random_uuid()` |
| FKs | `{tabela}_id` |
| Timestamps | `created_at`, `updated_at` (timestamptz) |
| Soft delete | `archived_at` |
| Booleanos | `is_active` |
| JSON | `jsonb` |
| RLS | 100% das tabelas |

---

## REFERÊNCIAS

- `crm/supabase/migrations/` — 17 migrations
- DOC-0072_DATABASE_CONVENTIONS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
