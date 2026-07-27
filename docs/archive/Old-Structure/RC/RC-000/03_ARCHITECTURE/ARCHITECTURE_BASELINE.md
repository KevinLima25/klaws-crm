# KLAWS CRM — ARCHITECTURE BASELINE

**Documento:** ARCHITECTURE_BASELINE
**Versão:** 1.0.0
**Status:** APPROVED
**Data:** 2026-07-24

---

## 1. OBJETIVO DO SISTEMA

O KLAWS CRM é um sistema de gestão de relacionamento com clientes projetado para operações de:

- Atendimento multicanal (WhatsApp, chat web)
- Gestão de documentos com processamento OCR
- Conciliação financeira automatizada
- Agendamento de compromissos
- Gestão de funcionários e permissões RBAC
- Analytics e rankings de desempenho
- Integração com serviços externos (Google Drive, Google Calendar, WhatsApp)

O sistema opera em ambiente Docker containerizado com Supabase como backend de dados e autenticação.

---

## 2. ESCOPO

### Incluído
- CRM Web (Next.js 16, React 19)
- Autenticação via Supabase Auth (email/senha)
- Autorização via RBAC com roles, permissões e RLS
- Chat interno com classificação por IA
- OCR de comprovantes com Tesseract
- Conciliação financeira com scoring
- Documentos com versionamento e storage
- Agendamento com availability rules
- Dashboard com métricas e rankings
- Integração WhatsApp via WAHA
- Automação via n8n workflows
- Armazenamento de arquivos via Supabase Storage

### Excluído
- Aplicativo mobile nativo
- Google Drive API nativa (substituída por Supabase Storage)
- Google Calendar API nativa (substituída por storage de eventos)
- Chat em tempo real nativo (via polling/webhooks)
- BI externo (métricas próprias no banco)

---

## 3. ARQUITETURA GERAL

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENTES                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────────────┐  │
│  │  Browser     │  │  WhatsApp    │  │  Sistemas Externos        │  │
│  │  (React SPA) │  │  (via QR)    │  │  (integrações n8n)       │  │
│  └──────┬───────┘  └──────┬───────┘  └───────────┬───────────────┘  │
└─────────┼─────────────────┼──────────────────────┼──────────────────┘
          │                 │                      │
          ▼                 ▼                      ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        INFRAESTRUTURA (Docker)                      │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    klaws_infra (bridge)                       │  │
│  │                                                               │  │
│  │  ┌─────────┐  ┌──────────┐  ┌───────────┐  ┌──────────────┐  │  │
│  │  │  CRM    │  │   n8n    │  │    OCR    │  │    WAHA      │  │  │
│  │  │ :3001   │  │  :5678   │  │  :3002    │  │   :3000      │  │  │
│  │  │ Next.js │  │Workflows │  │ Tesseract │  │ WhatsApp API │  │  │
│  │  └────┬────┘  └────┬─────┘  └─────┬─────┘  └──────┬───────┘  │  │
│  └───────┼────────────┼──────────────┼────────────────┼──────────┘  │
└──────────┼────────────┼──────────────┼────────────────┼─────────────┘
           │            │              │                │
           ▼            ▼              ▼                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    SERVIÇOS EXTERNOS                                 │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    Supabase (Cloud)                           │  │
│  │  ┌───────────┐ ┌──────────┐ ┌───────────┐ ┌──────────────┐  │  │
│  │  │ Postgres  │ │  Auth    │ │  Storage  │ │    REST API  │  │  │
│  │  │ (59 tbl)  │ │(JWT/SSR) │ │ (buckets) │ │  (PostgREST) │  │  │
│  │  └───────────┘ └──────────┘ └───────────┘ └──────────────┘  │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                     n8n (integrações)                         │  │
│  │  ┌────────────────┐ ┌──────────────┐ ┌──────────────────┐   │  │
│  │  │ Google Drive   │ │ Google       │ │ Supabase API     │   │  │
│  │  │ (OAuth2)       │ │ Calendar     │ │ (service_role)   │   │  │
│  │  └────────────────┘ │ (OAuth2)     │ └──────────────────┘   │  │
│  │                     └──────────────┘                         │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

### Fluxo de Dados Principal

1. Usuário acessa CRM via browser → Next.js SSR → Supabase Auth (cookie session)
2. Requisições autenticadas → Next.js API Routes → Supabase REST (PostgREST JWT)
3. Uploads de arquivos → Supabase Storage bucket `documents`
4. Mensagens WhatsApp → WAHA → Webhook → n8n → CRM API
5. OCR → OCR Service (Tesseract) → n8n → CRM API
6. Conciliação financeira → CRM (scoring engine) → Supabase

---

## 4. COMPONENTES

### 4.1 CRM (Next.js 16 + React 19)
- **Porta interna:** 3000 | **Porta exposta:** 3001
- **Base:** `node:20-alpine`
- **Modo:** Desenvolvimento (`npm run dev`)
- **Build:** `../crm/Dockerfile`
- **Depende de:** n8n (service_started)

### 4.2 n8n (Workflow Automation)
- **Imagem:** `n8nio/n8n` (oficial)
- **Porta:** 5678
- **Base de dados:** SQLite (`/home/node/.n8n/database.sqlite`)
- **Criptografia:** `N8N_ENCRYPTION_KEY` (environment)
- **Webhook URL:** `https://thread-urologist-catching.ngrok-free.dev/` (temporário)
- **Workflows:** 8 workflows ativos (CRM Chat, Agente_Comprovante, WAHA Webhook, Agente_Agendamento, TEST_SIMPLE, TEMP_HELPERS_TEST, TEMP_TEST_AUTH)

### 4.3 OCR Service (Tesseract)
- **Base:** `alpine:3.24`
- **Porta:** 3002
- **Engine:** `tesseract-ocr` com `tesseract-ocr-data-por` (português)
- **PSM:** `--psm 3` (segmentação automática de página)
- **Framework:** Express.js
- **Limite body:** 50MB

