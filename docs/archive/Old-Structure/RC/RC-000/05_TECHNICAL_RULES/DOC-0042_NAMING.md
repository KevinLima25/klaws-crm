# REGRAS TÉCNICAS — NOMENCLATURA

**Documento ID:** DOC-0042
**Nome:** NAMING_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções de nomenclatura obrigatórias no projeto KLAWS CRM.

---

## BANCO DE DADOS

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Tabelas | snake_case, plural | `customers`, `appointment_types` |
| Colunas | snake_case | `full_name`, `created_at`, `drive_file_id` |
| PKs | `id` (UUID) | `id uuid primary key default gen_random_uuid()` |
| FKs | `{tabela}_id` | `customer_id`, `appointment_type_id` |
| Enums | snake_case prefixado | `customer_status`, `appointment_status` |
| Indexes | `idx_{tabela}_{coluna}` | `idx_customers_cpf` |
| Unique | `uq_{tabela}_{colunas}` | `uq_employee_corporate_email` |
| Triggers | `trg_{ação}` | `trg_prevent_enrollment_number_update` |
| RPCs | snake_case | `communication_has_cargo()` |

---

## TYPESCRIPT

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Arquivos | kebab-case | `supabase-repository.ts` |
| Classes | PascalCase | `SupabaseDocumentRepository` |
| Interfaces | PascalCase | `DrivePort`, `CalendarPort` |
| Tipos | PascalCase | `AppointmentStatus` |
| Funções | camelCase | `extractDocumentActorContext()` |
| Variáveis | camelCase | `adminClient`, `serviceRoleKey` |
| Constantes | UPPER_SNAKE | `STORAGE_BUCKET`, `ANON_KEY` |
| Enums | PascalCase | `CustomerStatus` |

---

## API

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Prefixo | `/api/v1/` | `/api/v1/customers` |
| Recursos | plural | `/customers`, `/documents` |
| IDs | `[id]` (param) | `/customers/[id]` |
| Sub-recursos | aninhados | `/customers/[id]/contacts` |
| Ações | POST | `/customers/[id]/status`, `/appointments/[id]/cancel` |
| Internal | `/api/v1/internal/` | `/api/v1/internal/communication/inbound` |

---

## MIGRAÇÕES

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Arquivo | `{NNNN}_{descricao}.sql` | `00010_communication_core.sql` |
| Descrição | snake_case | `add_cargo_to_profiles.sql` |

---

## WORKFLOWS N8N

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| ID | Prefixo WFCRM | `WFCRM001chat01` |
| Nome | Descritivo | `CRM Chat (Simplified Webhook)` |

---

## COMMITS

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Formato | `tipo(escopo): descrição` | `feat(rbac): seed role_permissions` |
| Tipos | feat, fix, refactor, perf, docs, test, build, chore | |

---

## REFERÊNCIAS

- DOC-0008_CONVENTIONS.md — Convenções do projeto
- ARCHITECTURE_BASELINE.md (Seção 22 — Convenções)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
