# CONVENÇÕES DE CÓDIGO

**Documento ID:** DOC-0071
**Nome:** CODING_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções obrigatórias para escrita de código no projeto KLAWS CRM.

---

## TYPESCRIPT

| Convenção | Regra | Exemplo Correto | Exemplo Incorreto |
|-----------|-------|-----------------|-------------------|
| Strict mode | Obrigatório | — | — |
| Tipagem explícita | Sempre que possível | `function get(id: string)` | `function get(id)` |
| any | Proibido | `unknown` ou tipo específico | `any` |
| Interfaces | Prefixo opcional | `DrivePort`, `CalendarPort` | `IDrivePort` |
| Tipos | PascalCase | `AppointmentStatus` | `appointmentStatus` |
| async/await | Obrigatório | `await operation()` | `operation().then()` |
| Nullish coalescing | Preferir | `value ?? defaultValue` | `value \|\| defaultValue` |

## REACT

| Convenção | Regra |
|-----------|-------|
| Componentes | Arrow functions com export |
| Props | Interface explícita |
| Client Components | `"use client"` no topo do arquivo |
| Server Components | Padrão (sem "use client") |

```tsx
// Exemplo de componente
interface CardProps {
  title: string
  children: React.ReactNode
}

export function Card({ title, children }: CardProps) {
  return <div className="...">{children}</div>
}
```

## NEXT.JS

| Convenção | Regra |
|-----------|-------|
| App Router | Obrigatório (não Pages Router) |
| API Routes | `export async function GET/POST/etc` |
| Path alias | `@/` → `./src/*` |
| Layouts | `layout.tsx` para layouts aninhados |

---

## ARQUIVOS E IMPORTS

```typescript
// Ordem de imports
1. React/Next.js
2. Bibliotecas terceiras (@supabase, lucide, etc.)
3. Módulos internos (@/lib, @/modules)
4. Componentes (@/components)
5. Estilos (*.css)
```

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
