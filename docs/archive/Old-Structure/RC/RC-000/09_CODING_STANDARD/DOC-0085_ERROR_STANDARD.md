# PADRÃO DE CÓDIGO — TRATAMENTO DE ERROS

**Documento ID:** DOC-0085
**Nome:** ERROR_HANDLING_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o padrão de tratamento de erros no KLAWS CRM.

---

## API ROUTE

```typescript
export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from("customers").select("*")
    if (error) throw error
    return apiOk(data)
  } catch (err: any) {
    // Erros conhecidos
    if (err.message?.includes("PGRST116")) {
      return apiError("NOT_FOUND", "Recurso não encontrado", 404)
    }
    // Erro genérico
    console.error("[customers]", err)
    return apiError("INTERNAL_ERROR", err.message, 500)
  }
}
```

## CLEAN ARCHITECTURE (USE CASES)

```typescript
export class CreateDocument {
  async execute(employeeId: string, input: Input) {
    await this.auth.assertMayCreateDocument(employeeId)
    
    const doc = await this.repository.create(input)
    if (!doc) throw new Error("CREATE_FAILED")
    
    return doc
  }
}
```

## DOMAIN RULES

```typescript
// Regras de negócio lançam erros específicos
export function assertValidSha256(hash: string) {
  if (!/^[a-f0-9]{64}$/.test(hash)) {
    throw new Error("INVALID_SHA256")
  }
}
```

## CÓDIGOS DE ERRO PADRONIZADOS

| Código | HTTP | Uso |
|--------|------|-----|
| VALIDATION_ERROR | 400 | Dados inválidos |
| UNAUTHORIZED | 401 | Não autenticado |
| FORBIDDEN | 403 | Sem permissão |
| NOT_FOUND | 404 | Recurso não existe |
| CONFLICT | 409 | Duplicidade |
| INTERNAL_ERROR | 500 | Erro interno |

## ERROS SUPABASE

```typescript
const { data, error } = await supabase.from("tabela").select("*")
if (error) {
  if (error.code === "PGRST116") return null // Not found
  if (error.code === "42501") throw new Error("FORBIDDEN")
  throw error
}
```

## ANTI-PADRÕES

```typescript
// ❌ Proibido: Erro sem log
catch (err) { return apiError("ERROR", "deu erro", 500) }

// ❌ Proibido: Stack trace exposto
return apiError("ERROR", err.stack, 500)

// ✅ Correto
catch (err: any) {
  console.error("[modulo]", err.message)
  return apiError("ERROR", err.message, 500)
}
```

---

## REFERÊNCIAS

- DOC-0046_ERROR_HANDLING.md
- `src/modules/*/api/http.ts`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
