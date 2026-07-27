# TEMPLATE DE MIGRATION SQL

**Documento ID:** DOC-0147
**Nome:** MIGRATION_TEMPLATE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Template para criação de migrations SQL no KLAWS CRM.

## QUANDO UTILIZAR

Ao criar ou alterar tabelas, enums, funções, triggers ou RLS.

## ESTRUTURA

```sql
-- NNNN_descricao.sql
-- Descrição: [breve descrição da migration]
-- Data: YYYY-MM-DD

----------------------
-- 1. NOVOS ENUMS
----------------------

create type public.meu_enum as enum ('valor1', 'valor2');

----------------------
-- 2. NOVAS TABELAS
----------------------

create table if not exists public.minha_tabela (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo public.meu_enum not null default 'valor1',
  ref_id uuid references public.outra_tabela(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

----------------------
-- 3. INDICES
----------------------

create index if not exists idx_minha_tabela_nome on public.minha_tabela(nome);
create unique index if not exists uq_minha_tabela_ref on public.minha_tabela(ref_id) where is_active = true;

----------------------
-- 4. RLS
----------------------

alter table public.minha_tabela enable row level security;

create policy "minha_tabela_select" on public.minha_tabela for select
  using (auth.role() = 'authenticated');

create policy "minha_tabela_insert" on public.minha_tabela for insert
  with check (auth.role() = 'authenticated');

----------------------
-- 5. TRIGGERS
----------------------

create or replace function public.minha_funcao()
returns trigger
language plpgsql
as $$
begin
  -- implementação
  return new;
end;
$$;

create trigger trg_minha_tabela
  before insert on public.minha_tabela
  for each row
  execute function public.minha_funcao();

----------------------
-- 6. SEED DATA
----------------------

insert into public.minha_tabela (nome) values
  ('valor1'),
  ('valor2')
on conflict (nome) do nothing;
```

## REGRAS

| # | Regra |
|---|-------|
| 1 | Nome do arquivo: NNNN_descricao.sql |
| 2 | `create table if not exists` para idempotência |
| 3 | `create index if not exists` |
| 4 | PK sempre UUID com `gen_random_uuid()` |
| 5 | RLS habilitado em TODAS as tabelas |
| 6 | Timestamps com `timestamptz` e `default now()` |
| 7 | FK com `on delete` adequado |
| 8 | Após aplicada, migration é IMUTÁVEL |

## EXEMPLOS REAIS

Ver migrations 00001 a 00017 em `crm/supabase/migrations/`.

---

## REFERÊNCIAS

- DOC-0044_DATABASE_STANDARD.md
- DOC-0072_DATABASE_CONVENTIONS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do template |

---

*Fim do documento.*
