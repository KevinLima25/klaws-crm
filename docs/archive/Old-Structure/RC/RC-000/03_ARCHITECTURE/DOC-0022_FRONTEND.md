# ARQUITETURA DO FRONTEND

**Documento ID:** DOC-0201
**Nome:** FRONTEND_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura do frontend do KLAWS CRM, construído com Next.js 16 e React 19.

---

## STACK

| Tecnologia | Versão | Função |
|------------|--------|--------|
| Next.js | 16.2.10 | Framework SSR/SPA com App Router |
| React | 19.2.4 | UI Library |
| TypeScript | 5.x | Type safety (strict mode) |
| Tailwind CSS | 4 | Estilização utilitária |
| shadcn/ui | 4.13.1 | Componentes base |
| Radix UI | — | Componentes acessíveis (primitives) |
| Lucide React | 1.25.0 | Ícones |
| Supabase JS Client | 2.110.7 | Database + Auth |
| Supabase SSR | 0.12.3 | Server-side auth |

---

## ESTRUTURA DE DIRETÓRIOS

```
src/
├── app/                          # Next.js App Router
│   ├── admin/                    # Admin pages
│   │   ├── agentes/
│   │   ├── conciliacao/
│   │   ├── importar/
│   │   └── pendencias/
│   ├── api/                      # API Routes (72 endpoints)
│   │   ├── admin/
│   │   ├── v1/                   # API versionada
│   │   │   ├── appointments/
│   │   │   ├── communication/
│   │   │   ├── customers/
│   │   │   ├── documents/
│   │   │   ├── employees/
│   │   │   └── ...
│   │   └── dev/                  # Dev endpoints
│   ├── auth/
│   │   └── callback/             # Auth callback
│   ├── crm/                      # CRM pages (autenticadas)
│   │   ├── analytics/
│   │   ├── appointments/
│   │   ├── chat/
│   │   ├── clientes/
│   │   ├── communication/
│   │   ├── customers/
│   │   ├── documents/
│   │   ├── employees/
│   │   ├── perfil/
│   │   └── reconciliation/
│   └── login/                    # Login page
├── components/                   # Componentes React reutilizáveis
│   ├── analytics/
│   ├── communication/
│   ├── customer/
│   ├── documents/
│   ├── employee/
│   ├── reconciliation/
│   ├── scheduling/
│   └── ui/                       # shadcn/ui primitives
├── lib/                          # Bibliotecas e clients
│   ├── supabase/                 # Supabase clients
│   ├── analytics/
│   ├── communication/
│   ├── customer/
│   ├── documents/
│   ├── employee/
│   ├── reconciliation/
│   └── scheduling/
├── modules/                      # Clean Architecture
│   ├── analytics/
│   ├── communication/
│   ├── customer/
│   ├── documents/
│   ├── employee/
│   ├── reconciliation/
│   └── scheduling/
└── proxy.ts                      # Middleware (auth + security headers)
```

---

## FLUXO DE RENDERIZAÇÃO

```mermaid
sequenceDiagram
    participant U as Usuário
    participant N as Next.js
    participant S as Supabase
    participant API as API Route

    U->>N: GET /crm/*
    N->>N: Middleware (proxy.ts)
    N->>N: Verifica cookie de sessão
    alt Não autenticado
        N->>U: Redirect /login
    else Autenticado
        N->>S: createClient() SSR
        S-->>N: Dados da sessão
        N->>N: Renderiza SSR
        N-->>U: Página HTML
    end

    U->>API: Interação (POST/PUT/DELETE)
    API->>S: createClient() SSR
    API->>S: Operação no banco
    S-->>API: Resultado
    API-->>U: JSON response
```

---

## COMPONENTES PRINCIPAIS

### Páginas do CRM
| Rota | Componente | Função |
|------|-----------|--------|
| `/crm` | dashboard.tsx / dashboard-v2.tsx | Dashboard principal |
| `/crm/clientes` | customer-workspace.tsx | Gestão de clientes |
| `/crm/employees` | employee-workspace.tsx | Gestão de funcionários |
| `/crm/documents` | document-workspace.tsx | Gestão de documentos |
| `/crm/chat` | chat-interface.tsx / chat-interface-v2.tsx | Chat |
| `/crm/communication` | communication-shell.tsx | Comunicação |
| `/crm/appointments` | scheduler.tsx | Agendamento |
| `/crm/reconciliation` | reconciliation-panel.tsx | Conciliação |
| `/crm/analytics` | analytics-dashboard.tsx | Analytics |

### Padrão de Construção
- **Server Components** para páginas e dados iniciais
- **Client Components** para interatividade (marcados com `"use client"`)
- **shadcn/ui** para componentes de UI consistentes
- **lucide-react** para ícones
- **clsx + tailwind-merge** para classes condicionais

---

## CLIENTES DE API

```
src/lib/
├── analytics/client.ts     → GET /api/v1/analytics/*
├── communication/client.ts → CRUD comunicação
├── customer/client.ts      → CRUD clientes
├── documents/client.ts     → CRUD documentos
├── employee/client.ts      → CRUD funcionários
├── reconciliation/client.ts → Conciliação
└── scheduling/client.ts    → Agendamento
```

Cada cliente encapsula chamadas à API REST e tipagem TypeScript.

---

## MIDDLEWARE (proxy.ts)

O middleware do Next.js (em `src/proxy.ts`) é responsável por:
1. **Autenticação** — Redireciona não autenticados para `/login`
2. **Redirecionamento** — Usuários logados em `/login` vão para `/crm`
3. **Segurança** — Aplica headers HTTP:
   - Content-Security-Policy
   - X-Content-Type-Options: nosniff
   - X-Frame-Options: DENY
   - Referrer-Policy: strict-origin-when-cross-origin
   - Permissions-Policy

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



