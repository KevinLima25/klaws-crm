# SEGURANÇA
**Documento:** DOC-0012
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. OBJETIVO

Documentar a arquitetura de segurança do KLAWS CRM, abrangendo autenticação, autorização, gerenciamento de secrets e postura de segurança atual.

## 2. AUTENTICAÇÃO

### 2.1 Fluxo de Autenticação (Supabase Auth + SSR Cookies)

O KLAWS CRM utiliza Supabase Auth como provedor de identidade. O fluxo completo:

1. Usuário acessa `/login` e submete email + senha via formulário
2. Next.js server action chama `supabase.auth.signInWithPassword()` do lado servidor
3. Supabase Auth valida credenciais e retorna JWT (access_token + refresh_token)
4. O middleware `@supabase/ssr` cria um cookie de sessão HTTP-only
5. O cookie é usado para todas as requisições subsequentes (SSR)
6. `createClient()` extrai o token do cookie e o anexa às requisições PostgREST
7. Refresh automático via `refreshSession()` quando o token expira

### 2.2 Camadas de Token

| Token | Localização | Uso | Expiração |
|-------|-------------|-----|-----------|
| Access Token (JWT) | Cookie SSR ou header | Autenticação PostgREST | 1 hora |
| Refresh Token | Cookie SSR | Renovação do access token | 30 dias |
| Service Role Key | Server-side (.env.local) | Bypass de RLS (admin) | Permanente (rotacionável) |
| Anon Key (pública) | NEXT_PUBLIC_* | Identificação do cliente | Permanente |

### 2.3 Autenticação para REST Direto (n8n, scripts)

Para requisições via REST direto (n8n, scripts de homologação), utiliza-se:

```
POST https://{project}.supabase.co/auth/v1/token
Content-Type: application/json
{
  "email": "user@klaws.com.br",
  "password": "***",
  "gotrue_meta_security": {}
}
```

Resposta contém `access_token` (JWT) usado como `Authorization: Bearer <token>`.

## 3. AUTORIZAÇÃO (3 CAMADAS)

### 3.1 Camada 1: Row Level Security (RLS) — Banco de Dados

Todas as tabelas públicas possuem RLS habilitado. Policies definidas por migration:

```sql
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);
```

**Política padrão:** Usuários autenticados veem apenas seus próprios registros. Usuários anônimos (anon role) recebem array vazio (RLS filtra tudo).

### 3.2 Camada 2: Application Auth — Código da Aplicação

Validações adicionais no código da aplicação:

- **Verificação de cargo:** `auth.getUser()` + consulta a `employee_auth_links` + `employee_sessions`
- **Autorização por permissão:** Serviço `SupabaseAuthorizationService` em `src/modules/communication/application/auth.ts` verifica permissões antes de operações
- **Auditoria:** Eventos registrados em `employee_audit_events` para ações sensíveis

### 3.3 Camada 3: API Middleware — API Routes

Middlewares e guards nas API routes:

- **Cookie SSR:** `createClient()` valida sessão via cookie
- **Bearer JWT:** Header `Authorization` validado contra Supabase Auth
- **Service Role:** Uso restrito a endpoints internos (`/api/v1/internal/`)

## 4. RBAC (ROLE-BASED ACCESS CONTROL)

### 4.1 Roles (12)

| Role ID | Código | Nome |
|---------|--------|------|
| 54828b8a... | super_admin | SUPER ADMIN |
| 6f75431c... | gerente | GERENTE |
| b6de2c51... | assistente | ASSISTENTE |
| ad1caba3... | assistente_financeiro | ASSISTENTE FINANCEIRO |
| bd52b3c5... | analista | ANALISTA |
| 6f4d8553... | coordenador | COORDENADOR |
| c0d29bda... | supervisor | SUPERVISOR |
| 7fec27be... | operador | OPERADOR |
| caf377c5... | estagiario | ESTAGIÁRIO |
| cad269c2... | consultor | CONSULTOR |
| bff4281e... | suporte | SUPORTE |
| a1b2c3d4... | uat_role | UAT ROLE |

### 4.2 Permissions (16)

| Permission ID | Código | Descrição |
|---------------|--------|-----------|
| 0c9c4a52... | employee.create | Criar funcionários |
| 16bf1ce4... | employee.read | Ler funcionários |
| 6aa9bf80... | employee.update | Atualizar funcionários |
| 88af5a8f... | employee.delete | Remover funcionários |
| dc5f8bad... | customer.create | Criar clientes |
| bc0ad023... | customer.read | Ler clientes |
| 966c5465... | customer.update | Atualizar clientes |
| 04908d31... | customer.delete | Remover clientes |
| 29d0bc51... | communication.read | Ler mensagens |
| de38feb8... | communication.write | Enviar mensagens |
| 404c6cb0... | communication.manage | Gerenciar comunicação |
| 55649c38... | reports.view | Ver relatórios |
| cc504be4... | documents.read | Ler documentos |
| cfef3141... | documents.write | Enviar documentos |
| 7c5db713... | documents.manage | Gerenciar documentos |
| ecf7c811... | admin.access | Acesso administrativo |