### 4.4 WAHA (WhatsApp API)
- **Imagem:** `devlikeapro/waha` (oficial)
- **Porta:** 3000
- **Autenticação:** API Key (`WAHA_API_KEY`)
- **Engine:** webjs (WhatsApp Web JS)
- **Sessão:** `webjs` — estado atual: SCAN_QR_CODE
- **Webhook:** `WHATSAPP_HOOK_URL=http://host.docker.internal:5678/webhook/waha`
- **Eventos:** `message.any`

### 4.5 Supabase (Cloud)
- **URL:** `https://wbmljquydsatacqerlzv.supabase.co`
- **Banco:** PostgreSQL (59 tabelas no schema public)
- **Autenticação:** Supabase Auth (email/senha, JWT, SSR cookies)
- **Storage:** 2 buckets (`avatars`, `documents`)
- **API:** PostgREST (RESTful automatico)

---

## 5. TECNOLOGIAS

### Frontend
| Tecnologia | Versão | Uso |
|------------|--------|-----|
| Next.js | 16.2.10 | Framework SSR/SPA |
| React | 19.2.4 | UI Library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4 | Estilização |
| Radix UI | — | Componentes acessíveis |
| shadcn/ui | 4.13.1 | Componentes base |
| Lucide React | 1.25.0 | Ícones |
| class-variance-authority | 0.7.1 | Variantes de estilo |
| clsx | 2.1.1 | Class merge |
| tailwind-merge | 3.6.0 | Tailwind class merge |

### Backend
| Tecnologia | Versão | Uso |
|------------|--------|-----|
| Next.js API Routes | 16.2.10 | API REST |
| Supabase JS Client | 2.110.7 | Database + Auth |
| Supabase SSR | 0.12.3 | Server-side auth |
| pg (node-postgres) | 8.22.0 | PostgreSQL driver |
| xlsx | 0.18.5 | Excel processing |

### Database
| Tecnologia | Uso |
|------------|-----|
| PostgreSQL (Supabase) | Banco principal |
| Supabase Auth | Autenticação |
| PostgREST | REST API automática |
| Row Level Security | Autorização em nível de linha |
| pg_trgm | Fuzzy search (trigramas) |

### Infraestrutura
| Tecnologia | Versão | Uso |
|------------|--------|-----|
| Docker Compose | — | Orquestração |
| Node.js | 20 (Alpine) | Runtime CRM |
| Alpine Linux | 3.24 | Runtime OCR |

### Integrações
| Tecnologia | Uso | Status |
|------------|-----|--------|
| Supabase Storage | Armazenamento de arquivos (DrivePort) | ✅ Implementado |
| Supabase Storage (JSON) | Armazenamento de eventos de calendário | ✅ Implementado |
| n8n Webhooks | Automação de processos | ✅ Operacional |
| WAHA API | WhatsApp Gateway | ⚠️ SCAN_QR_CODE |
| Tesseract OCR | Extração de texto de imagens | ✅ Operacional |
| Google Calendar (n8n) | Credencial OAuth2 configurada | 🔜 Pendente implementação adapter |
| Google Drive (n8n) | Credencial OAuth2 configurada | 🔜 Pendente implementação adapter |

---

## 6. ESTRUTURA DE MÓDULOS

### Clean Architecture (Domain-Driven Design)

```
src/modules/
├── analytics/          # Métricas e rankings
│   ├── application/    # auth.ts, contracts.ts
│   ├── domain/         # rules.ts
│   ├── api/            # http.ts
│   └── schemas/, types/
├── communication/      # Chat, filas, atribuição
│   ├── application/    # auth.ts, contracts.ts, service.ts
│   ├── domain/         # state-machine.ts
│   ├── infrastructure/ # supabase-repository.ts
│   ├── api/            # http.ts
│   ├── schemas/, types/
├── customer/           # Clientes, contatos, documentos
│   ├── application/    # auth.ts, contracts.ts, use-cases.ts
│   ├── domain/         # rules.ts
│   ├── infrastructure/ # google-drive-storage.ts, supabase-repository.ts
│   ├── integration/    # sync-contract.ts
│   ├── api/            # http.ts
│   ├── schemas/, types/
├── documents/          # Documentos, versões, processamento
│   ├── application/    # auth.ts, contracts.ts, use-cases.ts
│   ├── domain/         # rules.ts
│   ├── infrastructure/ # drive-port.ts, supabase-storage-drive.ts,
│   │                   # processing-port.ts, supabase-repository.ts
│   ├── api/            # http.ts
│   ├── schemas/, types/
├── employee/           # Funcionários, roles, permissões
│   ├── application/    # contracts.ts, use-cases.ts
│   ├── domain/         # rules.ts
│   ├── infrastructure/ # supabase-repository.ts
│   ├── auth/           # resolve-employee-context.ts
│   ├── security/       # effective-permissions.ts
│   ├── integration/    # communication-policy.ts
│   ├── api/            # http.ts
│   └── types/
├── reconciliation/     # Conciliação financeira
│   ├── application/    # auth.ts, contracts.ts
│   ├── domain/         # rules.ts, scoring.ts
│   ├── api/            # http.ts
│   ├── schemas/, types/
└── scheduling/         # Agendamento
    ├── application/    # auth.ts, contracts.ts
    ├── domain/         # rules.ts
    ├── infrastructure/ # db-calendar.ts
    ├── api/            # http.ts
    ├── schemas/, types/
```

### Módulos com implementação completa (app + domain + infra):
- communication
- customer
- documents
- employee

### Módulos sem camada de infraestrutura:
- analytics (integrado via lib/client.ts)
- reconciliation (lógica em domain/scoring.ts)

### Módulo com infraestrutura recente:
- scheduling (infrastructure/db-calendar.ts — adicionado 2026-07-24)

---

## 7. ESTRUTURA DO BANCO

### 7.1 Enum Types (Custom)

