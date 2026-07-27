# PADRÃO DE CÓDIGO — SEGURANÇA

**Documento ID:** DOC-0086
**Nome:** SECURITY_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o padrão de segurança no código do KLAWS CRM.

---

## AUTENTICAÇÃO

```typescript
// API Route — sempre verificar autenticação
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return apiError("UNAUTHORIZED", "Não autenticado", 401)
  }
  // ...
}
```

## AUTORIZAÇÃO (APPLICATION LAYER)

```typescript
import { extractDocumentActorContext } from "@/modules/documents/application/auth"

// Extrair contexto do funcionário autenticado
const actor = await extractDocumentActorContext(supabase)
// actor.employeeId, actor.cargo, actor.email

// Verificar permissão específica
const auth = new DocumentAuthorizationService(supabase)
await auth.assertMayCreateDocument(actor.employeeId)
```

## RLS (DATABASE LAYER)

```sql
-- Toda tabela deve ter RLS
alter table public.customers enable row level security;

-- Policy padrão para leitura
create policy "customers_select" on public.customers for select
  using (auth.role() = 'authenticated');

-- Policy para escrita com cargo
create policy "customers_insert" on public.customers for insert
  with check (
    auth.role() = 'authenticated'
    and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])
  );
```

## VALIDAÇÃO DE ENTRADA

```typescript
// Validar antes de usar
const body = await request.json()
if (!body.email || !body.password) {
  return apiError("VALIDATION_ERROR", "Campos obrigatórios", 400)
}
```

## CHAVES E SECRETS

```typescript
// ❌ Proibido: hardcoded
const KEY = "sb_secret_abc123"

// ✅ Correto: variável de ambiente
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
```

## ANTI-PADRÕES

```typescript
// ❌ Proibido: SQL injection
await supabase.rpc("exec_sql", { query: `SELECT * FROM ${userInput}` })

// ❌ Proibido: Expor service_role ao client
const admin = createClient(url, serviceRoleKey) // no client-side

// ❌ Proibido: RLS desabilitado
alter table public.customers disable row level security;
```

---

## REFERÊNCIAS

- DOC-0012_SECURITY.md
- DOC-0048_SECURITY.md
- DOC-0080_SECURITY_CONVENTIONS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
