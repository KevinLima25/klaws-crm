# REGRAS DE NEGÓCIO — CLIENTES

**Documento ID:** DOC-0033
**Nome:** CLIENTS_BUSINESS_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras de negócio para gestão de clientes no KLAWS CRM.

---

## REGRA CLI-001: CADASTRO DE CLIENTE

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Registrar novo cliente no sistema |
| **Tabela** | `customers` |
| **Campos obrigatórios** | full_name |
| **Campos opcionais** | social_name, cpf (formato: 11 dígitos), birth_date |
| **CPF** | CHECK ~ '^[0-9]{11}$' — opcional mas validado se presente |
| **Status inicial** | 'active' |
| **Soft delete** | archived_at preenchido quando excluído |
| **Autorização** | authenticated role |

---

## REGRA CLI-002: CONTATOS DO CLIENTE

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Gerenciar meios de contato do cliente |
| **Tabela** | `customer_contacts` |
| **Tipos** | phone, whatsapp, email |
| **Regras** | 1. Um contato primário por tipo (is_primary = true)<br/>2. Contato é normalizado (normalized_value)<br/>3. Pode ser verificado (is_verified)<br/>4. Consentimento registrado (consent_at)<br/>5. Soft delete via archived_at |
| **Unique** | (customer_id, contact_type, normalized_value) WHERE archived_at IS NULL |

---

## REGRA CLI-003: ENDEREÇOS DO CLIENTE

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `customer_addresses` |
| **Tipos** | residential, billing, correspondence, other |
| **Regras** | 1. Um endereço primário por tipo<br/>2. Todos os campos de endereço obrigatórios (street, number, district, city, state, postal_code)<br/>3. País padrão: 'BR'<br/>4. Soft delete via archived_at |

---

## REGRA CLI-004: MATRÍCULAS

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `customer_enrollments` |
| **Regra principal** | Número de matrícula (enrollment_number) é único e imutável |
| **Trigger** | `trg_prevent_enrollment_number_update` — impede alteração do número |
| **Status** | active, inactive, cancelled, pending_review, archived |
| **Origem** | source_system (ex: 'klaws', 'legado') |

---

## REGRA CLI-005: DEPENDENTES

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `customer_dependents` |
| **Vínculo** | FK → customer_enrollments |
| **Unique lógico** | (enrollment_id, full_name, cpf, birth_date) WHERE status = 'active' |
| **Status** | active, inactive, removed, pending_review |

---

## REGRA CLI-006: MUDANÇA DE STATUS

| Campo | Descrição |
|-------|-----------|
| **Função** | `change_customer_status()` |
| **Regras** | 1. Toda mudança de status é registrada em `customer_status_history`<br/>2. Motivo é obrigatório<br/>3. Ator (employee_id) é registrado<br/>4. Operação é atômica (status + history em transação) |

---

## REGRA CLI-007: DOCUMENTOS DO CLIENTE

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `customer_documents` |
| **Regras** | 1. SHA-256 único por cliente (deduplicação)<br/>2. drive_file_id e drive_folder_id obrigatórios<br/>3. Status: active, rejected, archived, pending_review |
| **Unique** | (customer_id, sha256) WHERE archived_at IS NULL |

---

## CRITÉRIOS DE ACEITE

- CRUD de clientes funcional via REST API
- Contatos com normalização e verificação
- Status history imutável
- Enrollment number não pode ser alterado após criação
- Documentos deduplicados por SHA-256

---

## REFERÊNCIAS

- MIGRATION: `00011_customer_core.sql`
- DOMAIN: `src/modules/customer/domain/rules.ts`
- API: `src/app/api/v1/customers/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
