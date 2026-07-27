# REGRAS TÉCNICAS — BANCO DE DADOS

**Documento ID:** DOC-0044
**Nome:** DATABASE_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os padrões técnicos obrigatórios para banco de dados no KLAWS CRM.

---

## CRIAÇÃO DE TABELAS

### Template Obrigatório

```sql
create table if not exists public.exemplo (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.exemplo enable row level security;

create policy "exemplo_select" on public.exemplo for select
  using (auth.role() = 'authenticated');
```

### Regras

| Elemento | Regra |
|----------|-------|
| PK | UUID v4, `gen_random_uuid()` |
| Strings | `text` (não varchar limitado, a menos que necessário) |
| Booleanos | `boolean not null default ...` |
| Datas | `timestamptz` (com timezone) |
| Valores | `numeric(14,2)` para valores financeiros |
| JSON | `jsonb not null default '{}'` |
| Soft delete | `archived_at timestamptz` ou `deleted_at timestamptz` |
| FKs | `references public.{tabela}(id) on delete ...` |

---

## ÍNDICES

| Tipo | Padrão | Quando Usar |
|------|--------|-------------|
| B-tree (padrão) | `create index on public.{tabela}({coluna})` | Consultas por coluna |
| Unique | `create unique index on public.{tabela}({coluna})` | Unicidade |
| Partial | `... where {condicao}` | Unicidade condicional |
| GIN (trgm) | `create index on public.{tabela} using gin({coluna} gin_trgm_ops)` | Full-text search |

---

## RLS POLICIES

### Nomenclatura
```sql
"{tabela}_{operacao}"  -- exemplo: "customers_select"
```

### Operações
- `select` — Leitura
- `insert` — Inserção (with check)
- `update` — Atualização (using)
- `delete` — Remoção (using)
- `all` — Todas operações

### Padrões de Policy
```sql
-- 1. Todos autenticados
using (auth.role() = 'authenticated')

-- 2. Por cargo
using (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']))

-- 3. Por proprietário
using (auth.uid() = user_id)
```

---

## ENUMS

```sql
-- Sempre criar enums antes das tabelas que os usam
create type public.customer_status as enum (
  'active', 'inactive', 'blocked', 'cancelled', 'pending_review', 'archived'
);
```

---

## FUNÇÕES (RPCs)

```sql
-- Nome em snake_case, prefixado pelo módulo
create or replace function public.communication_has_cargo(
  target_cargos text[]
) returns boolean
  language sql
  stable
as $$
  -- implementação
$$;
```

---

## MIGRAÇÕES

| Regra | Descrição |
|-------|-----------|
| Nome | `{NNNN}_{descricao}.sql` |
| Numeração | 4 dígitos, sequencial |
| Imutável | Nunca editar após aplicada |
| Correções | Nova migration |
| Conteúdo | SQL puro (sem TypeScript) |
| Transação | Cada migration em transação própria |

---

## TRIGGERS

```sql
create trigger trg_{descricao}
  before insert or update on public.{tabela}
  for each row
  execute function public.{funcao}();
```

---

## REFERÊNCIAS

- MIGRATION: Arquivos 00001 a 00017 (implementação de referência)
- DOC-0010_DATABASE.md — Documentação do banco

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
