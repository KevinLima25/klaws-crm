# REGRAS TÉCNICAS — TRATAMENTO DE ERROS

**Documento ID:** DOC-0046
**Nome:** ERROR_HANDLING
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os padrões de tratamento de erros no KLAWS CRM.

---

## PADRÃO API

### Resposta de Erro
```json
{
  "code": "ERROR_CODE",
  "message": "Descrição amigável do erro"
}
```

### Helper
```typescript
// Em modules/*/api/http.ts
export function apiError(code: string, message: string, status: number) {
  return NextResponse.json({ code, message }, { status })
}
```

---

## CATEGORIAS DE ERRO

| Código | Quando Usar | HTTP |
|--------|-------------|------|
| `VALIDATION_ERROR` | Dados de entrada inválidos | 400 |
| `UNAUTHORIZED` | Usuário não autenticado | 401 |
| `FORBIDDEN` | Usuário sem permissão | 403 |
| `NOT_FOUND` | Recurso não encontrado | 404 |
| `CONFLICT` | Conflito (ex: duplicidade) | 409 |
| `UNPROCESSABLE_ENTITY` | Dados válidos mas não processáveis | 422 |
| `INTERNAL_ERROR` | Erro interno do servidor | 500 |
| `DEPENDENCY_FAILED` | Falha em serviço externo | 502 |

---

## TRATAMENTO NO CÓDIGO

```typescript
// API Route
export async function GET(request: Request) {
  try {
    const result = await operation()
    if (!result) return apiError("NOT_FOUND", "Recurso não encontrado", 404)
    return apiOk(result)
  } catch (err: any) {
    if (err.message?.includes("NOT_FOUND")) {
      return apiError("NOT_FOUND", "Não encontrado", 404)
    }
    return apiError("INTERNAL_ERROR", err.message, 500)
  }
}
```

---

## TRATAMENTO NO SUPABASE

Erros do Supabase são tratados com:
```typescript
const { data, error } = await supabase.from("tabela").select("*")
if (error) throw new Error(`db_error:${error.message}`)
```

### Códigos Comuns
| Código Supabase | Significado | Ação |
|----------------|-------------|------|
| PGRST116 | Nenhum resultado | Retornar null/404 |
| 42501 | RLS violation | Retornar 403 |
| 23505 | Unique violation | Retornar 409 |
| 23502 | NOT NULL violation | Retornar 400 |
| 23503 | FK violation | Retornar 400 |

---

## TRATAMENTO EM INTEGRAÇÕES

```typescript
// Sempre encapsular chamadas externas em try/catch
try {
  const result = await storage.download(fileId)
  return result
} catch (err: any) {
  throw new Error(`storage_download_failed:${err.message}`)
}
```

---

## REGRAS

| # | Regra |
|---|-------|
| ERR-001 | Nunca expor stack trace em produção |
| ERR-002 | Sempre usar códigos de erro padronizados |
| ERR-003 | Sempre logar o erro antes de retornar |
| ERR-004 | Erros de validação devem retornar 400 |
| ERR-005 | Erros de autenticação devem retornar 401 |

---

## REFERÊNCIAS

- Código: `src/modules/*/api/http.ts`
- DOC-0045_API_STANDARD.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
