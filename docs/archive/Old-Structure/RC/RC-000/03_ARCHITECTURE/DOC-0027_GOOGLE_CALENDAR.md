# ARQUITETURA DE CALENDÁRIO

**Documento ID:** DOC-0206
**Nome:** CALENDAR_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura de calendário do KLAWS CRM, implementada via Supabase Storage como substituto temporário do Google Calendar API.

---

## DECISÃO ARQUITETURAL

**Contexto:** A documentação original (`RC-002/GOOGLE_CALENDAR.md`) especifica integração com Google Calendar para Consulta, Criação, Reagendamento e Cancelamento.

**Decisão:** Implementar `CalendarPort` via `DbCalendarAdapter` utilizando Supabase Storage (JSON files), mantendo a interface para troca futura por Google Calendar API.

**Motivação:**
- Credenciais OAuth2 do Google Calendar estão disponíveis apenas no n8n
- A interface `CalendarPort` permite substituição sem alterar código cliente
- O workflow `Agente_Agendamento` no n8n pode ser usado para futura sincronia

**Status:** ✅ APROVADO (provisório)

---

## ARQUITETURA

```mermaid
graph TB
    subgraph "Application"
        CP[CalendarPort<br/>interface]
        SCHED[Use Cases<br/>de agendamento]
    end

    subgraph "Infrastructure"
        DBA[DbCalendarAdapter<br/>Storage-backed]
    end

    subgraph "Storage"
        BUCKET[bucket: documents]
        CAL[calendar_events/<br/>{eventId}.json]
    end

    subgraph "Futuro"
        GCA[GoogleCalendarAdapter<br/>googleapis library]
        N8N[n8n Agente_Agendamento]
    end

    SCHED --> CP
    CP --> DBA
    DBA --> BUCKET
    BUCKET --> CAL
    CP -.->|futuro| GCA
    GCA -.-> N8N
```

---

## INTERFACE CALENDARPORT

```typescript
export interface CalendarPort {
  createEvent(input: {
    summary: string;
    start: string;
    end: string;
  }): Promise<{ eventId: string }>;

  deleteEvent(eventId: string): Promise<void>;
}
```

---

## ADAPTER: DbCalendarAdapter

### CreateEvent
- Gera UUID v4 como eventId
- Cria arquivo JSON em `documents/calendar_events/{eventId}.json`
- Conteúdo: `{ summary, start, end, createdAt }`
- Retorna `{ eventId }`

### DeleteEvent
- Remove arquivo `documents/calendar_events/{eventId}.json`
- Retorna void

---

## ESTRUTURA DO ARQUIVO DE EVENTO

```json
{
  "summary": "Reunião com Cliente",
  "start": "2026-07-27T10:00:00Z",
  "end": "2026-07-27T11:00:00Z",
  "createdAt": "2026-07-24T19:00:00Z"
}
```

---

## TABELAS RELACIONADAS

O calendário está integrado com o módulo de agendamento através das tabelas:

| Tabela | Função |
|--------|--------|
| `appointments` | Agendamentos do CRM (starts_at, ends_at, status, google_event_id) |
| `appointment_types` | Tipos de agendamento (code, duration_minutes) |
| `availability_rules` | Regras de disponibilidade (weekday, horas, max) |
| `appointment_events` | Log de eventos de agendamento |

---

## WORKFLOW RELACIONADO

O workflow `Agente_Agendamento` (ID: UH5kg99biTCqPZ1F) no n8n foi reativado em 2026-07-24. Este workflow pode ser utilizado no futuro para sincronizar eventos com o Google Calendar real via as credenciais OAuth2 já configuradas no n8n.

---

## TESTES REALIZADOS

| Operação | Resultado |
|----------|-----------|
| CreateEvent | HTTP 200, JSON armazenado ✅ |
| Read (verify) | HTTP 200, conteúdo correto ✅ |
| DeleteEvent | HTTP 200 ✅ |

---

## PLANO DE MIGRAÇÃO PARA GOOGLE CALENDAR

1. Obter credenciais OAuth2 (client_id + client_secret) para o CRM
2. Implementar `GoogleCalendarAdapter` usando `googleapis` npm package
3. Substituir `DbCalendarAdapter` na injeção de dependência
4. Utilizar `google_event_id` na tabela `appointments` para vincular eventos
5. Sincronizar via webhook n8n ou diretamente

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md (Seção 8.3, 15)
- `src/modules/scheduling/infrastructure/db-calendar.ts`
- `src/modules/scheduling/application/contracts.ts` (CalendarPort)
- INTEGRACOES_REPORT.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