| Schema | Enum | Valores |
|--------|------|---------|
| communication | `communication_conversation_status` | new, identifying, routing, queued, assigned, in_service, waiting_customer, waiting_internal, transferred, closed, cancelled |
| communication | `communication_conversation_mode` | ai_triage, queued, human, closed |
| communication | `communication_message_direction` | inbound, outbound |
| communication | `communication_sender_type` | customer, ai, employee, system |
| communication | `communication_message_type` | text, image, document, audio, video, location, system, template |
| communication | `communication_delivery_status` | pending, sent, delivered, read, failed |
| communication | `communication_queue_entry_status` | waiting, called, assigned, transferred, cancelled, completed |
| customer | `customer_status` | active, inactive, blocked, cancelled, pending_review, archived |
| customer | `enrollment_status` | active, inactive, cancelled, pending_review, archived |
| customer | `dependent_status` | active, inactive, removed, pending_review |
| customer | `customer_contact_type` | phone, whatsapp, email |
| customer | `customer_address_type` | residential, billing, correspondence, other |
| customer | `customer_document_status` | active, rejected, archived, pending_review |
| employee | `employee_status` | active, inactive, suspended, terminated, archived |
| employee | `employee_access_status` | active, disabled, pending, locked |
| documents | `document_status` | pending_upload, active, processing, pending_review, rejected, archived, deleted, failed |
| documents | `document_processing_status` | queued, running, completed, failed, skipped |
| documents | `document_processing_type` | ocr, classification, field_extraction, validation, summary, type_detection, comprovante_conference, alert_generation |
| documents | `document_link_type` | attachment, cover, proof, contract, report, temporary, artifact |
| documents | `document_share_type` | public_link, internal_link, temporary_download |
| scheduling | `appointment_status` | scheduled, confirmed, in_progress, completed, cancelled, no_show |

### 7.2 Tabelas (59 no total)

**Core:**
- `profiles` — Perfil de usuário (FK to auth.users)
- `funcionarios` — Tabela legada de funcionários (referenciada em RLS)

**Customer:**
- `customers` — Clientes (cpf único, status, soft delete)
- `customer_addresses` — Endereços (1:N, tipo, primary flag)
- `customer_contacts` — Contatos (1:N, tipo, normalized, primary)
- `customer_enrollments` — Matrículas (enrollment_number único)
- `customer_dependents` — Dependentes (FK to enrollments)
- `customer_documents` — Documentos do cliente (sha256, drive_file_id)
- `customer_notes` — Notas (content, visibility_level)
- `customer_status_history` — Histórico de mudanças de status
- `customer_integration_references` — Referências de integração externa

**Communication:**
- `communication_channels` — Canais (whatsapp_oficial)
- `communication_contacts` — Contatos no canal (FK channel + external_id)
- `communication_conversations` — Conversas (status, mode, machine state)
- `communication_messages` — Mensagens (direction, sender_type, delivery_status)
- `communication_departments` — Departamentos (vendas, cobranca, financeiro, suporte)
- `communication_queues` — Filas (por departamento)
- `communication_queue_entries` — Entradas na fila (status, priority)
- `communication_assignments` — Atribuições (conversation → employee)
- `communication_events` — Eventos de comunicação (event_key único, idempotente)

**Employee:**
- `employees` — Funcionários (internal_enrollment, corporate_email)
- `employee_assignments` — Atribuições (role + department + unit)
- `employee_auth_links` — Link auth_user → employee
- `employee_sessions` — Sessões (session_key_hash)
- `employee_audit_events` — Auditoria de ações em funcionários

**Roles/Permissions:**
- `roles` — Funções (12 registros: super_admin, gerente, etc.)
- `permissions` — Permissões (16 registros)
- `role_permissions` — Mapeamento N:N (48 registros seedados)

**Documents:**
- `documents` — Documentos (document_type, status, versionado)
- `document_versions` — Versões (drive_file_id, sha256, mime_type)
- `document_folders` — Pastas (auto-referencial parent_folder_id)
- `document_tags` — Tags
- `document_tag_links` — Ligação documento ↔ tag
- `document_links` — Vínculos com entidades (customer, enrollment, etc.)
- `document_shares` — Compartilhamentos (token_hash, expires_at)
- `document_processing` — Processamento (OCR, classificação, extração)
- `document_audit_events` — Auditoria de documentos

**Scheduling:**
- `appointment_types` — Tipos de agendamento (code, duration_minutes)
- `appointments` — Agendamentos (starts_at, ends_at, status, google_event_id)
- `availability_rules` — Regras de disponibilidade (weekday, horas, max)
- `appointment_events` — Eventos de agendamento (audit log)

**Reconciliation:**
- `conciliacoes` — Resultados de conciliação (status, regras, divergências)
- `conciliacao_logs` — Logs de execução
- `payment_receipts` — Comprovantes de pagamento (receipt_type, status)
- `bank_transactions` — Transações bancárias (amount, occurred_at)
- `reconciliation_runs` — Execuções de conciliação (queued, running, etc.)
- `reconciliation_matches` — Matching receipt ↔ transaction

**Analytics:**
- `metric_definitions` — Definições de métricas
- `metric_snapshots` — Snapshots por período/scope
- `ranking_snapshots` — Rankings por período

**Outros:**
- `agentes_config` — Configuração de agentes (cargo × agente × enabled)
- `chat_messages` — Mensagens do chat web
- `comprovantes` — Comprovantes processados
- `importacoes` — Importações de arquivos financeiros
- `message_buffer` — Buffer de mensagens
- `adimplencia` — Dados de adimplência
- `vendas` — Dados de vendas
- `units` — Unidades organizacionais
- `departments` — Departamentos
- `document_audit_events` — Auditoria de documentos
- `document_tags` — Tags de documentos

### 7.3 Functions/RPCs

