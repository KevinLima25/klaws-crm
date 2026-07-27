# PADRÃO DE CÓDIGO — REACT

**Documento ID:** DOC-0082
**Nome:** REACT_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o padrão React obrigatório no KLAWS CRM.

---

## COMPONENTES

### Server Components (Padrão)
```tsx
// Sem "use client" — padrão Next.js 16
export function CustomerList() {
  // Renderizado no servidor
  return <div>...</div>
}
```

### Client Components
```tsx
"use client"

import { useState } from "react"

export function InteractiveButton() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>
}
```

### Regras
| # | Regra |
|---|-------|
| RC-001 | Componentes em `src/components/{modulo}/` |
| RC-002 | Props com interface explícita |
| RC-003 | Nome do arquivo em kebab-case |
| RC-004 | Export nomeado (não default) |
| RC-005 | "use client" mínima necessária |

## HOOKS

```typescript
"use client"

import { useState, useEffect } from "react"

export function useCustomer(id: string) {
  const [data, setData] = useState<Customer | null>(null)
  
  useEffect(() => {
    fetch(`/api/v1/customers/${id}`)
      .then(r => r.json())
      .then(d => setData(d.data))
  }, [id])

  return { data }
}
```

## UI COMPONENTS (shadcn/ui)

Os componentes base usam `@radix-ui` primitives:
```tsx
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
```

## ESTILOS (Tailwind CSS 4)

```tsx
// Utility-first com tailwind-merge + clsx
import { cn } from "@/lib/utils"

export function Card({ className, ...props }: CardProps) {
  return <div className={cn("rounded-lg border", className)} {...props} />
}
```

## ANTI-PADRÕES

```tsx
// ❌ Proibido: CSS modules (usar Tailwind)
// ❌ Proibido: Componente sem interface de props
// ❌ Proibido: Lógica de negócio em componente
```

---

## REFERÊNCIAS

- `src/components/` — Componentes existentes
- `src/lib/utils.ts` — cn() helper

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
