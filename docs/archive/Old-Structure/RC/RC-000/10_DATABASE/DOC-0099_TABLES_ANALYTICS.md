# BANCO DE DADOS — ANALYTICS

**Documento ID:** DOC-0099
**Nome:** ANALYTICS_TABLES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as tabelas do módulo de analytics (migration 00016).

---

## TABELAS (3)

### metric_definitions
Definição das métricas disponíveis.

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK |
| code | TEXT | UNIQUE, NOT NULL |
| name | TEXT | NOT NULL |
| description | TEXT | |
| value_type | TEXT | NOT NULL, CHECK(IN numeric,percentage,currency,duration,json) |
| is_active | BOOLEAN | DEFAULT true |

### metric_snapshots
Valores das métricas por período.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| metric_id | UUID FK → metric_definitions |
| scope_type | TEXT CHECK(IN global,employee,department,period) |
| scope_id | UUID |
| period_start | TIMESTAMPTZ NOT NULL |
| period_end | TIMESTAMPTZ NOT NULL |
| value_numeric | NUMERIC |
| value_json | JSONB |

### ranking_snapshots
Rankings por período.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| ranking_code | TEXT NOT NULL |
| period_start | TIMESTAMPTZ NOT NULL |
| period_end | TIMESTAMPTZ NOT NULL |
| entries | JSONB NOT NULL |

---

## POLICIES RLS

- SELECT/INSERT: true (aberto para autenticados)

---

## FLUXO

```
1. Definição de métricas (metric_definitions)
2. Coleta periódica → metric_snapshots
3. Rankings → ranking_snapshots
4. Consumo via GET /api/v1/analytics/*
```

---

## REFERÊNCIAS

- Migration: `00016_analytics_core.sql`
- Módulo: `src/modules/analytics/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