| Function | Retorno | Origem | Propósito |
|----------|---------|--------|-----------|
| `handle_new_user()` | TRIGGER | 00001 | Cria profile automaticamente |
| `get_conciliacao_status_counts()` | TABLE | 00009 | Contagem por status de conciliação |
| `communication_has_cargo(cargos TEXT[])` | BOOLEAN | 00010 | Verifica cargo do usuário autenticado |
| `communication_queue_position(UUID)` | INTEGER | 00010 | Posição na fila |
| `communication_assign_conversation(...)` | UUID | 00010 | Atribui conversa (idempotente) |
| `change_customer_status(...)` | VOID | 00011 | Muda status do cliente com log |
| `prevent_enrollment_number_update()` | TRIGGER | 00011 | Protege número de matrícula |
| `disable_employee_access(...)` | VOID | 00012 | Desativa acesso de funcionário |
| `show_limit()` | TEXT | 00003 | Utilitário |
| `show_trgm()` | TEXT | 00011 | Utilitário pg_trgm |

### 7.4 RLS Policies

Todas as tabelas possuem RLS habilitado. Padrões de policy:

**Leitura (SELECT):**
- `auth.role() = 'authenticated'` — maioria das tabelas
- Filtros adicionais por cargo: `communication_has_cargo()` para tabelas sensíveis
- Filtros por proprietário: `auth.uid() = user_id` para dados pessoais

**Escrita (INSERT/UPDATE/DELETE):**
- `auth.role() = 'authenticated'` — tabelas operacionais
- `communication_has_cargo(cargos)` — tabelas administrativas
- Cargos privilegiados: 'GERENTE', 'ASSISTENTE FINANCEIRO', 'LIDER DE VENDAS', 'LIDER DE COBRANCA'

---

## 8. ARQUITETURA DAS INTEGRAÇÕES

### 8.1 Supabase (CRUD/RLS) ✅
- **Tipo:** Backend as a Service (BaaS)
- **Acesso:** REST API via PostgREST + Supabase JS Client
- **Autenticação:** JWT Bearer + Supabase SSR (cookies)
- **Chaves:** Anon key (client-side), Service Role Key (server-side)
- **RLS:** Todas as 59 tabelas com RLS ativo
- **Performance:** ~40ms avg (10 requisições consecutivas)

### 8.2 Google Drive (Supabase Storage) ✅
- **Adapter:** `SupabaseStorageDrive` (`supabase-storage-drive.ts`)
- **Interface:** `DrivePort` (`drive-port.ts`)
- **Bucket:** `documents` (público, sem limite de tamanho)
- **Operações:** Upload, Download, Delete via Supabase Storage API
- **Autenticação:** Service Role Key (server-side)

### 8.3 Google Calendar (Storage-backed) ✅
- **Adapter:** `DbCalendarAdapter` (`db-calendar.ts`)
- **Interface:** `CalendarPort` (`scheduling/application/contracts.ts`)
- **Armazenamento:** JSON files em `documents/calendar_events/` no Supabase Storage
- **Operações:** Create, Delete

### 8.4 n8n (Webhooks) ✅
- **Tipo:** Workflow automation engine
- **Conexão CRM:** Webhooks HTTP (POST/GET)
- **Workflows ativos:** 8 (CRM Chat, Agente_Comprovante, WAHA Webhook, TEST_SIMPLE, TEMP_HELPERS_TEST, TEMP_TEST_AUTH, Agente_Agendamento)
- **Credenciais configuradas:** Google Drive OAuth2, Google Calendar OAuth2, Google Gemini API, Supabase API (service_role), Telegram Bot, WAHA

### 8.5 WAHA (WhatsApp API) ⚠️
- **API REST:** Porta 3000, autenticada via API Key
- **Engine:** webjs (WhatsApp Web JS via Puppeteer)
- **Sessão:** SCAN_QR_CODE (requer escaneamento manual)
- **Webhook:** `POST /webhook/waha` no n8n para eventos `message.any`

### 8.6 OCR (Tesseract) ✅
- **API REST:** Porta 3002, sem autenticação
- **Engine:** Tesseract OCR CLI (`tesseract`)
- **Idioma:** Português (`-l por`)
- **PSM:** 3 (Page Segmentation Mode automático)
- **Input:** Base64 data URI (`data:image/...;base64,...`)
- **Endpoint:** `POST /ocr` → `{ text, engine: "tesseract" }`

---

## 9. FLUXO DE AUTENTICAÇÃO

```
1. Usuário → /login → Next.js SSR → Server Component
2. Server Component → createClient() (Supabase SSR)
3. Usuário envia email + password → POST /auth/v1/token
4. Supabase Auth → valida credenciais → retorna JWT
5. Supabase SSR → seta cookies de sessão (httpOnly)
6. Redirect → /crm (dashboard)
7. Próximas requisições → middleware (proxy.ts):
   a. Lê cookie de sessão
   b. Se válido → permite acesso a /crm/*
   c. Se inválido → redirect /login
   d. Se acessa /login logado → redirect /crm
8. API Routes → createClient() (SSR) → lê cookies → autentica
```

### Tokens
- **JWT Access Token:** 1 hora de validade
- **Refresh Token:** Usado pelo SSR para renovar sessão
- **Service Role Key:** Apenas server-side (admin.supabase-js)

---

## 10. FLUXO DE AUTORIZAÇÃO

### Três camadas de autorização:

**1. RLS (Row Level Security) — Database Layer**
- Toda query passa por RLS policies no PostgreSQL
- Policies baseadas em `auth.role()`, `auth.uid()`, `communication_has_cargo()`
- Tabelas sensíveis exigem cargos específicos (GERENTE, ASSISTENTE FINANCEIRO)

**2. Application Layer — Auth Context**
- `extractDocumentActorContext(supabase)` — extrai employee_id do JWT
- `assertMayCreateDocument()`, `assertMayUpdateDocument()`, etc.
- Baseado no cargo do funcionário logado

