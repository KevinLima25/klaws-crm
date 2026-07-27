# ARQUITETURA GERAL — VISÃO GERAL

**Documento ID:** DOC-0200
**Nome:** ARCHITECTURE_OVERVIEW
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Apresentar uma visão geral da arquitetura do sistema KLAWS CRM, complementando o ARCHITECTURE_BASELINE.md com diagramas e fluxos de alto nível.

---

## DIAGRAMA DE CONTEXTO

```mermaid
graph TB
    subgraph "Usuários"
        A[Atendente]
        B[Gerente]
        C[Cliente WhatsApp]
        D[Cliente Web]
    end

    subgraph "KLAWS CRM"
        E[CRM Web<br/>Next.js 16]
        F[n8n<br/>Workflows]
        G[OCR Service<br/>Tesseract]
        H[WAHA<br/>WhatsApp API]
    end

    subgraph "Serviços Externos"
        I[Supabase<br/>PostgreSQL + Auth + Storage]
        J[Google APIs<br/>via n8n OAuth2]
        K[WhatsApp<br/>Web]
    end

    A --> E
    B --> E
    C --> H
    D --> E
    H --> F
    E --> I
    F --> I
    F --> J
    F --> H
    G --> F
    H --> K
```

---

## DIAGRAMA DE CONTÊINERES

```mermaid
graph TB
    subgraph "Docker Host"
        subgraph "klaws_infra (bridge network)"
            CRM[CRM<br/>:3001]
            N8N[n8n<br/>:5678]
            OCR[OCR Service<br/>:3002]
            WAHA[WAHA<br/>:3000]
        end
    end

    subgraph "Serviços Cloud"
        SUPABASE[Supabase Cloud<br/>PostgreSQL + Auth + Storage]
    end

    subgraph "Redes Externas"
        INTERNET[Internet]
        WHATSAPP[WhatsApp]
    end

    CRM --> SUPABASE
    CRM --> N8N
    N8N --> SUPABASE
    N8N --> OCR
    N8N --> WAHA
    WAHA --> WHATSAPP
    WAHA --> N8N
    INTERNET -.->|ngrok| N8N
```

---

## DIAGRAMA DE MÓDULOS (CLEAN ARCHITECTURE)

```mermaid
graph TB
    subgraph "Frontend (Next.js App Router)"
        PAGES[Pages /crm/*]
        COMP[Componentes React<br/>shadcn/ui + Radix]
        API[API Routes<br/>72 endpoints]
    end

    subgraph "Backend (Clean Architecture)"
        subgraph "Modules"
            ANALYTICS[analytics]
            COMM[communication]
            CUST[customer]
            DOCS[documents]
            EMP[employee]
            REC[reconciliation]
            SCHED[scheduling]
        end

        subgraph "Camadas por Módulo"
            APP[application/<br/>auth + contracts + use-cases]
            DOM[domain/<br/>rules + entities]
            INFRA[infrastructure/<br/>repositories + adapters]
        end
    end

    subgraph "Database (Supabase)"
        PG[PostgreSQL<br/>59 tabelas]
        RLS[Row Level Security<br/>Polices por role]
        AUTH[Supabase Auth<br/>JWT + SSR Cookies]
        STORAGE[Supabase Storage<br/>buckets: avatars, documents]
    end

    subgraph "Integrações"
        N8N_WF[n8n Workflows]
        WAHA_API[WAHA REST API]
        OCR_API[OCR Service API]
    end

    PAGES --> API
    COMP --> PAGES
    API --> APP
    APP --> DOM
    APP --> INFRA
    INFRA --> PG
    INFRA --> RLS
    INFRA --> AUTH
    INFRA --> STORAGE
    INFRA --> N8N_WF
    N8N_WF --> WAHA_API
    N8N_WF --> OCR_API
```

---

## ARQUITETURA EM CAMADAS

```
┌──────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 16)                      │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │  Pages      │  │  Components  │  │  lib/clients       │  │
│  │  (SSR/SPA)  │  │  (shadcn)   │  │  (API consumers)   │  │
│  └──────┬──────┘  └──────┬───────┘  └────────┬───────────┘  │
└─────────┼────────────────┼────────────────────┼──────────────┘
          │                │                    │
          ▼                ▼                    ▼
┌──────────────────────────────────────────────────────────────┐
│                    API LAYER (Next.js API Routes)             │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  /api/v1/*       72 endpoints organizados por módulo    │  │
│  │  /api/dev/*      Endpoints de desenvolvimento           │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────────┐
│                APPLICATION LAYER (use-cases)                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────────┐  │
│  │  Auth    │ │Contracts │ │Use Cases │ │  Services      │  │
│  └──────────┘ └──────────┘ └──────────┘ └────────────────┘  │
└──────────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────────┐
│                DOMAIN LAYER (entities + rules)               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Regras de negócio, validações, tipos, enums            │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────────┐
│              INFRASTRUCTURE LAYER (adapters)                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────────┐  │
│  │Supabase  │ │  n8n    │ │ Storage  │ │  WAHA/OCR     │  │
│  │Repos     │ │Webhooks │ │ Drive    │ │  Adapters     │  │
│  └──────────┘ └──────────┘ └──────────┘ └────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

---

## PRINCÍPIOS ARQUITETURAIS

1. **Separation of Concerns** — Cada módulo tem responsabilidades distintas
2. **Dependency Inversion** — Módulos de alto nível não dependem de infraestrutura
3. **Ports & Adapters** — Integrações externas via interfaces (DrivePort, CalendarPort)
4. **Stateless API** — APIs REST sem estado de sessão (estado no banco)
5. **Defense in Depth** — 3 camadas de autorização (RLS + Application + Middleware)

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md — Documento mestre de arquitetura
- DOC-0201_FRONTEND.md — Arquitetura do frontend
- DOC-0202_BACKEND.md — Arquitetura do backend
- DOC-0203_SUPABASE.md — Arquitetura Supabase

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



