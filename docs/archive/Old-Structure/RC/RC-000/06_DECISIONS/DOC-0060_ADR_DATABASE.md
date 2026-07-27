# ADR-010: Estrutura de Migrações e Banco

**Documento ID:** DOC-0060
**Nome:** ADR_DATABASE
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-010 |
| **Título** | Estrutura de Migrações e Banco |
| **Status** | APPROVED |
| **Data** | 2026-07-17 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

Necessidade de gerenciar a evolução do esquema do banco de dados de forma controlada e rastreável.

## PROBLEMA

Definir a estratégia de migrações, nomenclatura, tipos de dados e políticas de segurança.

## DECISÕES TÉCNICAS CONSOLIDADAS

### Migrações
| Decisão | Valor |
|---------|-------|
| Formato | Arquivos SQL sequenciais |
| Nomenclatura | `{NNNN}_{descricao}.sql` |
| Imutabilidade | Migrações aplicadas nunca são editadas |
| Correções | Novas migrações |
| Total aplicado | 17 (0001-0016 + 0017 seed) |

### Tipos de Dados
| Elemento | Padrão |
|----------|--------|
| Primary Keys | UUID v4 (`gen_random_uuid()`) |
| Timestamps | `timestamptz` (com timezone) |
| Valores financeiros | `numeric(14,2)` |
| JSON | `jsonb` |
| Soft delete | `archived_at timestamptz` |
| Enums | Tipos personalizados prefixados pelo módulo |

### Segurança
| Decisão | Valor |
|---------|-------|
| RLS | Obrigatório em 100% das tabelas |
| SELECT | `auth.role() = 'authenticated'` (padrão) |
| Escrita | Autenticado + cargo específico (quando necessário) |
| Auditoria | Append-only, sem UPDATE/DELETE |

### Nomenclatura
| Elemento | Padrão |
|----------|--------|
| Tabelas | snake_case, plural |
| Colunas | snake_case |
| FKs | `{tabela}_id` |
| Indexes | `idx_{tabela}_{coluna}` |
| Unique | `uq_{tabela}_{colunas}` |
| Triggers | `trg_{descricao}` |
| Policies | `"{tabela}_{operacao}"` |

---

## JUSTIFICATIVA

- Consistência entre todas as tabelas (59 tabelas seguem os mesmos padrões)
- Rastreabilidade através de migrações versionadas
- Segurança em nível de linha com RLS em todas as tabelas

---

## REFERÊNCIAS

- `crm/supabase/migrations/` — 17 arquivos de implementação
- DOC-0044_DATABASE_STANDARD.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*
