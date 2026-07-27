# ARQUITETURA SUPABASE

**Documento ID:** DOC-0203
**Nome:** SUPABASE_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura do Supabase dentro do ecossistema KLAWS CRM, detalhando seus componentes, configuração e integrações.

---

## COMPONENTES SUPABASE UTILIZADOS

| Componente | Uso | Status |
|------------|-----|--------|
| **PostgreSQL** | Banco de dados principal (59 tabelas) | ✅ |
| **Auth** | Autenticação (email/senha, JWT, SSR cookies) | ✅ |
| **Storage** | Armazenamento de arquivos (2 buckets) | ✅ |
| **PostgREST** | REST API automática para todas as tabelas | ✅ |
| **Realtime** | Não utilizado (Node.js 20 sem WebSocket) | ❌ |

---

## CONFIGURAÇÃO DO PROJETO

| Parâmetro | Valor |
|-----------|-------|
| URL | `https://wbmljquydsatacqerlzv.supabase.co` |
| Anon Key (pública) | `sb_publishable_...` (client-side) |
| Service Role Key (secreta) | `sb_secret_...` (server-side apenas) |

---

## ACESSO AO BANCO

### Cliente SSR (com cookies)
```typescript
import { createServerClient } from "@supabase/ssr"
// Usado em API Routes e Server Components
// Autenticação via cookies de sessão
```

### Cliente Admin (service_role)
```typescript
import { createClient } from "@supabase/supabase-js"
// Usado apenas server-side (admins.ts)
// Bypass de RLS, operações privilegiadas
```

### Acesso Direto (PostgREST)
```http
GET /rest/v1/customers?select=id,full_name&limit=10
Authorization: Bearer {JWT}
apikey: {ANON_KEY}
```
Usado para acesso direto ao banco via REST, respeitando RLS policies.

---

## ARMAZENAMENTO (STORAGE)

### Buckets

| Bucket | Finalidade | Público | Criado em |
|--------|-----------|---------|-----------|
| `avatars` | Fotos de perfil | Sim | 2026-07-23 |
| `documents` | Documentos CRM + eventos calendário | Sim | 2026-07-24 |

### Estrutura do Bucket `documents`
```
documents/
├── {customerId}/
│   └── {timestamp}_{fileName}      # Documentos por cliente
├── calendar_events/
│   └── {eventId}.json              # Eventos de calendário
└── test/                           # Testes de integração
```

### Padrão de Acesso
- Upload: `POST /storage/v1/object/documents/{path}` com service_role key
- Download: `GET /storage/v1/object/public/documents/{path}` (público)
- Delete: `DELETE /storage/v1/object/documents/{path}` com service_role key

---

## ROW LEVEL SECURITY (RLS)

Todas as 59 tabelas possuem RLS habilitado com os seguintes padrões:

### Política Padrão (SELECT)
```sql
auth.role() = 'authenticated'
```
Aplica-se à maioria das tabelas operacionais.

### Política por Cargo
```sql
public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])
```
Aplica-se a tabelas sensíveis (auditoria, financeiro, configuração).

### Política por Proprietário
```sql
auth.uid() = user_id
```
Aplica-se a dados pessoais (chat_messages, comprovantes pessoais).

---

## FUNÇÕES (RPCs)

| Função | Parâmetros | Retorno | Uso |
|--------|------------|---------|-----|
| `communication_has_cargo` | `target_cargos TEXT[]` | BOOLEAN | Verifica cargo do usuário em RLS |
| `communication_assign_conversation` | 4 parâmetros | UUID | Atribui conversa (idempotente) |
| `communication_queue_position` | `p_conversation_id UUID` | INTEGER | Posição na fila |
| `change_customer_status` | 5 parâmetros | VOID | Muda status com histórico |
| `get_conciliacao_status_counts` | — | TABLE | Contagem por status |
| `disable_employee_access` | `p_employee_id UUID` | VOID | Desativa acesso |

---

## AUTENTICAÇÃO (AUTH)

```mermaid
sequenceDiagram
    participant U as Usuário
    participant N as Next.js
    participant SA as Supabase Auth
    participant S as Storage/DB

    U->>N: POST /login (email + password)
    N->>SA: POST /auth/v1/token?grant_type=password
    SA-->>N: JWT access_token + refresh_token
    N->>N: Seta cookies httpOnly (access_token, refresh_token)
    N-->>U: Redirect /crm

    Note over N,SA: Próximas requisições
    U->>N: GET /crm/*
    N->>SA: createClient() SSR → lê cookies
    SA-->>N: Sessão válida (ou refresh automático)
    N-->>U: Página renderizada
```

---

## MIGRAÇÕES (17)

| # | Arquivo | Data | Conteúdo |
|---|---------|------|----------|
| 0001 | 00001_initial.sql | 07-17 | Initial + profiles + auth trigger |
| 0002 | 00002_add_cargo_to_profiles.sql | 07-17 | cargo column + funcionarios migration |
| 0003 | 00003_add_comprovantes_agentes_config.sql | 07-17 | comprovantes, message_buffer, agentes_config |
| 0004 | 00004_create_importacoes.sql | 07-17 | importacoes table |
| 0005 | 00005_add_observacao_to_importacoes.sql | 07-17 | observacao column |
| 0006 | 00006_create_conciliacoes.sql | 07-17 | conciliacoes table |
| 0007 | 00007_create_conciliacao_logs.sql | 07-17 | conciliacao_logs table |
| 0008 | 00008_conciliacao_archecture_refactor.sql | 07-17 | Schema refactor |
| 0009 | 00009_create_rpc_get_conciliacao_status_counts.sql | 07-17 | RPC function |
| 0010 | 00010_communication_core.sql | 07-23 | Comunicação completa |
| 0011 | 00011_customer_core.sql | 07-23 | Cliente completo |
| 0012 | 00012_employee_core.sql | 07-23 | Funcionário + RBAC |
| 0013 | 00013_documents_core.sql | 07-23 | Documentos completo |
| 0014 | 00014_scheduling_core.sql | 07-23 | Agendamento |
| 0015 | 00015_reconciliation_core.sql | 07-23 | Reconciliação |
| 0016 | 00016_analytics_core.sql | 07-23 | Analytics |
| 0017 | 00017_seed_role_permissions.sql | 07-24 | Seed role_permissions |

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md (Seções 5, 7, 9, 10)
- DOC-0010_DATABASE.md — Detalhamento do banco
- DOC-0012_SECURITY.md — Segurança e RLS

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



