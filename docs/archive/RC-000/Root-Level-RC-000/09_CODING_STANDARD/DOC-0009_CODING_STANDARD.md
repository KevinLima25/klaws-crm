# CODING STANDARD
**Documento:** DOC-0009
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. TYPESCRIPT STRICT MODE

### 1.1 tsconfig.json

O projeto utiliza TypeScript strict mode (`"strict": true` em `crm/tsconfig.json`). As seguintes regras são aplicadas:

- `strict: true` (habilita strictNullChecks, noImplicitAny, strictFunctionTypes, etc.)
- `noEmit: true` (TypeScript apenas para type-checking, Next.js compila)
- `moduleResolution: "bundler"` (resolução moderna para Next.js)
- `jsx: "react-jsx"` (JSX transform do React 19)
- Path alias: `@/*` mapeando para `./src/*`

### 1.2 Regras Obrigatórias

- Tipagem explícita em parâmetros de função e retornos de API.
- `strictNullChecks` obrigatório. Uso de `| null` e `| undefined` explícito.
- `noImplicitAny` obrigatório. Toda variável deve ter tipo explícito ou inferido.
- `unknown` preferido sobre `any`. Uso de `any` apenas com justificativa documentada.
- `as` cast minimizado. Preferir type guards e narrowing.
- Interfaces sobre types para contratos públicos. Types para uniões e mapeamentos.

## 2. CLEAN ARCHITECTURE LAYERS

### 2.1 Camada de Domínio (`domain/`)

Regras:
- Zero dependências externas (sem import de Supabase, Next.js, React).
- Contém entidades, value objects, regras de negócio puras.
- Funções puras e determinísticas sempre que possível.
- Exemplo: `src/modules/communication/domain/state-machine.ts` contém apenas lógica de transição de estados, sem I/O.

```typescript
// CORRETO: domínio puro
export function assertStatusTransition(current: ConversationStatus, next: ConversationStatus): void {
  if (!allowedTransitions[current].includes(next)) {
    throw new Error(`INVALID_STATE_TRANSITION:${current}->${next}`);
  }
}

// INCORRETO: dependência externa no domínio
import { supabase } from "@/lib/supabase"; // PROIBIDO
```

### 2.2 Camada de Aplicação (`application/`)

Regras:
- Contém interfaces (ports) e casos de uso.
- Interfaces de repositório definem o contrato sem implementação.
- Casos de uso orquestram chamadas para repositórios através das interfaces.
- DTOs e schemas de validação (Zod) residem aqui ou em `schemas/`.

```typescript
// CORRETO: port (interface)
export interface CustomerRepository {
  search(input: CustomerSearchInput): Promise<CustomerSummary[]>;
}

// CORRETO: use case
export async function searchCustomers(
  repo: CustomerRepository,
  input: CustomerSearchInput,
): Promise<CustomerSummary[]> {
  return repo.search(input);
}
```

### 2.3 Camada de Infraestrutura (`infrastructure/`)

Regras:
- Implementações concretas das interfaces definidas em `application/contracts.ts`.
- Exemplos: `SupabaseCustomerRepository`, `SupabaseEmployeeRepository`.
- Código específico de framework e bibliotecas.
- Chamadas a APIs externas, banco de dados, storage.

```typescript
// CORRETO: implementação concreta
export class SupabaseCustomerRepository implements CustomerRepository {
  constructor(private readonly db: SupabaseClient) {}

  async search(input: CustomerSearchInput): Promise<CustomerSummary[]> { ... }
}
```

### 2.4 Camada de API / Apresentação (`api/` em `src/app/`)

Regras:
- Route handlers do Next.js App Router.
- Mínima lógica de negócio. Apenas parsing de request, chamada a use cases, formatação de resposta.
- Validação de entrada com Zod schemas.

```typescript
// CORRETO: handler fino
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return apiError("UNAUTHORIZED", "Não autenticado", 401);
  const customers = await searchCustomers(repo, parseSearchParams(req));
  return apiOk(customers);
}
```

## 3. API ROUTE PATTERNS

### 3.1 Estrutura do Handler

