# PADRÃO DE CÓDIGO — TYPESCRIPT

**Documento ID:** DOC-0081
**Nome:** TYPESCRIPT_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o padrão TypeScript obrigatório no KLAWS CRM.

---

## CONFIGURAÇÃO

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "paths": { "@/*": ["./src/*"] }
  }
}
```

## REGRAS OBRIGATÓRIAS

| # | Regra | Exemplo |
|---|-------|---------|
| TS-001 | Tipagem explícita em funções | `function get(id: string): Promise<Data>` |
| TS-002 | `any` proibido | Use `unknown` + type guard |
| TS-003 | `strict: true` obrigatório | |
| TS-004 | Path alias `@/` | `import { x } from "@/lib/supabase"` |
| TS-005 | async/await sobre .then() | `await fetch()` não `fetch().then()` |
| TS-006 | Nullish coalescing | `value ?? defaultValue` |
| TS-007 | Optional chaining | `obj?.prop` |
| TS-008 | Interfaces > Type Aliases | `interface Props` não `type Props =` |

## PADRÃO DE ARQUIVO

```typescript
// 1. Imports
import { createClient } from "@/lib/supabase/server"
import type { SomeType } from "@/modules/some/types"

// 2. Types/Interfaces
export interface ApiResponse<T> {
  data: T
}

// 3. Funções
export async function execute(input: string): Promise<ApiResponse<Data>> {
  // implementation
}

// 4. Export padrão no final (quando aplicável)
export default Component
```

## ANTI-PADRÕES

```typescript
// ❌ Proibido
function get(id) // sem tipo
const data: any = await fetch() // any

// ✅ Correto
function get(id: string): Promise<Data> {
  return await fetch(`/api/${id}`)
}
```

---

## REFERÊNCIAS

- `tsconfig.json` — Configuração atual
- DOC-0071_CODING_CONVENTIONS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
