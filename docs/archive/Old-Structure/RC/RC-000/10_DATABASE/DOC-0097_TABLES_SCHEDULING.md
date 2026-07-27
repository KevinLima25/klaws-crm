# BANCO DE DADOS — AGENDAMENTO

**Documento ID:** DOC-0097
**Nome:** SCHEDULING_TABLES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as tabelas do módulo de agendamento (migration 00014).

---

## ENUMS (1)

| Enum | Valores |
|------|---------|
| appointment_status | scheduled, confirmed, in_progress, completed, cancelled, no_show |

---

## TABELAS (4)

### appointment_types
Tipos de agendamento.

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK |
| code | TEXT | NOT NULL, UNIQUE |
| name | TEXT | NOT NULL |
| duration_minutes | INTEGER | NOT NULL, CHECK (> 0) |
| is_active | BOOLEAN | DEFAULT true |

### appointments
Agendamentos.

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK |
| customer_id | UUID | FK → customers |
| appointment_type_id | UUID | NOT NULL, FK → appointment_types |
| starts_at | TIMESTAMPTZ | NOT NULL |
| ends_at | TIMESTAMPTZ | NOT NULL |
| status | appointment_status | DEFAULT 'scheduled' |
| google_event_id | TEXT | (para futura integração) |
| notes | TEXT | |
| cancelled_at | TIMESTAMPTZ | |
| cancellation_reason | TEXT | |

**Check:** ends_at > starts_at
**Unique:** (starts_at) WHERE status IN ('scheduled','confirmed')

### availability_rules
Regras de disponibilidade.

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK |
| weekday | INTEGER | NOT NULL, CHECK (0-6) |
| start_time | TIME | NOT NULL |
| end_time | TIME | NOT NULL |
| max_daily_appointments | INTEGER | DEFAULT 10 |
| is_active | BOOLEAN | DEFAULT true |

### appointment_events
Log de eventos de agendamento.

---

## POLICIES RLS

- SELECT/INSERT/UPDATE: authenticated role
- INSERT appointment_types/availability_rules: authenticated AND GERENTE/ASSISTENTE FINANCEIRO

---

## RELACIONAMENTOS

```
appointment_types 1──N appointments
appointments 1──N appointment_events
```

---

## REFERÊNCIAS

- Migration: `00014_scheduling_core.sql`
- Módulo: `src/modules/scheduling/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