**3. API Layer — Middleware**
- Next.js middleware (proxy.ts) — redirect se não autenticado
- API Routes — verificação de sessão via createClient() SSR

### RBAC (Role-Based Access Control)

**12 Roles:**
| Role | Nível | Permissões |
|------|-------|------------|
| super_admin | Máximo | Todas as 16 permissions |
| gerente | Alto | employee.read, communication.*, customer.* |
| conciliador | Médio | customer.read, customer.documents.attach |
| assistente_financeiro | Médio | customer.read |
| lider_vendas | Médio | employee.read, customer.*, communication.assign |
| coordenador_vendas | Médio | customer.read/create/update |
| assessor_parcerias | Médio | customer.read/create/update |
| lider_cobranca | Médio | customer.read/create/update |
| auxiliar_cobranca | Baixo | customer.read |
| pos_vendas | Baixo | customer.read/update, communication.assign |
| assessor_expansao | Médio | customer.read/create/update |
| uat_role | — | Role de teste |

**16 Permissions:**
employee.{read,create,update,assign,auth.link,auth.disable}
security.{session.revoke,audit.view}
communication.{conversation.assign,conversation.transfer,conversation.close,queue.manage}
customer.{read,create,update,documents.attach}

---

## 11. ARQUITETURA DE ARMAZENAMENTO

### Supabase Storage (2 buckets)

**Bucket: `avatars`**
- Finalidade: Fotos de perfil de usuários
- Público: Sim
- Acesso: Via upload-avatar API

**Bucket: `documents`**
- Finalidade: Documentos do CRM + eventos de calendário
- Público: Sim
- Estrutura:
  - `{parentFolderId}/{timestamp}_{fileName}` — Documentos
  - `calendar_events/{eventId}.json` — Eventos de calendário
- Acesso: Via SupabaseStorageDrive (service_role key)

### Padrão de Armazenamento
- Nenhum binário persistido no banco PostgreSQL
- SHA-256 hash armazenado para verificação de integridade
- `drive_file_id` armazena o path no Storage
- Versões de documentos mantidas na tabela `document_versions`

---

## 12. ARQUITETURA DE MENSAGERIA

### Fluxo de Mensagens (WhatsApp → CRM)

```
WhatsApp → WAHA → webhook → n8n (WAHA Webhook workflow)
                                    ↓
                          n8n (CRM Chat workflow)
                                    ↓
                          POST /api/v1/communication/...
                                    ↓
                          Supabase (communication_messages)
```

### Fluxo de Chat Web (CRM → WhatsApp)

```
Browser → CRM Frontend → POST /api/v1/communication/...
                                    ↓
                          Supabase (communication_messages)
                                    ↓
                          n8n (trigger) → WAHA → WhatsApp
```

### Máquina de Estados (Communication State Machine)

```
new → identifying → routing → queued → assigned → in_service
                                                      ↓
                                          waiting_customer ↔ waiting_internal
                                                      ↓
                                              transferred → assigned
                                              closed
```

### Buffer de Mensagens
- Tabela `message_buffer` para mensagens pendentes de processamento
- Processamento assíncrono via n8n

---

## 13. ARQUITETURA OCR

### Fluxo de Processamento

```
1. Comprovante (imagem/PDF) → upload para n8n
2. n8n → POST /ocr (OCR Service)
3. OCR Service → Tesseract CLI → texto extraído
4. OCR Service → resposta { text, engine: "tesseract" }
5. n8n → processa resultado → POST /webhook/comprovante (CRM)
6. CRM → armazena em comprovantes + dispara conciliação
```

### OCR Service (server.js)
- **Input:** `POST /ocr` com body `{ base64Image: "data:image/...;base64,..." }`
- **Output:** `{ text: string, engine: "tesseract" }` ou `{ error: string, text: "" }`
- **Health:** `GET /health` → `{ status: "ok" }`
- **Config:** Tesseract PSM 3, idioma português

### Tipos de Processamento (Document Processing)
- `ocr` — Extração de texto
- `classification` — Classificação de documento
- `field_extraction` — Extração de campos específicos
- `comprovante_conference` — Conferência de comprovante
- `alert_generation` — Geração de alertas

---

## 14. ARQUITETURA DE DOCUMENTOS

### Estrutura
```
Document (documents)
  ├── Versions (document_versions) — 1:N, versionado
  │     └── drive_file_id → Supabase Storage
  ├── Processing (document_processing) — 1:N
  ├── Links (document_links) — vínculos com entidades
  ├── Shares (document_shares) — compartilhamentos temporários
  ├── Tags (document_tags) — N:N via document_tag_links
  ├── Folders (document_folders) — hierarquia auto-referencial
  └── Audit Events (document_audit_events) — log de ações
```

### Ciclo de Vida do Documento

```
pending_upload → active ↔ processing → pending_review → active
                                                        → rejected
                  active → archived
                  active → deleted
```

### Upload Flow
```
Cliente → POST /api/v1/documents/{id}/versions
         → {
             driveFileId: "path/no/storage",
             fileName: "documento.pdf",
             mimeType: "application/pdf",
             sizeBytes: 12345,
             sha256: "abc123..."
           }
         → Repositório cria versão + atualiza document
```

### Download Flow
```
GET /api/v1/documents/{id}/versions/{versionId}/download
  → Autenticação (SSR cookie)
  → Busca versão (drive_file_id)
  → SupabaseStorageDrive.download(fileId)
  → Response com arquivo (Content-Type, Content-Disposition)
```

---

## 15. ARQUITETURA DE AGENDAMENTO

### Estrutura
```
Appointment Types (appointment_types)
  ├── code, name, duration_minutes
  └── is_active

Appointments (appointments)
  ├── customer_id (opcional)
  ├── appointment_type_id (FK)
  ├── starts_at, ends_at (ck: ends_at > starts_at)
  ├── status (scheduled → confirmed → in_progress → completed)
  │                                    └→ cancelled / no_show
  ├── google_event_id (para futura sincronia Google Calendar)
  └── availability_rules (weekday, horas, max)

Appointment Events (appointment_events)
  └── Log de eventos do agendamento
```

