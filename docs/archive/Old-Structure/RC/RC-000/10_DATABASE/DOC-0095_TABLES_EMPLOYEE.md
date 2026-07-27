# BANCO DE DADOS — FUNCIONÁRIOS E RBAC

**Documento ID:** DOC-0095
**Nome:** EMPLOYEE_TABLES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as tabelas do módulo de funcionários e RBAC (migration 00012).

---

## ENUMS (2)

| Enum | Valores |
|------|---------|
| employee_status | active, inactive, suspended, terminated, archived |
| employee_access_status | active, disabled, pending, locked |

---

## TABELAS (14)

### employees
Tabela principal de funcionários.

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK |
| internal_enrollment | TEXT | NOT NULL, UNIQUE |
| full_name | TEXT | NOT NULL |
| cpf | TEXT | CHECK (~ '^[0-9]{11}$') |
| corporate_email | TEXT | NOT NULL, UNIQUE (lower) |
| phone | TEXT | |
| status | employee_status | DEFAULT 'active' |
| source_system | TEXT | DEFAULT 'klaws' |
| hired_at | DATE | |
| terminated_at | DATE | |

**Trigger:** `trg_prevent_employee_enrollment_update` — impede alteração de matrícula.

### employee_assignments
Atribuição de role + department + unit.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| employee_id | UUID FK → employees |
| role_id | UUID FK → roles |
| department_id | UUID FK → departments |
| unit_id | UUID FK → units |
| supervisor_employee_id | UUID FK → employees |
| started_at | TIMESTAMPTZ |
| ended_at | TIMESTAMPTZ |

**Check:** supervisor_employee_id <> employee_id
**Unique:** (employee_id) WHERE ended_at IS NULL

### employee_auth_links
Vínculo auth → employee.

**Unique:** employee_id, auth_user_id

### employee_sessions
Sessões ativas.

**Unique:** session_key_hash

### employee_audit_events
Auditoria.

---

## RBAC

### roles (12)
| Código | Nome |
|--------|------|
| super_admin | SUPER ADMIN |
| gerente | GERENTE |
| conciliador | CONCILIADOR |
| assistente_financeiro | ASSISTENTE FINANCEIRO |
| lider_vendas | LIDER DE VENDAS |
| lider_cobranca | LIDER DE COBRANCA |
| coordenador_vendas | COORDENADOR DE VENDAS |
| assessor_parcerias | ASSESSOR DE PARCERIAS |
| auxiliar_cobranca | AUXILIAR DE COBRANCA |
| pos_vendas | POS VENDAS |
| assessor_expansao | ASSESSOR DE EXPANSÃO |
| uat_role | UAT Role |

### permissions (16)
employee.read, employee.create, employee.update, employee.assign, employee.auth.link, employee.auth.disable, security.session.revoke, security.audit.view, communication.conversation.assign, communication.conversation.transfer, communication.conversation.close, communication.queue.manage, customer.read, customer.create, customer.update, customer.documents.attach

### role_permissions (48 registros)
Mapeamento N:N entre roles e permissions.

---

## POLICIES RLS

- SELECT: authenticated (tabelas operacionais)
- INSERT/UPDATE: GERENTE/ASSISTENTE FINANCEIRO (tabelas administrativas)
- SELECT auditoria: GERENTE/ASSISTENTE FINANCEIRO

---

## REFERÊNCIAS

- Migration: `00012_employee_core.sql`, `00017_seed_role_permissions.sql`
- Módulo: `src/modules/employee/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
