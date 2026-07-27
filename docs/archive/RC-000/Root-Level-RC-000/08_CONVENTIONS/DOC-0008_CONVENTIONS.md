# CONVENTIONS
**Documento:** DOC-0008
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. NAMING CONVENTIONS

### 1.1 TypeScript

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Arquivos | kebab-case | `customer-repository.ts`, `state-machine.ts` |
| Classes | PascalCase | `SupabaseCustomerRepository`, `GoogleDriveCustomerDocumentStorage` |
| Interfaces | PascalCase prefixo I | `CustomerRepository`, `AuthorizationService` |
| Types | PascalCase | `ConversationStatus`, `CustomerSummary` |
| Funções | camelCase | `assertStatusTransition()`, `modeForStatus()` |
| Variáveis | camelCase | `conversationId`, `employeeName` |
| Constantes | UPPER_SNAKE_CASE | `MAX_CONCURRENT_PER_EMPLOYEE` |
| Enums | PascalCase | `ConversationStatus.New` |
| Enum values | snake_case | `in_service`, `waiting_customer` |

### 1.2 Database

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Tabelas | snake_case plural | `customers`, `communication_messages`, `document_versions` |
| Colunas | snake_case | `full_name`, `corporate_email`, `started_at` |
| Primary Keys | `id` | UUID, `gen_random_uuid()` |
| Foreign Keys | `{tabela}_id` | `customer_id`, `employee_id` |
| Timestamps | `created_at`, `updated_at` | `TIMESTAMPTZ NOT NULL DEFAULT NOW()` |
| Soft delete | `archived_at` | `TIMESTAMPTZ` (null = ativo) |
| Índices únicos | `uq_{tabela}_{descricao}` | `uq_customers_cpf` |
| Índices | `ix_{tabela}_{coluna}` | `ix_customers_full_name_trgm` |
| Constraints | `ck_{tabela}_{descricao}` | `ck_customers_cpf_digits` |
| Políticas RLS | `{tabela}_{operacao}` | `customers_select`, `employees_insert` |
| Triggers | `trg_{descricao}` | `trg_prevent_enrollment_number_update` |
| Funções | snake_case | `change_customer_status()`, `communication_queue_position()` |
| Enum types | snake_case descritivo | `customer_status`, `appointment_status` |

### 1.3 API Routes

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Path | kebab-case, plural | `/api/v1/customers/search` |
| Params route | camelCase | `[id]`, `[sessionId]` |
| Query params | camelCase | `?searchTerm=&limit=` |
| Método HTTP | Verbo semântico | GET (read), POST (create), PUT/PATCH (update), DELETE (remove) |

## 2. FILE STRUCTURE CONVENTIONS

### 2.1 Módulo (Clean Architecture)

```
src/modules/{modulo}/
  types/index.ts           # Tipos e interfaces do domínio
  schemas/index.ts         # Zod schemas (validação)
  domain/rules.ts          # Regras de negócio do domínio
  application/
    contracts.ts           # Ports (interfaces de repositório)
    use-cases.ts           # Casos de uso
  infrastructure/
    supabase-repository.ts # Implementação Supabase
  integration/             # Integrações com outros módulos
  api/http.ts              # Helpers HTTP (opcional)
```

### 2.2 API Route (Next.js App Router)

```
src/app/api/v1/{recurso}/
  route.ts                 # Route Handler (GET, POST, PUT, DELETE)
```

```
src/app/api/v1/{recurso}/[id]/
  route.ts                 # Route Handler com parâmetro dinâmico
```

### 2.3 Frontend

```
src/app/{rota}/
  page.tsx                 # Server Component (página)
  layout.tsx               # Layout da seção
  loading.tsx              # Loading state
```

```
src/components/{componente}/
  {Componente}.tsx         # Client Component
```

### 2.4 Database Migrations

```
crm/supabase/migrations/
  {numero}_{descricao}.sql # Ex: 00010_communication_core.sql
```

