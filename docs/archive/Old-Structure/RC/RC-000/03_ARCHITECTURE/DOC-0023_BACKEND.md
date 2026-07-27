# ARQUITETURA DO BACKEND

**Documento ID:** DOC-0202
**Nome:** BACKEND_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura do backend do KLAWS CRM, incluindo API Routes, Clean Architecture modules e padrões de implementação.

---

## VISÃO GERAL

O backend do KLAWS CRM é implementado como API Routes do Next.js (BFF — Backend for Frontend), combinado com chamadas diretas ao Supabase (PostgREST). Toda a lógica de negócio reside em 7 módulos seguindo Clean Architecture.

---

## API ROUTES (72 ENDPOINTS)

### Convenções
- **Prefixo:** `/api/v1/` para endpoints estáveis
- **Prefixo:** `/api/dev/` para endpoints de desenvolvimento
- **Prefixo:** `/api/internal/` para endpoints entre serviços
- **Formato:** `{ data: ... }` para sucesso, `{ code, message }` para erro
- **Métodos:** GET (leitura), POST (criação), PUT (atualização total), DELETE (remoção)

### Endpoints por Módulo

#### Customer (10 endpoints)
| Método | Rota | Função |
|--------|------|--------|
| GET, POST | `/api/v1/customers` | Listar / Criar clientes |
| POST | `/api/v1/customers/search` | Busca avançada |
| GET | `/api/v1/customers/[id]` | Detalhes do cliente |
| GET, POST | `/api/v1/customers/[id]/contacts` | Contatos |
| GET | `/api/v1/customers/[id]/dependents` | Dependentes |
| GET | `/api/v1/customers/[id]/documents` | Documentos |
| GET | `/api/v1/customers/[id]/enrollments` | Matrículas |
| POST | `/api/v1/customers/[id]/status` | Mudar status |
| GET | `/api/v1/customers/[id]/timeline` | Timeline |

#### Employee (12 endpoints)
| Método | Rota | Função |
|--------|------|--------|
| GET, POST | `/api/v1/employees` | Listar / Criar |
| GET | `/api/v1/employees/[id]` | Detalhes |
| GET, POST | `/api/v1/employees/[id]/assignments` | Atribuições |
| GET | `/api/v1/employees/[id]/audit` | Auditoria |
| GET, POST | `/api/v1/employees/[id]/auth-link` | Link auth |
| GET | `/api/v1/employees/[id]/permissions` | Permissões |
| GET | `/api/v1/employees/[id]/sessions` | Sessões |
| POST | `/api/v1/employees/[id]/sessions/[sid]/revoke` | Revogar sessão |

#### Documents (18 endpoints)
| Método | Rota | Função |
|--------|------|--------|
| GET, POST | `/api/v1/documents` | Listar / Criar |
| GET, DELETE | `/api/v1/documents/[id]` | Detalhes / Deletar |
| POST | `/api/v1/documents/[id]/archive` | Arquivar |
| POST | `/api/v1/documents/[id]/restore` | Restaurar |
| GET, POST | `/api/v1/documents/[id]/versions` | Versões |
| GET | `/api/v1/documents/[id]/versions/[vid]/download` | Download |
| POST | `/api/v1/documents/[id]/links` | Vincular |
| DELETE | `/api/v1/documents/[id]/links/[lid]` | Desvincular |
| POST | `/api/v1/documents/[id]/process` | Processar |
| POST | `/api/v1/documents/[id]/process/[pid]/review` | Revisar |
| POST | `/api/v1/documents/[id]/shares` | Compartilhar |
| POST | `/api/v1/documents/[id]/shares/[sid]/revoke` | Revogar |
| GET | `/api/v1/documents/[id]/timeline` | Timeline |