### Availability Rules
- Por dia da semana (0-6)
- Horário de início e fim
- Máximo de agendamentos por dia (default: 10)
- Unique index: impedir sobreposição de horários

### Calendar Integration
- `CalendarPort` interface para futura integração com Google Calendar
- Adapter atual: `DbCalendarAdapter` (JSON em Storage)
- Eventos armazenados em `documents/calendar_events/{id}.json`

---

## 16. ARQUITETURA FINANCEIRA

### Conciliação (Scoring Engine)

```
Importação (importacoes)
     │
     ▼
Payment Receipts (payment_receipts) ←── OCR Comprovantes
Bank Transactions (bank_transactions)
     │
     ▼
Reconciliation Runs (reconciliation_runs)
     │
     ▼
Reconciliation Matches (reconciliation_matches)
  ├── exact (score 100%)
  ├── probable (score 50-99%)
  ├── divergent (score < 50%)
  ├── no_match (score 0%)
  └── pending_review

         │
         ▼
Conciliacoes (resultados finais)
  ├── CONCILIADO_EXATO
  ├── CONCILIADO_DOCUMENTO
  ├── AGUARDANDO_DOCUMENTO
  ├── PENDENTE_SEM_CORRESPONDENCIA
  ├── DIVERGENCIA_VALOR / DATA / VALOR_DATA
  ├── AMBIGUO_MULTIPLOS_CANDIDATOS
  ├── DUPLICADO
  ├── DADOS_INSUFICIENTES
  └── PENDENTE_CONFERENCIA
```

### Scoring Engine
- Localizado em: `src/modules/reconciliation/scoring.ts`
- Testes unitários: 15 testes
- Matching por: valor, data, documento, nome do pagador
- Logs de execução em `conciliacao_logs`

---

## 17. ARQUITETURA DE AUDITORIA

### Tabelas de Auditoria

| Tabela | Eventos Registrados |
|--------|-------------------|
| `document_audit_events` | download, create, update, delete, archive, restore, share |
| `employee_audit_events` | create, update, disable, session_revoke, permission_change |
| `communication_events` | message_sent, conversation_assigned, transferred, closed |
| `appointment_events` | created, cancelled, status_change |
| `customer_status_history` | customer status changes |
| `conciliacao_logs` | reconciliation execution steps |

### Padrão de Auditoria
- Todas as tabelas de auditoria possuem: `id`, `event_type`, `payload (JSONB)`, `created_at`
- Eventos de documento incluem: `document_id`, `document_version_id`, `actor_employee_id`
- RLS policies restringem SELECT a cargos específicos para tabelas de auditoria

---

## 18. REGRAS IMUTÁVEIS

1. **Autenticação obrigatória:** Todo endpoint API requer sessão via cookie SSR
2. **RLS sempre ativo:** Nenhuma tabela pode ser desprotegida
3. **Nenhum binário no banco:** SHA-256 + Storage, nunca BLOB no PostgreSQL
4. **Service Role Key exclusiva server-side:** Nunca exposta ao client
5. **Versionamento obrigatório:** Todo documento tem versões rastreáveis
6. **Idempotência:** Mensagens e conciliações usam chaves de idempotência
7. **Ports/Adapters:** Integrações externas sempre via interfaces (DrivePort, CalendarPort)
8. **Soft delete:** Nenhum registro crítico é deletado fisicamente (archived_at, deleted_at)
9. **Histórico imutável:** Tabelas de auditoria são append-only
10. **Criptografia em trânsito:** SSL obrigatório em produção

---

## 19. RESTRIÇÕES ARQUITETURAIS

1. **Node.js 20:** CRM roda em Node.js 20 Alpine — não há suporte nativo a WebSocket
2. **Supabase Cloud:** Banco remoto (não local) — latência de ~40ms
3. **SQLite (n8n):** n8n usa SQLite — sem replicação, sem concorrência
4. **WAHA WebJS:** Sessão WhatsApp baseada em Chrome/Puppeteer — requer QR scan manual
5. **ngrok:** Webhook URL temporária via ngrok — não própria para produção
6. **Sem reverse proxy:** Portas expostas diretamente (3001, 5678, 3002, 3000)
7. **Dev mode:** CRM roda em `npm run dev` — sem otimizações de produção
8. **CRITICAL não resolvidos:** Google Drive e Calendar não implementados com API oficial

---

## 20. DECISÕES CONSOLIDADAS

| ID | Decisão | Data | Referência |
|----|---------|------|------------|
| D-001 | Supabase como BaaS principal | 2026-07-17 | RC-000/Governance |
| D-002 | Arquitetura Clean Architecture (DDD) | 2026-07-17 | RC-000 |
| D-003 | Next.js 16 + React 19 como framework web | 2026-07-17 | RC-000 |
| D-004 | Docker Compose para orquestração local | 2026-07-17 | RC-000 |
| D-005 | n8n como engine de automação/integrações | 2026-07-17 | RC-002 |
| D-006 | Tesseract OCR para extração de comprovantes | 2026-07-17 | RC-002 |
| D-007 | WAHA como gateway WhatsApp | 2026-07-17 | RC-002 |
| D-008 | Supabase Storage como storage de documentos (substitui Google Drive) | 2026-07-24 | INTEGRACOES_REPORT |
| D-009 | DbCalendarAdapter como CalendarPort (Storage-backed) | 2026-07-24 | INTEGRACOES_REPORT |
| D-010 | role_permissions seedado com 48 registros | 2026-07-24 | CORRECOES_RC |
| D-011 | Workflow Agente_Agendamento reativado | 2026-07-24 | CORRECOES_RC |
| D-012 | Go Live para RC-003 REPROVADO (2 CRITICAL) | 2026-07-24 | GO_NOGO_FINAL |

---

## 21. PADRÕES OBRIGATÓRIOS

