# CONVENÇÕES DE BANCO DE DADOS

**Documento ID:** DOC-0072
**Nome:** DATABASE_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções para banco de dados no KLAWS CRM.

---

## TABELAS

| Elemento | Convenção | Exemplo |
|----------|-----------|---------|
| Nome | snake_case, plural | `customers`, `appointment_types` |
| PK | `id uuid primary key default gen_random_uuid()` | |
| FK | `{tabela_referencia}_id` | `customer_id`, `appointment_type_id` |
| Timestamps | `created_at`, `updated_at` | |
| Soft delete | `archived_at` | |
| Booleano | `is_active` (não `active`) | |
| Enum | Nome no singular | `customer_status` (não `customers_status`) |

## COLUNAS

```sql
-- Padrões por tipo
id              uuid primary key default gen_random_uuid()
{ref}_id        uuid not null references public.{tabela}(id)
name            text not null
code            text not null unique
description     text
is_active       boolean not null default true
status          {tipo_enum} not null default '{valor_inicial}'
payload         jsonb not null default '{}'
created_at      timestamptz not null default now()
updated_at      timestamptz not null default now()
archived_at     timestamptz
```

## ÍNDICES

```sql
-- B-tree padrão
create index if not exists idx_{tabela}_{coluna} on public.{tabela}({coluna});

-- Unique
create unique index if not exists uq_{tabela}_{colunas} on public.{tabela}({coluna});

-- Unique condicional
create unique index if not exists uq_{tabela}_active on public.{tabela}({coluna}) where archived_at is null;

-- Trigram (fuzzy search)
create index if not exists ix_{tabela}_{coluna}_trgm on public.{tabela} using gin({coluna} gin_trgm_ops);
```

## MIGRAÇÕES

| Convenção | Regra |
|-----------|-------|
| Nome do arquivo | `{NNNN}_{descricao}.sql` |
| Numeração | 4 dígitos, sequencial |
| Conteúdo | SQL puro (sem TypeScript) |
| Imutabilidade | Após aplicada, nunca editar |
| Correções | Nova migration |

## EXEMPLOS DA IMPLEMENTAÇÃO

```sql
-- Nome: 00011_customer_core.sql
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  cpf text check (cpf ~ '^[0-9]{11}$'),
  status customer_status not null default 'active',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

---

## REFERÊNCIAS

- `crm/supabase/migrations/` — 17 exemplos reais
- DOC-0044_DATABASE_STANDARD.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
