# DATABASE DOCUMENTATION
**Documento:** DOC-0010
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. DATABASE OVERVIEW

O KLAWS CRM utiliza Supabase (PostgreSQL) como banco de dados principal. O schema contém 59 tabelas, 16 enum types, 7 triggers, 11 funções/RPCs, e 17 migrações numeradas.

| Métrica | Valor |
|---------|-------|
| Tabelas | 59 |
| Enum Types | 16 |
| Triggers | 7 |
| Funções/RPCs | 11 |
| Migrações | 17 |
| Índices | 45+ |
| Políticas RLS | 90+ |

---

## 2. TABELAS POR MÓDULO

### 2.1 Foundation / Auxiliary (Migrações 00001-00009)

| Tabela | Migração | Descrição | RLS |
|--------|----------|-----------|-----|
| `profiles` | 00001 | Perfis de usuário (auto-criados no signup) | Sim |
| `chat_messages` | 00001 | Mensagens do chat web (legado) | Sim |
| `funcionarios` | 00002 | Funcionários com cargo (base de autorização) | Sim |
| `comprovantes` | 00003 | Comprovantes de pagamento processados por OCR | Sim |
| `agentes_config` | 00003 | Configuração de agentes por cargo | Sim |
| `message_buffer` | 00003 | Buffer de mensagens do n8n | Sim |
| `importacoes` | 00004 | Importações de planilhas financeiras | Sim |
| `conciliacoes` | 00006 | Resultados da conciliação | Sim |
| `conciliacao_logs` | 00007 | Logs do motor de conciliação | Sim |

### 2.2 Communication Module (Migração 00010)

| Tabela | Descrição | RLS |
|--------|-----------|-----|
| `communication_departments` | Departamentos de atendimento (Vendas, Cobrança, Financeiro, Suporte) | Sim |
| `communication_channels` | Canais de comunicação (WhatsApp Oficial) | Sim |
| `communication_contacts` | Contatos externos vinculados a canais | Sim |
| `communication_conversations` | Conversas com state machine (status, mode) | Sim |
| `communication_messages` | Mensagens trocadas nas conversas | Sim |
| `communication_queues` | Filas de atendimento por departamento | Sim |
| `communication_queue_entries` | Entradas nas filas com prioridade e status | Sim |
| `communication_assignments` | Atribuições de conversas a funcionários | Sim |
| `communication_events` | Audit log de eventos de comunicação | Sim |

**Enum Types:** `communication_conversation_status` (11 values), `communication_conversation_mode` (4), `communication_message_direction` (2), `communication_sender_type` (4), `communication_message_type` (7), `communication_delivery_status` (5), `communication_queue_entry_status` (6).

### 2.3 Customer Module (Migração 00011)

| Tabela | Descrição | RLS |
|--------|-----------|-----|
| `customers` | Clientes (pessoa física) com CPF e status | Sim |
| `customer_enrollments` | Matrículas dos clientes (número único e imutável) | Sim |
| `customer_dependents` | Dependentes vinculados a matrículas | Sim |
| `customer_contacts` | Contatos do cliente (phone, whatsapp, email) | Sim |
| `customer_addresses` | Endereços do cliente | Sim |
| `customer_documents` | Documentos do cliente (metadados, sem binário) | Sim |
| `customer_notes` | Notas e observações sobre o cliente | Sim |
| `customer_status_history` | Histórico de mudanças de status | Sim |
| `customer_integration_references` | Referências de integração com sistemas externos | Sim |

**Enum Types:** `customer_status` (6), `enrollment_status` (5), `dependent_status` (4), `customer_contact_type` (3), `customer_address_type` (4), `customer_document_status` (4).

### 2.4 Employee Module + RBAC (Migração 00012)

| Tabela | Descrição | RLS |
|--------|-----------|-----|
| `employees` | Funcionários com matrícula interna | Sim |
| `employee_auth_links` | Vínculo entre funcionário e auth user | Sim |
| `roles` | Roles (11: gerente, conciliador, lider_vendas, etc.) | Sim |
| `permissions` | Permissions (16: employee.read, customer.create, etc.) | Sim |
| `role_permissions` | Mapeamento role-permission (54 mappings) | Sim |
| `departments` | Departamentos administrativos (5) | Sim |
| `units` | Unidades operacionais (1: Matriz Campinas Sul) | Sim |
| `employee_assignments` | Atribuições de funcionários a role/departamento/unidade | Sim |
| `employee_sessions` | Sessões de funcionários com tracking | Sim |
| `employee_audit_events` | Audit log de ações de funcionários | Sim |

