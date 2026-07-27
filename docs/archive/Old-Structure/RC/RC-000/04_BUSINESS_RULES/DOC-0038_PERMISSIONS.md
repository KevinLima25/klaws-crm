# REGRAS DE NEGÓCIO — PERMISSÕES E RBAC

**Documento ID:** DOC-0038
**Nome:** PERMISSIONS_BUSINESS_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras de negócio para o sistema de permissões (RBAC) do KLAWS CRM.

---

## REGRA PER-001: ESTRUTURA RBAC

```
Roles (12)
    │
    ├── Mapeamento (role_permissions — 48 registros)
    │       │
    ▼       ▼
Permissions (16)
    │
    ▼
RLS Policies (banco) + Application Auth (código)
    │
    ▼
Ações do usuário
```

---

## REGRA PER-002: ROLES (12)

| Código | Nome | Nível |
|--------|------|-------|
| super_admin | SUPER ADMIN | Máximo |
| gerente | GERENTE | Alto |
| conciliador | CONCILIADOR | Médio |
| assistente_financeiro | ASSISTENTE FINANCEIRO | Médio |
| lider_vendas | LIDER DE VENDAS | Médio |
| lider_cobranca | LIDER DE COBRANCA | Médio |
| coordenador_vendas | COORDENADOR DE VENDAS | Médio |
| assessor_parcerias | ASSESSOR DE PARCERIAS | Médio |
| auxiliar_cobranca | AUXILIAR DE COBRANCA | Baixo |
| pos_vendas | POS VENDAS | Baixo |
| assessor_expansao | ASSESSOR DE EXPANSÃO | Médio |
| uat_role | UAT Role | Teste |

---

## REGRA PER-003: PERMISSIONS (16)

| Código | Descrição | Categoria |
|--------|-----------|-----------|
| employee.read | Visualizar funcionários | Employee |
| employee.create | Criar funcionários | Employee |
| employee.update | Atualizar funcionários | Employee |
| employee.assign | Atribuir funções | Employee |
| employee.auth.link | Vincular auth | Employee |
| employee.auth.disable | Desativar acesso | Employee |
| security.session.revoke | Revogar sessões | Security |
| security.audit.view | Visualizar auditoria | Security |
| communication.conversation.assign | Atribuir conversas | Communication |
| communication.conversation.transfer | Transferir conversas | Communication |
| communication.conversation.close | Fechar conversas | Communication |
| communication.queue.manage | Gerenciar filas | Communication |
| customer.read | Visualizar clientes | Customer |
| customer.create | Criar clientes | Customer |
| customer.update | Atualizar clientes | Customer |
| customer.documents.attach | Anexar documentos | Customer |

---

## REGRA PER-004: MAPEAMENTO ROLE → PERMISSION

### super_admin (16 permissions)
Todas as permissions do sistema.

### gerente (8 permissions)
employee.read, communication.* (assign, transfer, close), customer.* (read, create, update, documents.attach)

### demais roles
Permissões específicas conforme necessidade funcional (48 mappings no total).

---

## REGRA PER-005: RLS (ROW LEVEL SECURITY)

### Padrão 1: authenticated
```sql
auth.role() = 'authenticated'
```
Tabelas operacionais: customers, employees, appointments, documents, etc.

### Padrão 2: cargo específico
```sql
public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])
```
Tabelas administrativas: conciliacoes, document_audit_events, employee_sessions, etc.

### Padrão 3: proprietário
```sql
auth.uid() = user_id
```
Dados pessoais: chat_messages, comprovantes.

---

## REGRA PER-006: APPLICATION AUTH

Além do RLS, o código verifica permissões via:
```typescript
extractDocumentActorContext(supabase)  // extrai employee_id + cargo
assertMayCreateDocument(employeeId)    // verifica permissão
assertMayUpdateDocument(employeeId, docId)
assertMayProcess(employeeId, docId)
assertMayShare(employeeId, docId)
```

---

## REGRA PER-007: CARGOS PRIVILEGIADOS

| Cargo | Privilégios Especiais |
|-------|----------------------|
| GERENTE | Gerenciar funcionários, configurações, auditoria |
| ASSISTENTE FINANCEIRO | Conciliação, importação, configurações financeiras |
| LIDER DE VENDAS | Gerenciar equipe de vendas |
| LIDER DE COBRANCA | Gerenciar equipe de cobrança |

---

## REGRA PER-008: ATRIBUIÇÃO DE FUNÇÃO

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `employee_assignments` |
| **Regras** | 1. Funcionário tem no máximo 1 cargo ativo<br/>2. Atribuição inclui role + department + unit<br/>3. Supervisor pode ser atribuído (mas não o próprio funcionário)<br/>4. Histórico de atribuições é mantido (ended_at) |

---

## CRITÉRIOS DE ACEITE

- 12 roles criadas e acessíveis via REST
- 16 permissions definidas
- 48 role_permissions mapeadas
- RLS bloqueia acesso não autorizado
- Application auth verifica permissões

---

## REFERÊNCIAS

- MIGRATION: `00012_employee_core.sql`, `00017_seed_role_permissions.sql`
- SECURITY: `src/modules/employee/security/effective-permissions.ts`
- AUTH: `src/modules/employee/auth/resolve-employee-context.ts`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