### Código
- **Linguagem:** TypeScript estrito (`strict: true` em tsconfig)
- **Path alias:** `@/` → `./src/*`
- **Módulos:** Clean Architecture (application/domain/infrastructure/api)
- **APIs:** Next.js App Router (`src/app/api/v1/`)
- **Testes:** Vitest (unit), Playwright (e2e)
- **Lint:** ESLint 9

### Banco
- **ID:** UUID v4 (`gen_random_uuid()`)
- **Timestamps:** `created_at`, `updated_at` (timestamptz)
- **Soft delete:** `archived_at` / `deleted_at` (timestamptz)
- **RLS:** Toda tabela com `enable row level security`
- **FK:** Sempre indexadas e com `on delete` adequado

### API
- **Prefix:** `/api/v1/` para versão estável
- **Respostas:** `{ data: ... }` ou `{ code, message }` para erros
- **Métodos:** GET (leitura), POST (criação), PATCH (atualização parcial), DELETE (remoção)
- **Autenticação:** Cookie SSR para web, Bearer JWT para REST direta

### Segurança
- **Chaves:** Variáveis de ambiente (.env.local / .env)
- **Secrets:** `*.env.local` no .gitignore
- **CSP:** Content Security Policy no middleware
- **Headers:** X-Content-Type-Options, X-Frame-Options, Referrer-Policy

---

## 22. CONVENÇÕES

### Nomenclatura
- **Tabelas:** `snake_case` no plural (`customers`, `appointment_types`)
- **Colunas:** `snake_case` (`created_at`, `full_name`)
- **Tipos enum:** `snake_case` prefixados pelo módulo (`customer_status`, `appointment_status`)
- **Código TypeScript:** `camelCase` para variáveis, `PascalCase` para classes
- **Arquivos:** `kebab-case.ts` (`supabase-repository.ts`, `drive-port.ts`)
- **APIs:** Rotas RESTful no plural (`/api/v1/customers/{id}/contacts`)

### Commits
- **Formato:** `tipo(escopo): descrição`
- **Tipos:** feat, fix, refactor, perf, docs, test, build, chore

### Documentação
- **ID:** `DOC-{sequencial}` (nunca reutilizar)
- **Versão:** `MAJOR.MINOR.REVISION`
- **Status:** DRAFT → REVIEW → APPROVED → SUPERSEDED → ARCHIVED

---

## 23. DEPENDÊNCIAS

### Internas (Docker)
| Serviço | Depende de | Tipo |
|---------|-----------|------|
| CRM | n8n | service_started |

### Externas (Cloud/SaaS)
| Serviço | Dependência | Função |
|---------|------------|--------|
| Supabase | PostgreSQL, Auth, Storage, PostgREST | Backend completo |
| n8n | Google Drive OAuth2 | Documentos (futuro) |
| n8n | Google Calendar OAuth2 | Agenda (futuro) |
| n8n | Google Gemini API | IA do chat |
| n8n | Supabase API (service_role) | Acesso ao banco |
| n8n | Telegram Bot | Notificações |
| WAHA | WhatsApp Web | Mensageria |

### Pacotes NPM (23 dependências)
Destaques: `next@16.2.10`, `react@19.2.4`, `@supabase/supabase-js@2.110.7`,
`@supabase/ssr@0.12.3`, `pg@8.22.0`, `xlsx@0.18.5`

---

## 24. RISCOS CONHECIDOS

| Risco | Probabilidade | Impacto | Mitigação |
|-------|--------------|---------|-----------|
| WAHA não conectado (SCAN_QR_CODE) | Alta | Alto — sem WhatsApp | Escanear QR code manualmente |
| ngrok URL para webhooks n8n | Alta | Alto — URL pública temporária | Configurar domínio fixo + SSL |
| npm run dev em produção | Alta | Alto — sem otimizações | Executar `next build && next start` |
| Service role key em .env.local | Baixa | Médio — exposição local | Rotacionar antes de produção |
| n8n API key em .env.local | Baixa | Médio — exposição local | Rotacionar antes de produção |
| Sem reverse proxy | Média | Alto — portas expostas | Adicionar nginx/Caddy/Traefik |
| Sem monitoramento | Alta | Alto — cegueira operacional | Implementar Prometheus/Grafana |
| Drive/Calendar sem API oficial | Alta | Médio — sem sincronia nativa | Implementar quando houver credenciais |
| SQLite (n8n) sem replicação | Média | Médio — perda de dados | Backup periódico do database.sqlite |

---

## 25. ROADMAP ARQUITETURAL

### Fase Atual: RC-003 (Piloto) — ⏸️ BLOQUEADO

### Pendências para GO LIVE:

**Imediatas (CRITICAL):**
1. Implementar adapter Google Drive API (googleapis) ou manter Supabase Storage como oficial
2. Implementar adapter Google Calendar API ou manter DbCalendarAdapter como oficial

**Alta Prioridade:**
3. Conectar WAHA (escanear QR code)
4. Executar piloto com usuários reais
5. Configurar domínio + SSL
6. Implementar docker-compose.prod.yml

**Média Prioridade:**
7. Configurar monitoramento (Prometheus/Grafana)
8. Rotacionar service_role key e n8n API key
9. Documentar e testar rollback

**Baixa Prioridade:**
10. Migrar documentação para RC/RC-000 a RC/RC-005
11. Criar tabelas integration_logs conforme documentado

### Visão Futura
- Google Drive e Calendar com API oficial via n8n OAuth2
- Aplicativo mobile (React Native)
- Chat em tempo real com WebSocket (Node.js 22+)
- BI externo (Metabase/Superset)
- CI/CD com GitHub Actions
- Deploy em cloud (AWS/GCP)

---

## 26. GLOSSÁRIO

