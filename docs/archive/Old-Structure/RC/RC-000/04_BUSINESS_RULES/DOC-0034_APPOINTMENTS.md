# REGRAS DE NEGÓCIO — AGENDAMENTO

**Documento ID:** DOC-0034
**Nome:** APPOINTMENTS_BUSINESS_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras de negócio para o módulo de agendamento do KLAWS CRM.

---

## REGRA APT-001: TIPOS DE AGENDAMENTO

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `appointment_types` |
| **Campos** | code (único), name, duration_minutes (> 0), is_active |
| **Regras** | 1. Código é único e identificador do tipo<br/>2. Duração deve ser positiva<br/>3. Tipos podem ser desativados (is_active = false) |

---

## REGRA APT-002: REGRAS DE DISPONIBILIDADE

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `availability_rules` |
| **Estrutura** | weekday (0=domingo, 6=sábado), start_time, end_time, max_daily_appointments |
| **Regras** | 1. Dias da semana 0-6 (CHECK)<br/>2. start_time < end_time<br/>3. max_daily_appointments ≥ 1 (default 10)<br/>4. Regras podem ser desativadas |

---

## REGRA APT-003: CRIAÇÃO DE AGENDAMENTO

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `appointments` |
| **Fluxo** | 1. Escolher tipo de agendamento<br/>2. Verificar disponibilidade (availability_rules)<br/>3. Confirmar horário (starts_at, ends_at)<br/>4. Criar agendamento com status 'scheduled' |
| **Restrições** | ends_at > starts_at (CHECK constraint)<br/>Unique (starts_at) WHERE status IN ('scheduled','confirmed') |
| **Autorização** | authenticated role |

---

## REGRA APT-004: CICLO DE VIDA DO AGENDAMENTO

```
scheduled → confirmed → in_progress → completed
                  ↓                        ↓
           cancelled                  no_show
                  ↓
           cancelled
```

| Transição | Regra |
|-----------|-------|
| scheduled → confirmed | Confirmação do agendamento pelo atendente |
| confirmed → in_progress | Início do atendimento no horário agendado |
| in_progress → completed | Finalização do atendimento |
| * → cancelled | Cancelamento com motivo obrigatório |
| confirmed → no_show | Cliente não compareceu |

---

## REGRA APT-005: CANCELAMENTO

| Campo | Descrição |
|-------|-----------|
| **Endpoint** | `POST /api/v1/appointments/[id]/cancel` |
| **Regras** | 1. Motivo do cancelamento é registrado<br/>2. Data/hora do cancelamento é registrada (cancelled_at)<br/>3. Ator (employee_id) é registrado |

---

## REGRA APT-006: EVENTOS DE AGENDAMENTO

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `appointment_events` |
| **Regra** | Todo evento relevante no ciclo de vida do agendamento é registrado como evento |
| **Exemplos** | created, status_changed, cancelled, no_show |

---

## REGRA APT-007: NOTIFICAÇÕES (FUTURO)

| Campo | Descrição |
|-------|-----------|
| **Planejado** | Enviar notificação ao cliente via WhatsApp quando agendamento for criado/confirmado/cancelado |
| **Implementação** | Via n8n workflow Agente_Agendamento (reativado 2026-07-24) |

---

## CRITÉRIOS DE ACEITE

- Agendamento pode ser criado via REST API (HTTP 201)
- Unique index impede agendamentos duplicados no mesmo horário
- Availability rules respeitadas
- Cancelamento registra motivo e data

---

## REGRA PROIBIDA

- Não é permitido criar agendamento em horário já ocupado (unique index)
- Não é permitido alterar horário de agendamento confirmado sem cancelar e recriar

---

## REFERÊNCIAS

- MIGRATION: `00014_scheduling_core.sql`
- DOMAIN: `src/modules/scheduling/domain/rules.ts`
- API: `src/app/api/v1/appointments/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
