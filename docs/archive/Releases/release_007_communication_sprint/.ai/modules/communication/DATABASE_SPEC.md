# COMMUNICATION — DATABASE SPEC

## 1. Tabelas

### channels

- `id uuid pk`
- `code text unique`
- `name text`
- `provider text`
- `is_active boolean`
- timestamps

### contacts

- `id uuid pk`
- `channel_id uuid fk`
- `external_contact_id text`
- `phone_e164 text`
- `display_name text`
- `customer_id uuid nullable`
- timestamps

Restrição:

```sql
unique (channel_id, external_contact_id)
```

### conversations

- `id uuid pk`
- `contact_id uuid fk`
- `customer_enrollment_id uuid nullable`
- `department_id uuid nullable`
- `status text`
- `mode text`
- `opened_at timestamptz`
- `closed_at timestamptz nullable`
- `last_message_at timestamptz`
- timestamps

### messages

- `id uuid pk`
- `conversation_id uuid fk`
- `provider_message_id text nullable`
- `direction text`
- `sender_type text`
- `sender_employee_id uuid nullable`
- `message_type text`
- `body_text text nullable`
- `document_id uuid nullable`
- `delivery_status text`
- `sent_at timestamptz nullable`
- `received_at timestamptz nullable`
- `created_at timestamptz`

### queues

- `id uuid pk`
- `department_id uuid fk`
- `code text unique`
- `name text`
- `is_active boolean`
- `max_concurrent_per_employee integer`
- timestamps

### queue_entries

- `id uuid pk`
- `queue_id uuid fk`
- `conversation_id uuid fk`
- `priority integer default 0`
- `status text`
- `entered_at timestamptz`
- `called_at timestamptz nullable`
- `assigned_at timestamptz nullable`
- `left_at timestamptz nullable`
- timestamps

### conversation_assignments

- `id uuid pk`
- `conversation_id uuid fk`
- `employee_id uuid fk`
- `assignment_type text`
- `assigned_by_employee_id uuid nullable`
- `started_at timestamptz`
- `ended_at timestamptz nullable`
- `end_reason text nullable`
- `created_at timestamptz`

## 2. Constraints

- uma entrada ativa por conversa;
- uma atribuição ativa por conversa;
- provider message id único por canal;
- estados controlados;
- `mode=human` quando assignment ativo;
- `mode=closed` quando conversa encerrada.

## 3. Índices

```sql
create index ix_conversations_status_department
on conversations (status, department_id);

create index ix_conversations_last_message
on conversations (last_message_at desc);

create index ix_messages_conversation_created
on messages (conversation_id, created_at);

create index ix_queue_entries_waiting
on queue_entries (queue_id, priority desc, entered_at)
where status = 'waiting';

create unique index uq_queue_entries_active_conversation
on queue_entries (conversation_id)
where status in ('waiting','called');

create unique index uq_assignments_active_conversation
on conversation_assignments (conversation_id)
where ended_at is null;
```

## 4. Funções transacionais

Obrigatórias:

- `enqueue_conversation`
- `assign_conversation`
- `transfer_conversation`
- `close_conversation`
- `recalculate_queue_position`

## 5. RLS

Políticas mínimas:

- funcionário lê conversas do departamento;
- líder lê departamentos sob responsabilidade;
- super admin lê tecnicamente;
- apenas backend cria eventos externos;
- mensagens só podem ser enviadas por funcionário autorizado;
- timeline completa requer nível mínimo.

## 6. Migrações

O DeepSeek deve criar migrações apenas na Sprint de implementação, não neste Release documental.