## 3. GIT COMMIT CONVENTIONS

### 3.1 Formato

```
<tipo>(<escopo>): <descrição em português>

<corpo opcional>
```

### 3.2 Tipos

| Tipo | Uso |
|------|-----|
| feat | Nova funcionalidade |
| fix | Correção de bug |
| docs | Documentação |
| style | Formatação, estilos |
| refactor | Refatoração |
| perf | Performance |
| test | Testes |
| chore | Manutenção, build, deploy |
| infra | Infraestrutura |
| db | Migração de banco |

### 3.3 Escopos

| Escopo | Área |
|--------|------|
| api | API routes |
| module-* | Módulo específico (module-communication) |
| ui | Componentes frontend |
| auth | Autenticação |
| db | Migrações |
| infra | Docker, n8n, infraestrutura |
| docs | Documentação RC |
| test | Testes |

### 3.4 Exemplos

```
feat(module-communication): adiciona máquina de estados da conversa
fix(api): corrige validação de CPF no create customer
db(migration-011): cria tabela customer_enrollments
docs(rc-000): adiciona DOC-0004 business rules
infra(docker): adiciona healthcheck no container crm
```

## 4. DOCUMENTATION CONVENTIONS

### 4.1 Estrutura RC

```
RC-000/
  00_INDEX.md           # Índice e hierarquia
  01_GOVERNANCE/        # Regras de governança
  02_PROJECT_MEMORY/    # Histórico e cronologia
  03_ARCHITECTURE/      # Arquitetura do sistema
  04_BUSINESS_RULES/    # Regras de negócio
  05_TECHNICAL_RULES/   # Regras técnicas
  06_DECISIONS/         # ADRs
  07_KNOWN_ISSUES/      # Issues conhecidas
  08_CONVENTIONS/       # Convenções do projeto
  09_CODING_STANDARD/   # Padrões de código
  10_DATABASE/          # Documentação do banco
```

### 4.2 Document Header

Todo documento RC deve iniciar com:

```
# TÍTULO
**Documento:** DOC-NNNN
**Versão:** 1.0.0
**Status:** APPROVED
---
```

Status: DRAFT, REVIEW, APPROVED, SUPERSEDED, ARCHIVED.

### 4.3 Versionamento

Formato: MAJOR.MINOR.REVISION
- MAJOR: Mudança estrutural
- MINOR: Novos documentos
- REVISION: Correções

## 5. API CONVENTIONS

### 5.1 Padrão de URL

- Prefixo `/api/v1/` para todas as APIs novas.
- Endpoints legados sem prefixo de versão (mantidos para compatibilidade).
- Recursos no plural: `/api/v1/customers`, `/api/v1/departments`.
- Sub-recursos aninhados: `/api/v1/customers/{id}/documents`.
- Ações em sub-recurso: `/api/v1/customers/{id}/status` (mudança de status).

### 5.2 Métodos HTTP

| Método | Operação | Código Sucesso |
|--------|----------|----------------|
| GET | Listar/Buscar | 200 |
| GET (por id) | Obter único | 200 |
| POST | Criar | 201 |
| PUT/PATCH | Atualizar | 200 |
| DELETE | Remover | 200 ou 204 |

### 5.3 Padrão de Resposta

Sucesso:
```json
{ "data": { ... } }
```

Erro:
```json
{ "error": { "code": "ERROR_CODE", "message": "Descrição", "details": {} } }
```

### 5.4 Códigos de Erro

- `NOT_FOUND`: Recurso não encontrado
- `VALIDATION_ERROR`: Dados inválidos
- `UNAUTHORIZED`: Não autenticado
- `FORBIDDEN`: Sem permissão
- `CONFLICT`: Conflito (duplicata, estado inválido)
- `INTERNAL_ERROR`: Erro interno do servidor
- `NOT_IMPLEMENTED`: Funcionalidade não implementada
- `INVALID_STATE_TRANSITION`: Transição de estado inválida (state machine)
