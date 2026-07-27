# BANCO DE DADOS — COMUNICAÇÃO

**Documento ID:** DOC-0093
**Nome:** COMMUNICATION_TABLES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as tabelas do módulo de comunicação (migration 00010).

---

## ENUMS (7)

| Enum | Valores |
|------|---------|
| communication_conversation_status | new, identifying, routing, queued, assigned, in_service, waiting_customer, waiting_internal, transferred, closed, cancelled |
| communication_conversation_mode | ai_triage, queued, human, closed |
| communication_message_direction | inbound, outbound |
| communication_sender_type | customer, ai, employee, system |
| communication_message_type | text, image, document, audio, video, location, system, template |
| communication_delivery_status | pending, sent, delivered, read, failed |
| communication_queue_entry_status | waiting, called, assigned, transferred, cancelled, completed |

---

## TABELAS

### communication_channels
Canais de comunicação (ex: whatsapp_oficial).

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| code | TEXT UNIQUE NOT NULL |
| name | TEXT NOT NULL |
| provider | TEXT NOT NULL |
| is_active | BOOLEAN DEFAULT true |

### communication_contacts
Contatos nos canais.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| channel_id | UUID FK → channels |
| external_contact_id | TEXT NOT NULL |
| phone_e164 | TEXT |
| display_name | TEXT |
| customer_id | UUID FK → customers |

**Unique:** (channel_id, external_contact_id)

### communication_conversations
Conversas com estado.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| contact_id | UUID FK → contacts |
| department_id | UUID FK → departments |
| status | communication_conversation_status |
| mode | communication_conversation_mode |
| version | INTEGER DEFAULT 1 |

**Indexes:** (status, department_id), (last_message_at DESC)

### communication_messages
Mensagens das conversas.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| conversation_id | UUID FK → conversations |
| channel_id | UUID FK → channels |
| direction | communication_message_direction |
| sender_type | communication_sender_type |
| message_type | communication_message_type |
| body_text | TEXT |
| delivery_status | communication_delivery_status |

**Unique:** (channel_id, provider_message_id), (idempotency_key)

### communication_departments
Departamentos (vendas, cobranca, financeiro, suporte).

### communication_queues
Filas por departamento.

### communication_queue_entries
Entradas nas filas (waiting → called → assigned → completed).

### communication_assignments
Atribuição de conversas a funcionários.

### communication_events
Eventos de comunicação (idempotentes via event_key).

---

## POLICIES RLS

- SELECT/INSERT/UPDATE: authenticated role (tabelas operacionais)
- INSERT/UPDATE/DELETE em configuração: GERENTE/ASSISTENTE FINANCEIRO

---

## FUNÇÕES

- `communication_has_cargo(text[])` — Verifica cargo do usuário
- `communication_assign_conversation(...)` — Atribui conversa (idempotente)
- `communication_queue_position(uuid)` — Posição na fila

---

## REFERÊNCIAS

- Migration: `00010_communication_core.sql`
- Módulo: `src/modules/communication/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