### 4.3 Mapeamentos (48 role_permission registros)

- **super_admin:** Todas as 16 permissions
- **gerente:** 8 permissions (employee.read, communication.*, customer.*)
- **assistente:** 2 permissions (documents.read, admin.access)
- **assistente_financeiro:** 2 permissions (documents.read, admin.access)
- **analista:** 5 permissions (customer.read, communication.read, documents.*)
- **coordenador:** 3 permissions (documents.*)
- **supervisor:** 3 permissions (documents.*)
- **operador:** 3 permissions (customer.read, documents.read, communication.read)
- **consultor:** 3 permissions (customer.read, communication.read, documents.read)
- **suporte:** 3 permissions (customer.read, documents.read, communication.read)

## 5. RLS POLICIES

As políticas RLS seguem o padrão:

```sql
-- Autenticados podem SELECT
CREATE POLICY "authenticated_select"
  ON public.<tabela> FOR SELECT
  USING (auth.role() = 'authenticated');

-- Apenas próprio usuário
CREATE POLICY "own_data"
  ON public.<tabela> FOR ALL
  USING (auth.uid() = user_id);
```

Para tabelas de customers, employees e appointments, políticas adicionais baseadas em cargo permitem acesso a registros completos para SUPER ADMIN e GERENTE.

## 6. SECRET MANAGEMENT

### 6.1 Localização Atual

| Secret | Localização | Risco |
|--------|-------------|-------|
| SUPABASE_SERVICE_ROLE_KEY | `crm/.env.local` | Médio — gitignorado, mas exposto localmente |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | `crm/.env.local` | Baixo — chave pública por design |
| N8N_ENCRYPTION_KEY | `infrastructure/.env` | Médio — usado para criptografia n8n |
| WAHA_API_KEY | `infrastructure/.env` | Médio — acesso à API WAHA |
| N8N_API_KEY | `crm/.env.local` | Médio — acesso à API n8n |

### 6.2 Política de Secrets

- `*.env.local` está no `.gitignore` — **NÃO commitado**
- `infrastructure/.env` está no `.gitignore` — **NÃO commitado**
- Service role key deve ser usada **APENAS server-side** (nunca no browser)
- Anon key é pública por design do Supabase (RLS protege os dados)
- Histórico Git foi reescrito via `git filter-repo` para remover secrets comprometidos

### 6.3 Ações Necessárias (Known Issues)

- **Rotacionar service_role key:** Gerar nova chave no Supabase Dashboard > Settings > API
- **Rotacionar n8n API key:** Gerar nova chave no n8n Settings > API
- **Rotacionar WAHA_API_KEY:** Gerar nova chave no docker-compose

## 7. SECURITY HEADERS

Atualmente a aplicação **NÃO possui** headers de segurança configurados no Next.js. Headers recomendados:

| Header | Valor | Status |
|--------|-------|--------|
| Content-Security-Policy | `default-src 'self'` | ❌ Não configurado |
| X-Frame-Options | `DENY` | ❌ Não configurado |
| X-Content-Type-Options | `nosniff` | ❌ Não configurado |
| Strict-Transport-Security | `max-age=31536000` | ❌ Não configurado (sem SSL) |
| Referrer-Policy | `strict-origin-when-cross-origin` | ❌ Não configurado |
| Permissions-Policy | `geolocation=(), microphone=(), camera=()` | ❌ Não configurado |

## 8. KNOWN SECURITY ISSUES

### 8.1 CRITICAL
Nenhum.

### 8.2 HIGH
| ID | Descrição | Impacto |
|----|-----------|---------|
| SEC-004 | WAHA Dashboard credentials versionadas no docker-compose.yml | Acesso à dashboard WhatsApp |
| SEC-005 | N8N_ENCRYPTION_KEY exposta em infrastructure/.env versionado | Quebra de criptografia do n8n |

### 8.3 MEDIUM
| ID | Descrição | Status |
|----|-----------|--------|
| SEC-001 | Anon key permite SELECT em todas as tabelas (RLS não restringe anon) | Conforme design — anon vê array vazio |
| SEC-002 | Service role key em .env.local | Não commitado (gitignorado) |
| SEC-003 | n8n API key em .env.local | Não commitado (gitignorado) |

### 8.4 Infraestrutura
- **Nenhum certificado SSL** configurado — tráfego HTTP puro
- **Nenhum domínio** configurado
- **Nenhuma VPN** ou rede isolada para serviços internos
- **Secrets em docker-compose.yml** em texto puro (WAHA_API_KEY, N8N_ENCRYPTION_KEY)
