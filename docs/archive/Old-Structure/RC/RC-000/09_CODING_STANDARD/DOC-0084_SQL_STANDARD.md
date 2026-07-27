# PADRÃO DE CÓDIGO — SQL

**Documento ID:** DOC-0084
**Nome:** SQL_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o padrão SQL para migrations e consultas no KLAWS CRM.

---

## MIGRAÇÕES

### Template
```sql
-- 00{NNN}_{descricao}.sql

-- Criar enums primeiro
create type public.meu_enum as enum ('valor1', 'valor2');

-- Criar tabelas
create table if not exists public.minha_tabela (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  status public.meu_enum not null default 'valor1',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índices
create index if not exists idx_minha_tabela_nome on public.minha_tabela(nome);

-- RLS
alter table public.minha_tabela enable row level security;

create policy "minha_tabela_select" on public.minha_tabela for select
  using (auth.role() = 'authenticated');
```

## CONSULTAS (VIA SUPABASE CLIENT)

```typescript
// Select
const { data, error } = await supabase
  .from("customers")
  .select("id, full_name")
  .eq("status", "active")
  .limit(10)

// Insert
const { data, error } = await supabase
  .from("customers")
  .insert({ full_name: "Nome" })
  .select("id")
  .single()

// Update
const { error } = await supabase
  .from("customers")
  .update({ status: "inactive" })
  .eq("id", customerId)

// Delete
const { error } = await supabase
  .from("customers")
  .delete()
  .eq("id", customerId)
```

## REGRAS

| # | Regra |
|---|-------|
| SQL-001 | Migrações são SQL puro (sem TypeScript) |
| SQL-002 | `create table if not exists` para idempotência |
| SQL-003 | `create index if not exists` |
| SQL-004 | RLS habilitado em todas as tabelas novas |
| SQL-005 | UUID como PK (`gen_random_uuid()`) |
| SQL-006 | Timestamps com `timestamptz` e `default now()` |
| SQL-007 | Soft delete com `archived_at` |

## ANTI-PADRÕES

```sql
-- ❌ Proibido: Serial/Integer como PK
id serial primary key

-- ❌ Proibido: Sem RLS
create table public.x ( ... ); -- sem alter table enable row level security

-- ❌ Proibido: SQL injection
await supabase.rpc("exec_sql", { query: `SELECT * FROM ${table}` })
```

---

## REFERÊNCIAS

- `crm/supabase/migrations/` — 17 migrations de referência
- DOC-0072_DATABASE_CONVENTIONS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
