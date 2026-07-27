# APIs INTERNAS

**Documento ID:** DOC-0202
**Nome:** INTERNAL_APIS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as APIs internas do KLAWS CRM, utilizadas para comunicação entre serviços.

---

## ENDPOINTS INTERNOS

### POST /api/v1/internal/communication/inbound

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Receber mensagens de canais externos (n8n) |
| **Autenticação** | Service Role Key / IP whitelist |
| **Body** | `{ channel, contact, message, ... }` |
| **Resposta** | 200 `{ data: { messageId } }` |

### POST /api/v1/internal/customers/sync

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Sincronizar dados de cliente de sistema externo |
| **Autenticação** | Service Role Key |
| **Body** | `{ customer: { ... }, enrollment: { ... } }` |
| **Resposta** | 200 `{ data: { customerId } }` |

### POST /api/v1/internal/documents/processing/callback

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Receber callback de processamento externo (n8n) |
| **Autenticação** | Service Role Key |
| **Body** | `{ processingId, status, output, ... }` |
| **Resposta** | 200 `{ data: { ok: true } }` |

---

## ENDPOINTS DE DESENVOLVIMENTO

### POST /api/dev/apply-migration

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Aplicar migration SQL (apenas development) |
| **Autenticação** | NODE_ENV=development |
| **Funcionalidade** | Lê migration 00010, divide em statements, executa via RPC |
| **Resposta** | `{ applied, total, errors }` |

---

## FLUXO DE INTEGRAÇÃO (N8N → CRM)

```mermaid
sequenceDiagram
    participant N as n8n
    participant C as CRM API
    participant S as Supabase

    N->>C: POST /api/v1/internal/communication/inbound
    C->>C: Valida autenticação
    C->>S: Armazena mensagem
    S-->>C: OK
    C-->>N: 200 { data: { messageId } }

    N->>C: POST /api/v1/internal/documents/processing/callback
    C->>C: Valida autenticação
    C->>S: Atualiza processing status
    S-->>C: OK
    C-->>N: 200 { data: { ok: true } }
```

---

## SUPABASE REST (DIRETO)

O Supabase PostgREST é acessado diretamente pelos scripts de teste e pelo n8n:

```http
GET https://wbmljquydsatacqerlzv.supabase.co/rest/v1/customers
Authorization: Bearer {JWT}
apikey: {ANON_KEY}
```

### Supabase Auth (Login)
```http
POST https://wbmljquydsatacqerlzv.supabase.co/auth/v1/token?grant_type=password
Content-Type: application/json
apikey: {ANON_KEY}

{ "email": "user@example.com", "password": "..." }
```

---

## REFERÊNCIAS

- DOC-0011_APIS.md — Catálogo completo de APIs
- DOC-0201_EXTERNAL_APIS.md — APIs externas

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*