#### Communication (8 endpoints)
| Método | Rota | Função |
|--------|------|--------|
| GET | `/api/v1/communication/conversations/[id]` | Conversa |
| POST | `/api/v1/communication/conversations/[id]/assign` | Atribuir |
| POST | `/api/v1/communication/conversations/[id]/close` | Fechar |
| POST | `/api/v1/communication/conversations/[id]/messages` | Mensagem |
| POST | `/api/v1/communication/conversations/[id]/transfer` | Transferir |
| GET | `/api/v1/communication/queues` | Filas |
| GET | `/api/v1/communication/queues/[id]/conversations` | Conversas na fila |

#### Scheduling (4 endpoints)
| Método | Rota | Função |
|--------|------|--------|
| GET, POST | `/api/v1/appointments` | Listar / Criar |
| GET | `/api/v1/appointments/[id]` | Detalhes |
| POST | `/api/v1/appointments/[id]/cancel` | Cancelar |
| GET | `/api/v1/availability` | Disponibilidade |

#### Reconciliation (3 endpoints)
| Método | Rota | Função |
|--------|------|--------|
| POST, GET | `/api/v1/receipts` | Comprovantes |
| POST | `/api/v1/reconciliation/run` | Executar |
| POST | `/api/v1/reconciliation/[id]/review` | Revisar |

#### Analytics (3 endpoints)
| Método | Rota | Função |
|--------|------|--------|
| GET | `/api/v1/analytics/metrics` | Métricas |
| GET | `/api/v1/analytics/rankings` | Rankings |
| POST | `/api/v1/analytics/refresh` | Atualizar |

#### Health & System (4 endpoints)
| Método | Rota | Função |
|--------|------|--------|
| GET | `/api/v1/health` | Health check |
| GET | `/api/v1/readiness` | Readiness |
| GET | `/api/v1/version` | Versão |
| GET | `/api/v1/roles` | Roles |

#### Internal (3 endpoints)
| Método | Rota | Função |
|--------|------|--------|
| POST | `/api/v1/internal/communication/inbound` | Mensagem inbound |
| POST | `/api/v1/internal/customers/sync` | Sync clientes |
| POST | `/api/v1/internal/documents/processing/callback` | Callback processamento |

---

## CLEAN ARCHITECTURE — PADRÃO POR MÓDULO

```
module/
├── application/
│   ├── auth.ts              # Autorização específica do módulo
│   ├── contracts.ts          # Interfaces (ports)
│   └── use-cases.ts         # Casos de uso
├── domain/
│   └── rules.ts             # Regras de negócio e validações
├── infrastructure/
│   ├── supabase-repository.ts # Implementação concreta (adapter)
│   └── *.ts                 # Outros adapters
├── api/
│   └── http.ts              # Utilitários HTTP
├── schemas/                 # Zod/validação
└── types/                   # Tipos TypeScript
```

### Módulos com Implementação Completa
| Módulo | Application | Domain | Infrastructure |
|--------|-------------|--------|---------------|
| communication | auth, contracts, service | state-machine | supabase-repository |
| customer | auth, contracts, use-cases | rules | google-drive-storage, supabase-repository |
| documents | auth, contracts, use-cases | rules | drive-port, supabase-storage-drive, processing-port, supabase-repository |
| employee | contracts, use-cases | rules | supabase-repository |
| scheduling | auth, contracts | rules | db-calendar |

### Módulos sem Infrastructure
| Módulo | Observação |
|--------|------------|
| analytics | Opera via lib/client.ts |
| reconciliation | Lógica em domain/scoring.ts |

---

## AUTENTICAÇÃO DAS APIS

```mermaid
sequenceDiagram
    participant C as Client
    participant M as Middleware
    participant R as API Route
    participant S as Supabase SSR
    participant DB as Database

    C->>M: Request + Cookie
    M->>S: createClient() → lê cookie
    S-->>M: Sessão válida?
    M-->>C: 401 se inválido

    C->>R: Request autenticado
    R->>S: createClient() SSR
    R->>R: extractDocumentActorContext()
    R->>R: assertMayXxx() (autorização)
    R->>DB: Operação via Supabase
    DB-->>R: Resultado (filtrado por RLS)
    R-->>C: JSON Response
```

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