**Enum Types:** `employee_status` (5), `employee_access_status` (4).

### 2.5 Documents Module (Migração 00013)

| Tabela | Descrição | RLS |
|--------|-----------|-----|
| `document_folders` | Pastas organizacionais para documentos | Sim |
| `documents` | Documentos com status e tipo | Sim |
| `document_versions` | Versões de documentos (SHA256, metadados) | Sim |
| `document_links` | Vínculos de documentos a entidades (customer, enrollment) | Sim |
| `document_tags` | Tags para classificação de documentos | Sim |
| `document_tag_links` | Vínculos documento-tag | Sim |
| `document_processing` | Processamento de documentos (OCR, classificação) | Sim |
| `document_audit_events` | Audit log de documentos | Sim |
| `document_shares` | Compartilhamentos de documentos | Sim |

**Enum Types:** `document_status` (8), `document_processing_status` (5), `document_processing_type` (8), `document_link_type` (7), `document_share_type` (3).

### 2.6 Scheduling Module (Migração 00014)

| Tabela | Descrição | RLS |
|--------|-----------|-----|
| `appointment_types` | Tipos de agendamento (código, duração) | Sim |
| `availability_rules` | Regras de disponibilidade por dia da semana | Sim |
| `appointments` | Compromissos agendados (DbCalendarAdapter) | Sim |
| `appointment_events` | Eventos de auditoria de agendamentos | Sim |

**Enum Types:** `appointment_status` (6).

### 2.7 Reconciliation Module (Migração 00015)

| Tabela | Descrição | RLS |
|--------|-----------|-----|
| `payment_receipts` | Comprovantes de pagamento (OCR output) | Sim |
| `bank_transactions` | Transações bancárias (extratos) | Sim |
| `reconciliation_runs` | Execuções do motor de conciliação | Sim |
| `reconciliation_matches` | Correspondências entre receipts e transações | Sim |

### 2.8 Analytics Module (Migração 00016)

| Tabela | Descrição | RLS |
|--------|-----------|-----|
| `metric_definitions` | Definições de métricas (código, tipo) | Sim |
| `metric_snapshots` | Snapshots periódicos de métricas | Sim |
| `ranking_snapshots` | Rankings calculados | Sim |

---

## 3. RLS POLICIES SUMMARY

### 3.1 Padrão Geral

Todas as 59 tabelas têm RLS habilitado. O padrão geral é:

- **SELECT**: Autenticados podem ler (`auth.role() = 'authenticated'`).
- **INSERT**: Autenticados podem inserir (com restrições por cargo em tabelas sensíveis).
- **UPDATE**: Restrito por cargo em tabelas críticas. Livre em tabelas operacionais.
- **DELETE**: Restrito a GERENTE e ASSISTENTE FINANCEIRO na maioria dos casos.

### 3.2 Função de Autorização

A função `public.communication_has_cargo(target_cargos text[])` é o mecanismo central:

```sql
CREATE OR REPLACE FUNCTION public.communication_has_cargo(target_cargos text[])
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.funcionarios
    WHERE email = auth.email()
    AND cargo = ANY(target_cargos)
  );
$$;
```

### 3.3 Níveis de Acesso por Cargo

| Cargo | Acesso |
|-------|--------|
| GERENTE | Completo (CRUD em todas as tabelas) |
| ASSISTENTE FINANCEIRO | Completo (CRUD em todas as tabelas) |
| LIDER DE VENDAS | Leitura geral + update documentos + gerenciamento fila vendas |
| LIDER DE COBRANCA | Leitura geral + update documentos + gerenciamento fila cobranca |
| AUXILIAR DE COBRANCA | Leitura geral + update comprovantes |
| VENDEDOR / COORDENADOR | Leitura geral + chat |
| SUPER_ADMIN | Técnico, acesso irrestrito |

---

## 4. FUNCTIONS / RPCS

