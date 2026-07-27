# PADRÃO DE CÓDIGO — API

**Documento ID:** DOC-0083
**Nome:** API_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o padrão para criação de API Routes no KLAWS CRM.

---

## ESTRUTURA BÁSICA

```typescript
import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from("customers").select("*")
    if (error) throw error
    return NextResponse.json({ data })
  } catch (err: any) {
    return NextResponse.json(
      { code: "ERROR", message: err.message },
      { status: 500 }
    )
  }
}
```

## ROTAS COM PARÂMETROS

```typescript
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  // usar id
}
```

## AUTENTICAÇÃO

```typescript
const supabase = await createClient()
const { data: { user } } = await supabase.auth.getUser()
if (!user) {
  return NextResponse.json(
    { code: "UNAUTHORIZED", message: "Não autenticado" },
    { status: 401 }
  )
}
```

## HELPERS

```typescript
// Em modules/*/api/http.ts
export function apiOk(data: unknown, status = 200) {
  return NextResponse.json({ data }, { status })
}

export function apiError(code: string, message: string, status: number) {
  return NextResponse.json({ code, message }, { status })
}
```

## PADRÃO DE RESPOSTA

```json
// Sucesso
{ "data": { ... } }

// Erro
{ "code": "ERROR_CODE", "message": "Descrição" }
```

## ANTI-PADRÕES

```typescript
// ❌ Proibido: Sem autenticação
export async function GET() { ... } // sem createClient()

// ❌ Proibido: Erro sem código
return NextResponse.json({ error: "deu ruim" }, { status: 400 })
```

---

## REFERÊNCIAS

- `src/app/api/v1/` — 72 endpoints de referência
- DOC-0073_API_CONVENTIONS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
