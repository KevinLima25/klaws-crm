# BANCO DE DADOS — CLIENTES

**Documento ID:** DOC-0094
**Nome:** CUSTOMER_TABLES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as tabelas do módulo de clientes (migration 00011).

---

## ENUMS (6)

| Enum | Valores |
|------|---------|
| customer_status | active, inactive, blocked, cancelled, pending_review, archived |
| enrollment_status | active, inactive, cancelled, pending_review, archived |
| dependent_status | active, inactive, removed, pending_review |
| customer_contact_type | phone, whatsapp, email |
| customer_address_type | residential, billing, correspondence, other |
| customer_document_status | active, rejected, archived, pending_review |

---

## TABELAS (12)

### customers
Tabela principal de clientes.

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK |
| full_name | TEXT | NOT NULL |
| social_name | TEXT | |
| cpf | TEXT | CHECK (~ '^[0-9]{11}$') |
| birth_date | DATE | |
| status | customer_status | DEFAULT 'active' |
| source_system | TEXT | DEFAULT 'klaws' |
| archived_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ | DEFAULT now() |

**Indexes:** uq_customers_cpf (UNIQUE WHERE cpf IS NOT NULL), ix_customers_full_name_trgm (GIN)

### customer_addresses
Endereços dos clientes (1:N).

**Unique:** (customer_id, address_type) WHERE is_primary=true

### customer_contacts
Contatos dos clientes (1:N).

**Unique:** (customer_id, contact_type, normalized_value) WHERE archived_at IS NULL

### customer_enrollments
Matrículas.

**Unique:** enrollment_number (imutável via trigger)

### customer_dependents
Dependentes (FK → enrollments).

### customer_documents
Documentos dos clientes.

**Unique:** (customer_id, sha256) WHERE archived_at IS NULL

### customer_notes
Notas internas.

### customer_status_history
Histórico de mudanças de status.

### customer_integration_references
Referências de integração externa.

---

## FUNÇÕES

- `change_customer_status(uuid, customer_status, text, uuid, text)` — Muda status + registra histórico
- `prevent_enrollment_number_update()` — Trigger que impede alteração de matrícula

---

## POLICIES RLS

- SELECT/INSERT/UPDATE: authenticated role
- customer_status_history SELECT: GERENTE, LIDER DE VENDAS, LIDER DE COBRANCA, ASSISTENTE FINANCEIRO

---

## REFERÊNCIAS

- Migration: `00011_customer_core.sql`
- Módulo: `src/modules/customer/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
