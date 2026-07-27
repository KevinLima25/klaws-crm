# TEMPLATE DE MÓDULO (CLEAN ARCHITECTURE)

**Documento ID:** DOC-0150
**Nome:** MODULE_TEMPLATE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Template para criação de novos módulos seguindo Clean Architecture.

## QUANDO UTILIZAR

Ao criar um novo módulo em `src/modules/`.

## ESTRUTURA DE DIRETÓRIOS

```
src/modules/{nome_modulo}/
├── application/
│   ├── auth.ts              # Autorização específica do módulo
│   ├── contracts.ts         # Interfaces (ports)
│   └── use-cases.ts         # Casos de uso (opcional)
├── domain/
│   └── rules.ts             # Regras de negócio PURAS
├── infrastructure/
│   └── supabase-repository.ts  # Implementação concreta
├── api/
│   └── http.ts              # Helpers de resposta HTTP
├── schemas/
│   └── index.ts             # Validação Zod
└── types/
    └── index.ts             # Tipos TypeScript
```

## ARQUIVOS OBRIGATÓRIOS

### application/contracts.ts
```typescript
export interface MeuModuloRepository {
  getById(id: string): Promise<Data | null>
  create(input: Input): Promise<{ id: string }>
}
```

### domain/rules.ts
```typescript
export function validarRegra(input: unknown): boolean {
  // Regra de negócio PURA (sem dependências)
  return true
}
```

### infrastructure/supabase-repository.ts
```typescript
import type { MeuModuloRepository } from "../application/contracts"
import type { SupabaseClient } from "@supabase/supabase-js"

export class SupabaseMeuModuloRepository implements MeuModuloRepository {
  constructor(private readonly db: SupabaseClient) {}

  async getById(id: string): Promise<Data | null> {
    const { data } = await this.db
      .from("minha_tabela")
      .select("*")
      .eq("id", id)
      .single()
    return data as Data | null
  }
}
```

### api/http.ts
```typescript
import { NextResponse } from "next/server"

export function apiOk(data: unknown, status = 200) {
  return NextResponse.json({ data }, { status })
}

export function apiError(code: string, message: string, status: number) {
  return NextResponse.json({ code, message }, { status })
}
```

## REGRAS

| # | Regra |
|---|-------|
| 1 | Todo módulo novo deve seguir esta estrutura |
| 2 | Regras de negócio SEMPRE em domain/ |
| 3 | Interfaces (ports) SEMPRE em application/ |
| 4 | Implementações SEMPRE em infrastructure/ |
| 5 | Dependências apontam para dentro (domain ← application ← infrastructure) |

## MÓDULOS DE REFERÊNCIA

- communication (completo: app + domain + infra)
- documents (completo: app + domain + infra + adapters)
- employee (completo: app + domain + infra + security)

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md (Seção 6)
- DOC-0074_MODULE_CONVENTIONS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do template |

---

*Fim do documento.*