| Termo | Definição |
|-------|-----------|
| CRM | Customer Relationship Management |
| RC | Release Candidate — fase do ciclo de release |
| UAT | User Acceptance Testing — testes de aceitação |
| RLS | Row Level Security — segurança em nível de linha no PostgreSQL |
| RBAC | Role-Based Access Control — controle de acesso baseado em funções |
| SSR | Server-Side Rendering — renderização no servidor |
| JWT | JSON Web Token — token de autenticação |
| PostgREST | REST API automática para PostgreSQL |
| WAHA | WhatsApp API — gateway para WhatsApp Business |
| n8n | Workflow automation engine |
| Tesseract | OCR engine open-source |
| PSM | Page Segmentation Mode — modo de segmentação do Tesseract |
| DrivePort | Interface para operações de armazenamento de arquivos |
| CalendarPort | Interface para operações de calendário |
| Supabase Storage | Serviço de armazenamento de objetos do Supabase |
| Clean Architecture | Padrão arquitetural com camadas isoladas |
| DDD | Domain-Driven Design — design orientado a domínio |
| Scoring Engine | Motor de pontuação para matching de conciliação |
| Idempotência | Propriedade de uma operação poder ser executada múltiplas vezes sem efeitos colaterais |

---

## 27. REFERÊNCIAS CRUZADAS

### Documentos Internos
| Documento | Localização | Relação |
|-----------|-------------|---------|
| Governance Charter | RC-000/01_GOVERNANCE/DOC-0001_GOVERNANCE_CHARTER.md | Fundamento legal |
| RC-001 Report | RC-001/RC001_RELATORIO_FINAL.md | Homologação UAT |
| RC-002 Report | RC-002/RC002_RELATORIO_FINAL.md | Validação de integrações |
| RC-002 Integration Master | RC-002/INTEGRATION_MASTER.md | Status das integrações |
| Google Drive Spec | RC-002/GOOGLE_DRIVE.md | Requisitos DrivePort |
| Google Calendar Spec | RC-002/GOOGLE_CALENDAR.md | Requisitos CalendarPort |
| n8n Spec | RC-002/N8N.md | Requisitos n8n |
| WAHA Spec | RC-002/WAHA.md | Requisitos WhatsApp |
| OCR Spec | RC-002/OCR.md | Requisitos OCR |
| Supabase Spec | RC-002/SUPABASE.md | Requisitos Supabase |
| Audit Report | AUDITORIA_RC.md | Auditoria (62% conformidade) |
| Corrections Report | CORRECOES_RC.md | Correções aplicadas |
| Homologation Report | HOMOLOGACAO_FINAL.md | Homologação (96.4% PASS) |
| Integrations Report | INTEGRACOES_REPORT.md | Integrações implementadas |
| Go Live Report | GO_LIVE_REPORT.md | Go Live REPROVADO |
| Go/No-Go Final | GO_NOGO_FINAL.md | Decisão final NO GO |

### Migrations
| Migration | Arquivo | Conteúdo |
|-----------|---------|----------|
| 00001 | `supabase/migrations/00001_initial.sql` | initial + profiles + auth trigger |
| 00002 | `supabase/migrations/00002_add_cargo_to_profiles.sql` | cargo column + funcionarios migration |
| 00003 | `supabase/migrations/00003_add_comprovantes_agentes_config.sql` | comprovantes, message_buffer, agentes_config |
| 00004 | `supabase/migrations/00004_create_importacoes.sql` | importacoes table |
| 00005 | `supabase/migrations/00005_add_observacao_to_importacoes.sql` | observacao column |
| 00006 | `supabase/migrations/00006_create_conciliacoes.sql` | conciliacoes table |
| 00007 | `supabase/migrations/00007_create_conciliacao_logs.sql` | conciliacao_logs table |
| 00008 | `supabase/migrations/00008_conciliacao_archecture_refactor.sql` | schema refactor + motor_version |
| 00009 | `supabase/migrations/00009_create_rpc_get_conciliacao_status_counts.sql` | RPC function |
| 00010 | `supabase/migrations/00010_communication_core.sql` | comunicação completa (7 enums, 9 tabelas) |
| 00011 | `supabase/migrations/00011_customer_core.sql` | cliente completo (12 tabelas) |
| 00012 | `supabase/migrations/00012_employee_core.sql` | funcionário + RBAC (14 tabelas) |
| 00013 | `supabase/migrations/00013_documents_core.sql` | documentos completo (9 tabelas) |
| 00014 | `supabase/migrations/00014_scheduling_core.sql` | agendamento (4 tabelas) |
| 00015 | `supabase/migrations/00015_reconciliation_core.sql` | reconciliação (4 tabelas) |
| 00016 | `supabase/migrations/00016_analytics_core.sql` | analytics (3 tabelas) |
| 00017 | `supabase/migrations/00017_seed_role_permissions.sql` | seed role_permissions (48 registros) |

### Código Fonte
| Componente | Localização | Linhas |
|------------|-------------|--------|
| API Routes | `src/app/api/` | 72 endpoints |
| Components | `src/components/` | ~30 componentes React |
| Module: documents | `src/modules/documents/` | DrivePort + Storage + Repository |
| Module: communication | `src/modules/communication/` | State machine + Queue + Messages |
| Module: customer | `src/modules/customer/` | CRUD + Documents + Integration |
| Module: employee | `src/modules/employee/` | RBAC + Sessions + Audit |
| Module: scheduling | `src/modules/scheduling/` | Appointments + CalendarPort |
| Module: reconciliation | `src/modules/reconciliation/` | Scoring + Matches |
| Module: analytics | `src/modules/analytics/` | Metrics + Rankings |
| Infrastructure | `infrastructure/docker-compose.yml` | 4 serviços |
| OCR Service | `infrastructure/ocr-service/server.js` | Express + Tesseract |

---

*Fim do documento ARCHITECTURE_BASELINE v1.0.0*
*Este documento congela a arquitetura do projeto KLAWS CRM.*
*Nenhuma decisão arquitetural poderá ser alterada sem atualização formal do RC Framework.*