| Function | Migração | Descrição |
|----------|----------|-----------|
| `handle_new_user()` | 00001 | Trigger: auto-cria profile no signup |
| `communication_has_cargo(text[])` | 00010 | Verifica se usuário tem cargo específico |
| `communication_queue_position(uuid)` | 00010 | Calcula posição do cliente na fila |
| `communication_assign_conversation(uuid,uuid,uuid,text)` | 00010 | Atribui conversa a funcionário (idempotente) |
| `change_customer_status(uuid,text,text,uuid,text)` | 00011 | Altera status com histórico |
| `prevent_enrollment_number_update()` | 00011 | Trigger: impede update de matrícula |
| `prevent_employee_enrollment_update()` | 00012 | Trigger: impede update de matrícula interna |
| `disable_employee_access(uuid,text,uuid)` | 00012 | Desativa acesso de funcionário |
| `prevent_document_deleted_version()` | 00013 | Trigger: impede versionamento de doc deletado |
| `get_conciliacao_status_counts()` | 00009 | Retorna contagem por status de conciliação |

---

## 5. TRIGGERS

| Trigger | Tabela | Função | Evento |
|---------|--------|--------|--------|
| `on_auth_user_created` | auth.users | `handle_new_user()` | AFTER INSERT |
| `trg_prevent_enrollment_number_update` | customer_enrollments | `prevent_enrollment_number_update()` | BEFORE UPDATE |
| `trg_prevent_employee_enrollment_update` | employees | `prevent_employee_enrollment_update()` | BEFORE UPDATE |
| `trg_prevent_document_deleted_version` | document_versions | `prevent_document_deleted_version()` | BEFORE INSERT |

---

## 6. NAMING CONVENTIONS (DATABASE)

Ver DOC-0008 (CONVENTIONS) seção 1.2 para convenções detalhadas de nomenclatura de banco.

Resumo:
- Tabelas: snake_case plural
- Colunas: snake_case
- PKs: `id UUID DEFAULT gen_random_uuid()`
- FKs: `{tabela}_id UUID REFERENCES ...`
- Timestamps: `created_at`, `updated_at` (TIMESTAMPTZ, DEFAULT NOW())
- Soft delete: `archived_at TIMESTAMPTZ`
- Índices únicos: `uq_{tabela}_{desc}`
- Índices: `ix_{tabela}_{coluna}`
- Constraints: `ck_{tabela}_{desc}`
- Políticas RLS: `{tabela}_{operacao}`

---

## 7. MIGRATION NUMBERING

| # | Arquivo | Tabelas | Data Estimada |
|---|---------|---------|---------------|
| 00001 | `initial.sql` | 2 | Baseline |
| 00002 | `add_cargo_to_profiles.sql` | 0 (alter) | Baseline |
| 00003 | `add_comprovantes_agentes_config.sql` | 3 | Baseline |
| 00004 | `create_importacoes.sql` | 1 | Baseline |
| 00005 | `add_observacao_to_importacoes.sql` | 0 (alter) | Baseline |
| 00006 | `create_conciliacoes.sql` | 1 | Baseline |
| 00007 | `create_conciliacao_logs.sql` | 1 | Baseline |
| 00008 | `conciliacao_architecture_refactor.sql` | 0 (alter) | Sprint 2.3A |
| 00009 | `create_rpc_get_conciliacao_status_counts.sql` | 0 (rpc) | Sprint 2.3A |
| 00010 | `communication_core.sql` | 9 | Release 007 |
| 00011 | `customer_core.sql` | 9 | Release 008 |
| 00012 | `employee_core.sql` | 10 | Release 009 |
| 00013 | `documents_core.sql` | 9 | Release 010 |
| 00014 | `scheduling_core.sql` | 4 | Release 011 |
| 00015 | `reconciliation_core.sql` | 4 | Release 012 |
| 00016 | `analytics_core.sql` | 3 | Release 013 |
| 00017 | `seed_role_permissions.sql` | 0 (seed) | Pós-migrações |

Todas as migrações são idempotentes: `IF NOT EXISTS`, `ON CONFLICT DO NOTHING`, `CREATE OR REPLACE`.

---

## 8. SUPABASE STORAGE

Armazenamento de arquivos (documentos, imagens, comprovantes) utiliza Supabase Storage buckets:

- Bucket `documents`: Documentos do módulo Documents (migration 00013).
- Bucket `comprovantes`: Comprovantes de pagamento processados por OCR.

Regras:
- Nenhum binário no PostgreSQL. Apenas metadados (sha256, mime_type, size_bytes, drive_file_id).
- drive_file_id é o ID do arquivo no Supabase Storage (não Google Drive, apesar do nome do campo).
- SHA256 usado para deduplicação de arquivos.
- Buckets com políticas RLS espelhando as políticas das tabelas.
