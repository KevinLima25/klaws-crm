# FLUXOS DE INTEGRAÇÃO

**Documento ID:** DOC-0203
**Nome:** INTEGRATION_FLOWS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar os fluxos de integração entre APIs do KLAWS CRM.

---

## FLUXO DE MENSAGEM WHATSAPP

```mermaid
sequenceDiagram
    participant W as WhatsApp
    participant WAHA as WAHA API
    participant N8N as n8n Webhook
    participant CRM as CRM API
    participant DB as Supabase

    W->>WAHA: Mensagem recebida
    WAHA->>N8N: POST /webhook/waha
    N8N->>N8N: WAHA Webhook workflow
    N8N->>N8N: CRM Chat workflow (Gemini)
    N8N->>CRM: POST /api/v1/internal/communication/inbound
    CRM->>DB: INSERT communication_messages
    DB-->>CRM: OK
    CRM-->>N8N: 200 { messageId }
    N8N-->>WAHA: 200 OK
```

## FLUXO DE OCR

```mermaid
sequenceDiagram
    participant U as Usuário
    participant N8N as n8n
    participant OCR as OCR Service
    participant CRM as CRM API
    participant DB as Supabase

    U->>N8N: POST /webhook/comprovante (anexo)
    N8N->>OCR: POST /ocr { base64Image }
    OCR->>OCR: Tesseract OCR ( -l por --psm 3 )
    OCR-->>N8N: { text, engine: "tesseract" }
    N8N->>N8N: Processa texto extraído
    N8N->>DB: INSERT comprovantes
    DB-->>N8N: OK
    N8N-->>U: 200 OK
```

## FLUXO DE DOWNLOAD DE DOCUMENTO

```mermaid
sequenceDiagram
    participant C as Cliente
    participant API as CRM API
    participant SSD as SupabaseStorageDrive
    participant S3 as Supabase Storage

    C->>API: GET /api/v1/documents/{id}/versions/{vid}/download
    API->>API: Autenticação (cookie SSR)
    API->>API: Busca version (drive_file_id)
    API->>SSD: download(drive_file_id)
    SSD->>S3: GET /storage/v1/object/documents/{path}
    S3-->>SSD: Buffer
    SSD-->>API: Buffer
    API-->>C: Response(file, Content-Type, Content-Disposition)
```

## FLUXO DE AUTENTICAÇÃO

```mermaid
sequenceDiagram
    participant U as Usuário
    participant N as Next.js
    participant SA as Supabase Auth
    participant DB as Database

    U->>N: POST /login (email + password)
    N->>SA: POST /auth/v1/token?grant_type=password
    SA-->>N: JWT access_token + refresh_token
    N->>N: Seta cookies httpOnly
    N-->>U: Redirect /crm

    Note over U,N: Próximas requisições

    U->>N: GET /crm/*
    N->>N: proxy.ts → createClient() SSR
    N->>SA: Lê cookie → valida sessão
    SA-->>N: Sessão válida
    N->>DB: Query com RLS
    DB-->>N: Dados filtrados
    N-->>U: Página renderizada (SSR)
```

## FLUXO DE CONCILIAÇÃO

```mermaid
sequenceDiagram
    participant U as Usuário
    participant API as CRM API
    participant SC as Scoring Engine
    participant DB as Supabase

    U->>API: POST /api/v1/reconciliation/run
    API->>DB: INSERT reconciliation_runs (queued)
    API-->>U: 201 { runId }

    API->>DB: SELECT payment_receipts, bank_transactions
    DB-->>API: Dados financeiros
    API->>SC: scoring(payment, transaction)
    SC-->>API: Match (score, status)
    API->>DB: INSERT reconciliation_matches
    API->>DB: UPDATE conciliacoes

    Note over U,API: Revisão manual
    U->>API: POST /api/v1/reconciliation/{id}/review
    API->>DB: UPDATE conciliacao (conferido)
```

---

## REFERÊNCIAS

- DOC-0011_APIS.md — Catálogo de endpoints
- DOC-0200_API_ARCHITECTURE.md — Arquitetura de APIs
- DOC-0201_EXTERNAL_APIS.md — APIs externas

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*


