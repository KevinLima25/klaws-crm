# ARQUITETURA DE APIs

**Documento ID:** DOC-0200
**Nome:** API_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura geral das APIs do KLAWS CRM.

---

## VISÃO GERAL

```mermaid
graph TB
    subgraph "Clientes"
        WEB[Browser Web]
        EXT[Apps Externos]
        N8N[n8n Workflows]
    end

    subgraph "API Gateway (Next.js)"
        MID[Middleware /proxy.ts<br/>Auth + Security Headers]
        API[/api/v1/*<br/>72 endpoints]
        INT[/api/v1/internal/*<br/>3 endpoints]
        DEV[/api/dev/*<br/>1 endpoint]
    end

    subgraph "Serviços Externos"
        PG[Supabase PostgREST<br/>REST automático]
        SA[Supabase Auth<br/>JWT + Cookies]
        SS[Supabase Storage<br/>Upload/Download]
    end

    WEB --> MID
    MID --> API
    N8N --> INT
    API --> PG
    API --> SA
    API --> SS
    INT --> PG
```

---

## CAMADAS DE API

```
1. CLIENTE (Browser / n8n / App)
       │
2. NEXT.JS MIDDLEWARE (proxy.ts)
       ├── Verifica sessão (cookie)
       ├── Redireciona não autenticados
       └── Aplica security headers
       │
3. API ROUTE (Next.js App Router)
       ├── createClient() SSR → autentica
       ├── extractDocumentActorContext() → autoriza
       ├── Lógica de negócio (use-cases / direct)
       └── apiOk() / apiError() → resposta
       │
4. SUPABASE (PostgREST)
       ├── PostgreSQL query
       ├── RLS policies
       └── Resultado filtrado
```

---

## TIPOS DE API

| Tipo | Prefixo | Autenticação | Público | Exemplo |
|------|---------|-------------|---------|---------|
| Pública | /api/v1/ | Cookie SSR (web) / JWT Bearer (REST) | Sim | /api/v1/customers |
| Interna | /api/v1/internal/ | Service Role Key | Não | /api/v1/internal/communication/inbound |
| Desenv. | /api/dev/ | NODE_ENV=development | Não | /api/dev/apply-migration |
| Supabase | /rest/v1/ | JWT Bearer + apikey | Sim (RLS) | /rest/v1/customers |
| Supabase Auth | /auth/v1/ | apikey | Sim | /auth/v1/token |
| Supabase Storage | /storage/v1/ | Service Role Key | Sim (bucket público) | /storage/v1/object/documents/ |

---

## FLUXO DE REQUISIÇÃO TÍPICA

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js
    participant S as Supabase

    B->>N: GET /api/v1/customers (com cookie)
    N->>N: proxy.ts → verifica sessão
    N->>S: createClient() SSR → lê cookie
    S-->>N: Sessão válida
    N->>N: API Route handler
    N->>S: supabase.from("customers").select("*")
    S->>S: RLS policy aplicada
    S-->>N: { data: [...] }
    N-->>B: { data: [...] }
```

---

## PADRÃO DE RESPOSTA

```json
// Sucesso (GET)
{ "data": { "id": "uuid", "full_name": "Nome" } }

// Sucesso (lista)
{ "data": [ { "id": "uuid" }, { "id": "uuid" } ] }

// Sucesso (criação)
{ "data": { "id": "uuid" } }  // Status 201

// Erro de validação
{ "code": "VALIDATION_ERROR", "message": "Campo obrigatório" }

// Erro de autenticação
{ "code": "UNAUTHORIZED", "message": "Não autenticado" }

// Erro de autorização
{ "code": "FORBIDDEN", "message": "Sem permissão" }

// Erro interno
{ "code": "INTERNAL_ERROR", "message": "Erro no servidor" }
```

---

## CÓDIGOS HTTP

| Código | Uso |
|--------|-----|
| 200 | GET, POST (ação) |
| 201 | POST (criação) |
| 204 | DELETE, PUT |
| 400 | Erro de validação |
| 401 | Não autenticado |
| 403 | Não autorizado (RLS/permissão) |
| 404 | Recurso não encontrado |
| 409 | Conflito (duplicidade) |
| 422 | Dados inválidos |
| 500 | Erro interno |

---

## REFERÊNCIAS

- DOC-0011_APIS.md — Catálogo completo de 72 endpoints
- DOC-0202_BACKEND.md — Arquitetura do backend

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



