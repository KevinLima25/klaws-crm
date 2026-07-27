# BANCO DE DADOS — TABELAS CORE

**Documento ID:** DOC-0092
**Nome:** CORE_TABLES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as tabelas core do sistema KLAWS CRM.

---

## profiles

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK, FK → auth.users(id) ON DELETE CASCADE |
| email | TEXT | NOT NULL |
| full_name | TEXT | |
| avatar_url | TEXT | |
| cargo | TEXT | (adicionado na migration 00002) |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() |

**Trigger:** `on_auth_user_created` — Cria profile automaticamente após signup.
**RLS:** SELECT/INSERT/UPDATE WHERE auth.uid() = id.

---

## chat_messages

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK, DEFAULT gen_random_uuid() |
| user_id | UUID | NOT NULL, FK → auth.users(id) ON DELETE CASCADE |
| sender | TEXT | NOT NULL, CHECK(IN 'user','bot') |
| message | TEXT | NOT NULL |
| source | TEXT | DEFAULT 'web_crm' |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() |

**RLS:** SELECT/INSERT WHERE auth.uid() = user_id.

---

## funcionarios (LEGACY)

Tabela preexistente, referenciada em RLS policies. Colunas migradas (migration 00002): `email`, `cargo`.

---

## agentes_config

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK, DEFAULT gen_random_uuid() |
| cargo | TEXT | NOT NULL |
| agente | TEXT | NOT NULL, CHECK(IN 'comprovante','conciliacao','atendimento') |
| enabled | BOOLEAN | NOT NULL, DEFAULT true |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() |

**Unique:** (cargo, agente)
**Seed:** 17 registros.

---

## comprovantes

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK, DEFAULT gen_random_uuid() |
| user_id | UUID | FK → auth.users(id) ON DELETE SET NULL |
| nome_pagador | TEXT | |
| valor | NUMERIC(10,2) | |
| status | TEXT | DEFAULT 'pendente', CHECK(status IN (...)) |
| arquivo_drive_id | TEXT | |
| confidence_score | NUMERIC(5,2) | |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() |

**RLS:** Usuário vê próprios; ASSISTENTE FINANCEIRO/GERENTE vêem todos.

---

## message_buffer

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK, DEFAULT gen_random_uuid() |
| user_id | UUID | NOT NULL, FK → auth.users(id) ON DELETE CASCADE |
| message | TEXT | DEFAULT '' |
| file_data | BYTEA | |
| processed | BOOLEAN | NOT NULL, DEFAULT false |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() |

---

## importacoes

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK, DEFAULT gen_random_uuid() |
| user_id | UUID | FK → auth.users(id) ON DELETE SET NULL |
| origem | TEXT | NOT NULL |
| valor | NUMERIC(14,2) | |
| data_pagamento | DATE | |
| observacao | TEXT | (migration 00005) |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() |

---

## units, departments

| Tabela | Colunas | Uso |
|--------|---------|-----|
| units | id, code (UNIQUE), name, is_active | Unidades organizacionais |
| departments | id, code (UNIQUE), name, is_active | Departamentos (seed: vendas, cobranca, financeiro, suporte) |

**RLS:** SELECT authenticated; INSERT/UPDATE apenas GERENTE/ASSISTENTE FINANCEIRO.

---

## REFERÊNCIAS

- DOC-0091_DATABASE_OVERVIEW.md
- Migrations 00001-00005

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
