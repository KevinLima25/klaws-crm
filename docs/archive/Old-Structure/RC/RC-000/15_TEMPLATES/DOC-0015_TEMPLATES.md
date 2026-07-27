# TEMPLATES
**Documento:** DOC-0015
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. OBJETIVO

Documentar os templates oficiais utilizados no KLAWS CRM para garantir consistência em documentos, respostas de API, commits e migrations.

## 2. TEMPLATE DE DOCUMENTO RC

### 2.1 Estrutura Obrigatória

Todo documento RC deve iniciar com o seguinte header:

```markdown
# [TÍTULO DO DOCUMENTO]
**Documento:** DOC-NNNN
**Versão:** X.Y.Z
**Status:** [APPROVED | DRAFT | DEPRECATED | SUPERSEDED]
---

[Conteúdo do documento]
```

### 2.2 Seções Padrão

Documentos devem conter obrigatoriamente:

1. **Objetivo** — Propósito do documento (1 parágrafo)
2. **Corpo** — Conteúdo principal, organizado em seções numeradas (1., 2., 3., etc.)
3. **Referências** — Documentos relacionados (opcional)

### 2.3 Exemplo

```markdown
# CATÁLOGO DE APIS
**Documento:** DOC-0011
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. OBJETIVO

Documentar o catálogo completo de endpoints da API do KLAWS CRM.

## 2. CONVENÇÕES

...
```

### 2.4 Versionamento Semântico (DOC-0003)

| Componente | Regra |
|------------|-------|
| MAJOR (X) | Mudança breaking na estrutura ou requisitos do documento |
| MINOR (Y) | Adição de seções, expansão de conteúdo |
| REVISION (Z) | Correções ortográficas, ajustes menores |

## 3. TEMPLATE DE RESPOSTA DE API

### 3.1 Resposta de Sucesso

```json
{
  "data": {
    "id": "uuid",
    "attribute1": "value",
    "attribute2": "value"
  }
}
```

Para listas:

```json
{
  "data": [
    { "id": "uuid-1", "attribute": "value" },
    { "id": "uuid-2", "attribute": "value" }
  ]
}
```

Status HTTP: 200 (OK), 201 (Created), 204 (No Content).

### 3.2 Resposta de Erro

```json
{
  "code": "ERROR_CODE",
  "message": "Descrição legível do erro em português"
}
```

Status HTTP: 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 422 (Unprocessable Entity), 500 (Internal Server Error).

### 3.3 Resposta de Validação

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Invalid sync payload",
  "details": {
    "fieldName": ["error message 1", "error message 2"]
  }
}
```

### 3.4 Resposta de Erro Interno

```json
{
  "code": "SYSTEM_ERROR",
  "message": "An unexpected error occurred"
}
```

Nunca expor stack traces ou detalhes internos em respostas de erro.

### 3.5 Implementação (API Helpers)

```typescript
// Em módulos customer/api/http.ts e communication/api/http.ts
export function apiOk(data: any, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function apiError(code: string, message: string, status: number, details?: any) {
  return NextResponse.json(
    { code, message, ...(details ? { details } : {}) },
    { status }
  );
}
```

## 4. TEMPLATE DE COMMIT MESSAGE

### 4.1 Formato

```
tipo(escopo): descrição em português

- Item opcional 1
- Item opcional 2
```

### 4.2 Tipos Permitidos

| Tipo | Uso |
|------|-----|
| feat | Nova funcionalidade |
| fix | Correção de bug |
| docs | Documentação |
| style | Formatação, lint |
| refactor | Refatoração sem mudança funcional |
| test | Testes |
| chore | Manutenção, build, dependências |
| security | Correção de segurança |

### 4.3 Escopos (Exemplos)

| Escopo | Descrição |
|--------|-----------|
| rbac | Role-Based Access Control |
| api | API routes |
| db | Database migrations |
| n8n | n8n workflows |
| auth | Autenticação |
| customer | Módulo de clientes |
| employee | Módulo de funcionários |
| communication | Módulo de comunicação |
| documents | Módulo de documentos |
| infra | Infraestrutura Docker |

### 4.4 Exemplos

```
feat(rbac): seed role_permissions com 48 mapeamentos role->permission

- Criado migration 00017_seed_role_permissions.sql
- Inseridos 48 registros via REST API (service_role)
- super_admin: todas as 16 permissions
- gerente: 8 permissions
```

```
fix(n8n): reativar workflow Agente_Agendamento

- Workflow estava inactive (active=0) no banco SQLite
- Reativado via UPDATE direto (active=1)
```

```
docs(security): adicionar DOC-0012_SECURITY.md

- Autenticação, autorização, RBAC
- Secrets management e known issues
```

## 5. TEMPLATE DE MIGRATION SQL

### 5.1 Nomenclatura

```
NNNN_description.sql
```

Onde:
- `NNNN` — Número sequencial de 4 dígitos (0001, 0002, etc.)
- `description` — Descrição curta em snake_case

### 5.2 Exemplos

```
00001_initial.sql
00002_add_cargo_to_profiles.sql
00003_add_comprovantes_agentes_config.sql
00010_communication_core.sql
00012_employee_core.sql
00017_seed_role_permissions.sql
```

### 5.3 Estrutura Obrigatória

```sql
begin;

-- Descrição da migration
-- Autor: [nome]
-- Data: YYYY-MM-DD

create table if not exists public.exemplo (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  created_at timestamptz not null default now()
);

alter table public.exemplo enable row level security;

create policy "exemplo_select_policy"
  on public.exemplo for select
  using (auth.role() = 'authenticated');

end;
```

### 5.4 Convenções

- Toda migration deve ser idempotente: usar `if not exists`, `on conflict do nothing`
- Tabelas no schema `public`
- RLS habilitado em todas as tabelas
- Políticas RLS definidas na própria migration
- Tipos `timestamptz` para timestamps
- Primary keys UUID com `gen_random_uuid()`
- Comentários iniciais com descrição

## 6. TEMPLATE DE ARQUITETURA (MÓDULOS)

### 6.1 Estrutura de Módulo (Clean Architecture)

```
src/modules/[modulo]/
├── domain/
│   ├── rules.ts          # Regras de negócio (pure functions)
│   └── entities.ts       # Entidades de domínio
├── application/
│   ├── contracts.ts      # Ports (interfaces)
│   ├── use-cases.ts      # Casos de uso
│   └── service.ts        # Serviços de aplicação
├── infrastructure/
│   ├── supabase-repository.ts  # Adapter concreto
│   └── [adapter].ts           # Outros adapters
├── api/
│   └── http.ts           # Helpers de resposta HTTP
├── schemas/
│   └── index.ts          # Schemas de validação (Zod)
├── types/
│   └── index.ts          # Tipos TypeScript
└── integration/
    └── sync-contract.ts  # Contratos de integração
```

## 7. TEMPLATE DE SEÇÃO DE CÓDIGO EM DOCUMENTOS

````markdown
```typescript
// Nome do arquivo: src/modules/exemplo/application/service.ts
// Contexto: Explicação do que o código faz
function exemplo(): void {
  console.log("KLAWS CRM");
}
```
````