```typescript
import { NextRequest } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { apiOk, apiError } from "@/modules/communication/api/http";

export async function GET(req: NextRequest) {
  try {
    const supabase = createServerClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return apiError("UNAUTHORIZED", "Não autenticado", 401);
    }
    // ... lógica
    return apiOk(result);
  } catch (error) {
    return apiError("INTERNAL_ERROR", "Erro interno", 500);
  }
}
```

### 3.2 Padrão de Idempotência

Endpoints de mutação devem aceitar `Idempotency-Key` no header ou campo no body.

```typescript
export async function POST(req: NextRequest) {
  const body = await req.json();
  const idempotencyKey = body.idempotencyKey || req.headers.get("Idempotency-Key");
  if (!idempotencyKey) {
    return apiError("VALIDATION_ERROR", "Idempotency-Key é obrigatória", 400);
  }
  // ... verificar duplicata antes de processar
}
```

### 3.3 Validação com Zod

```typescript
import { z } from "zod";

const createCustomerSchema = z.object({
  fullName: z.string().min(1).max(255),
  cpf: z.string().regex(/^\d{11}$/).optional(),
  sourceSystem: z.string().default("klaws"),
});

export async function POST(req: NextRequest) {
  const parsed = createCustomerSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Dados inválidos", 400, parsed.error.flatten());
  }
  // ...
}
```

## 4. COMPONENT PATTERNS (FRONTEND)

### 4.1 Server Components (Padrão)

- Componentes sem interatividade usam RSC por padrão.
- Acesso direto a dados (Supabase) sem necessidade de API route intermediária.

### 4.2 Client Components

- Uso da diretiva `"use client"` apenas quando necessário (event handlers, hooks, estado).
- Componentes de UI do shadcn/ui (Radix UI) são client components.
- Comunicação com backend via API routes (`fetch`).

### 4.3 Estilização

- Tailwind CSS v4 para estilização.
- shadcn/ui para componentes de UI (botões, diálogos, formulários, etc.).
- `class-variance-authority` para variantes de componentes.
- `clsx` e `tailwind-merge` para combinação de classes.

## 5. ERROR HANDLING PATTERNS

### 5.1 API Routes

- Try/catch em todo handler.
- Erros conhecidos retornam códigos específicos (e.g., `VALIDATION_ERROR`, `NOT_FOUND`).
- Erros desconhecidos retornam `INTERNAL_ERROR` com status 500.
- Log de erros no servidor (console.error ou serviço de logging).

### 5.2 Regras de Negócio

- Exceções com código no formato `UPPER_SNAKE_CASE`.
- Exceções de transição de estado: `INVALID_STATE_TRANSITION:{current}->{next}`.
- Exceções de autorização: `FORBIDDEN`, `UNAUTHORIZED`.
- RPCs do banco levantam exceções com textos em `UPPER_SNAKE_CASE` (e.g., `CUSTOMER_NOT_FOUND`, `CONVERSATION_ALREADY_ASSIGNED`).

### 5.3 Frontend

- Tratamento de erro em chamadas fetch: verificar `response.ok`.
- Erro 401: redirecionar para `/login`.
- Erro 403: exibir mensagem "Sem permissão".
- Erro 500: exibir mensagem genérica "Erro interno".

## 6. TESTING STANDARDS

### 6.1 Unit Tests (Vitest)

- Testes unitários para funções de domínio (pure functions).
- Testes para regras de negócio e state machine.
- Comando: `npm run test` (vitest).

### 6.2 E2E Tests (Playwright)

- Testes de fluxo de autenticação (login/logout).
- Comando: `npm run test:e2e` (playwright).
- Atualmente apenas `login.spec.ts` implementado.

### 6.3 Obrigações

- Toda função pura no domínio DEVE ter teste unitário.
- Toda API route DEVE ter teste de integração ou e2e.
- Toda correção de bug DEVE ter teste que reproduz o erro.

## 7. ESLINT AND FORMATTING

### 7.1 ESLint

- Configuração em `eslint.config.mjs`.
- `eslint-config-next` para regras específicas do Next.js.
- Regras de TypeScript strict mode.

### 7.2 Formatação

- Prettier (implícito via ESLint).
- 2 espaços de indentação.
- `;` obrigatório no final de statements.
- Aspas duplas para strings.
- Vírgula trailing em objetos e arrays.
