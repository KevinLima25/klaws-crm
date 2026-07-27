# TECHNICAL RULES
**Documento:** DOC-0005
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. ARCHITECTURE DECISIONS

### 1.1 Next.js App Router

- Toda a aplicação utiliza o App Router do Next.js 16.
- React Server Components (RSC) por padrão. Componentes interativos usam a diretiva `use client`.
- API Routes em `src/app/api/` seguem o padrão Next.js Route Handlers.
- Pages em `src/app/` com layouts aninhados e loading states.
- Server Actions não devem ser utilizadas. Toda mutação passa por API Routes.

### 1.2 Supabase SSR Authentication

- Autenticação gerenciada exclusivamente pelo Supabase SSR (`@supabase/ssr`).
- Cookies são o mecanismo de transporte de sessão. Tokens JWT armazenados em HTTP-only cookies.
- O cliente Supabase é criado com `createServerClient()` para operações server-side.
- O cliente Supabase é criado com `createBrowserClient()` para operações client-side.
- Rota `/auth/callback` para tratamento do fluxo OAuth.
- Rota `/login` para autenticação com email/senha.
- Middleware em `src/middleware.ts` (se existir) para proteção de rotas.
- Refresh de sessão automático via cookie rotation.

### 1.3 Clean Architecture com Ports and Adapters

- A aplicação segue Clean Architecture em 4 camadas por módulo:
  1. **Domain**: Entidades, regras de negócio, value objects. Sem dependências externas.
  2. **Application**: Casos de uso, portas (interfaces de repositório), DTOs.
  3. **Infrastructure**: Implementações concretas de portas (Supabase, APIs externas).
  4. **API/Presentation**: Route handlers, HTTP adapters, validação.

### 1.4 7 Módulos da Arquitetura

| Módulo | Diretório | Rotas | Tabelas |
|--------|-----------|-------|---------|
| Communication | `src/modules/communication/` | 6 | 9 |
| Customer | `src/modules/customer/` | 8 | 9 |
| Employee | `src/modules/employee/` | 10 | 10 |
| Documents | `src/modules/` | 16 | 9 |
| Scheduling | `src/modules/` | 3 | 4 |
| Reconciliation | `src/modules/` | 2 | 4 |
| Analytics | `src/modules/` | 2 | 3 |

## 2. DATABASE RULES

### 2.1 Row Level Security (RLS)

- Toda tabela pública possui RLS habilitado.
- Nenhuma tabela deve ser criada sem `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`.
- Políticas seguem o padrão de nomenclatura: `{tabela}_{operacao}`.
- A função `communication_has_cargo()` é a base da autorização RLS.
- Políticas concedem SELECT a todos os autenticados, mas restringem INSERT/UPDATE/DELETE por cargo.
- A service_role key (usada em API routes server-side) bypassa RLS.
- RLS é a primeira camada de segurança. A camada de aplicação (API routes) adiciona validação complementar.

### 2.2 Service Role Key Server-Side Only

- `SUPABASE_SERVICE_ROLE_KEY` nunca deve ser exposta ao cliente.
- Uso exclusivo em API routes Next.js (server-side).
- Cliente (browser) usa apenas `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- A service_role key permite bypass de RLS para operações administrativas.
- Todas as chamadas internas (n8n -> Supabase) usam service_role key.

### 2.3 No Binary Blobs in Database

- Arquivos binários (imagens, PDFs, documentos) nunca são armazenados no PostgreSQL.
- Apenas metadados: sha256, mime_type, size_bytes, drive_file_id.
- Storage real: Supabase Storage buckets.
- A tabela `message_buffer` é exceção (mantém file_data BYTEA para compatibilidade reversa com n8n).

## 3. API RULES

### 3.1 Versionamento

- Todas as APIs públicas em `/api/v1/`.
- APIs legadas (anteriores ao RC-000) permanecem em `/api/` sem versão.
- Novos endpoints devem obrigatoriamente usar `/api/v1/`.
- Resposta de versão em `GET /api/v1/version`.

### 3.2 Padrão de Resposta

- Sucesso: `{ data: <payload> }` com status HTTP apropriado.
- Erro: `{ error: { code: <string>, message: <string>, details: <any> } }` com status HTTP apropriado.
- Códigos de erro em UPPER_SNAKE_CASE (e.g., NOT_FOUND, VALIDATION_ERROR, INVALID_STATE_TRANSITION).
- Funções helper: `apiOk()` e `apiError()` em `src/modules/communication/api/http.ts`.

### 3.3 Autenticação em API Routes

- API routes públicas usam o cliente Supabase SSR para obter a sessão.
- API routes internas (prefixo `/api/v1/internal/`) usam service_role key.
- Validação de sessão no início de cada handler.
- Idempotência garantida via chaves de idempotência em endpoints de mutação.

## 4. INFRASTRUCTURE RULES

### 4.1 Docker Compose

- Todos os serviços orquestrados em `C:\KLAWS\infrastructure\docker-compose.yml`.
- Rede bridge: `klaws_infra`. Todos os containers se comunicam por nome do serviço.
- 4 serviços: crm (3001), n8n (5678), ocr-service (3002), waha (3000).
- Container CRM depende de n8n (depends_on).
- Healthchecks configurados para todos os 4 serviços.

### 4.2 n8n Workflows

- Workflows são gerenciados via API do n8n.
- Scripts de deploy em `C:\KLAWS\*.js` (sprint*.js).
- Webhook toggle necessário após restart: `node toggle_webhook.js` (deactivate + activate).
- Workflow CRM Chat (WFCRM001chat01) é o Master Router.
- Workflow Agente Comprovante (WFCRM001comp01) processa OCR.
- Code nodes usam `this.helpers.httpRequest()` (bypass do bug do HTTP Request node).

### 4.3 WAHA WhatsApp API

- Container waha baseado em `devlikeapro/waha`.
- API Key configurada via variável de ambiente.
- Webhook configurado: `WHATSAPP_HOOK_URL=http://host.docker.internal:5678/webhook/waha`.
- Sessões persistidas em `./waha/sessions/`.
- Mídia persistida em `./waha/media/`.
- QR code não escaneado (RC-003 bloqueado).

### 4.4 OCR Service

- Microserviço HTTP baseado em Alpine + Node.js + Tesseract.
- Endpoint POST `/ocr` recebe binário e retorna texto extraído.
- Endpoint GET `/health` para healthcheck.
- Container: `ocr-service` na porta 3002.
- Graceful error handling: OCR indisponível retorna `erro_conexao`.

## 5. SECURITY RULES

### 5.1 RBAC

- 11 roles, 16 permissions, 54 role_permission mappings.
- Permissões efetivas calculadas em `src/modules/employee/security/effective-permissions.ts`.
- Super Admin (role técnica) tem todas as permissões.
- Roles não técnicas são gerenciadas via interface admin.

### 5.2 Secrets Management

- Secrets em variáveis de ambiente (`crm/.env.local`).
- Docker compose referencia variáveis do arquivo `.env` em `infrastructure/`.
- Git: secrets removidos do histórico via `git filter-repo`.
- `.env.example` contém apenas placeholders.
- Chaves comprometidas devem ser revogadas no dashboard Supabase.

### 5.3 SSL/TLS

- Todos os serviços em HTTP puro (sem SSL). Apenas ngrok fornece HTTPS para webhook externo.
- Sem reverse proxy configurado (planejado para INFRA 3.4).
- Em produção, um proxy reverso (nginx/traefik) deve ser adicionado.
