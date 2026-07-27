# ADR-008: CalendarPort com Storage-Backed Adapter

**Documento ID:** DOC-0058
**Nome:** ADR_CALENDAR
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-008 |
| **Título** | CalendarPort com Storage-Backed Adapter |
| **Status** | APPROVED |
| **Data** | 2026-07-24 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

A documentação original (`RC-002/GOOGLE_CALENDAR.md`) especifica integração com Google Calendar para Consulta, Criação, Reagendamento e Cancelamento. A interface `CalendarPort` foi definida mas sem implementação.

## PROBLEMA

Implementar `CalendarPort` sem credenciais OAuth2 do Google Calendar no CRM (credenciais apenas no n8n).

## ALTERNATIVAS CONSIDERADAS

| Alternativa | Prós | Contras |
|-------------|------|---------|
| Storage-backed (JSON) | Simples, funciona, sem dependências | Não é Google Calendar |
| Google Calendar via n8n proxy | Reusa credenciais n8n | Duas chamadas, latência |
| Google Calendar API via googleapis | Nativo | Requer OAuth2 credentials não disponíveis |
| Tabela appointment_events | Dados relacionais | FK obrigatória complica |

## DECISÃO

**Adotar DbCalendarAdapter com armazenamento JSON em Supabase Storage, mantendo a interface CalendarPort para troca futura.**

## JUSTIFICATIVA

- Implementação funcional imediata
- Storage já está na stack
- Interface permite troca futura
- Workflow Agente_Agendamento reativado para suporte futuro

## CONSEQUÊNCIAS

- Divergência documental: `GOOGLE_CALENDAR.md` especifica Google Calendar, implementação usa Storage
- Plano de migração documentado no ARCHITECTURE_BASELINE.md

---

## REFERÊNCIAS

- `src/modules/scheduling/infrastructure/db-calendar.ts`
- `src/modules/scheduling/application/contracts.ts`
- INTEGRACOES_REPORT.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*
