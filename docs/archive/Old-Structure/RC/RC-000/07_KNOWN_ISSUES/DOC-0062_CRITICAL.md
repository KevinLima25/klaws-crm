# PROBLEMAS CONHECIDOS — CRITICAL

**Documento ID:** DOC-0062
**Nome:** CRITICAL_ISSUES
**Versão:** 1.0.0
**Status:** APPROVED

---

## ISC-001: Google Drive não implementado (stub NOT_IMPLEMENTED)

| Campo | Valor |
|-------|-------|
| **ID** | ISC-001 |
| **Título** | Google Drive — DrivePort sem adapter concreto |
| **Severidade** | CRITICAL |
| **Categoria** | Integração |
| **Status** | Aberto |

### Descrição
A interface `DrivePort` em `src/modules/documents/infrastructure/drive-port.ts` define upload/download/deleteFile. O adapter concreto `SupabaseStorageDrive` existe mas utiliza Supabase Storage, não Google Drive API. O stub original `GoogleDriveCustomerDocumentStorage` em `src/modules/customer/infrastructure/google-drive-storage.ts` lança `throw new Error("NOT_IMPLEMENTED")`.

### Impacto
Upload, Download, Permissões e Versionamento de documentos (conforme GOOGLE_DRIVE.md) não funcionam com Google Drive nativo. Funcionalidade de armazenamento opera via Supabase Storage (solução substituta).

### Causa
Credenciais OAuth2 do Google Drive estão disponíveis apenas no n8n, não no CRM. A implementação com googleapis library exigiria adição de dependência e OAuth2 flow.

### Solução Temporária
SupabaseStorageDrive implementa DrivePort usando Supabase Storage. Upload/download/delete funcionais com Supabase, não com Google Drive.

### Solução Definitiva Prevista
Implementar Google Drive API adapter usando googleapis npm package quando credenciais OAuth2 estiverem disponíveis no CRM.

### Dependências
- Credenciais OAuth2 do Google Drive (client_id + client_secret)
- googleapis npm package

### Prioridade
Máxima — Bloqueador de Go Live

### Referências
- AUDITORIA_RC.md (A-001)
- RC-002/GOOGLE_DRIVE.md
- INTEGRACOES_REPORT.md

---

## ISC-002: Google Calendar não implementado (interface apenas)

| Campo | Valor |
|-------|-------|
| **ID** | ISC-002 |
| **Título** | Google Calendar — CalendarPort sem implementação Google API |
| **Severidade** | CRITICAL |
| **Categoria** | Integração |
| **Status** | Aberto |

### Descrição
A interface `CalendarPort` em `src/modules/scheduling/application/contracts.ts` define createEvent/deleteEvent. Não há implementação utilizando Google Calendar API.

### Impacto
Consulta, Criação, Reagendamento e Cancelamento de eventos no Google Calendar (conforme GOOGLE_CALENDAR.md) não funcionam. O adapter atual `DbCalendarAdapter` armazena eventos como JSON no Supabase Storage.

### Causa
Credenciais OAuth2 do Google Calendar estão disponíveis apenas no n8n.

### Solução Temporária
`DbCalendarAdapter` em `db-calendar.ts` — cria/deleta eventos como JSON em `documents/calendar_events/`.

### Solução Definitiva Prevista
Implementar Google Calendar API adapter quando credenciais OAuth2 estiverem disponíveis.

### Dependências
- Credenciais OAuth2 do Google Calendar
- googleapis npm package

### Prioridade
Máxima — Bloqueador de Go Live

### Referências
- AUDITORIA_RC.md (A-002)
- RC-002/GOOGLE_CALENDAR.md
- INTEGRACOES_REPORT.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
