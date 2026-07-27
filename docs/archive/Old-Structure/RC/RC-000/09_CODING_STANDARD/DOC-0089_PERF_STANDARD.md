# PADRÃO DE CÓDIGO — PERFORMANCE

**Documento ID:** DOC-0089
**Nome:** PERFORMANCE_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os padrões de performance para o KLAWS CRM.

---

## REQUISIÇÕES SUPABASE

| Operação | Alvo | Medido |
|----------|------|--------|
| SELECT simples | < 100ms | 40ms |
| INSERT simples | < 200ms | — |
| Autenticação | < 500ms | ~200ms |
| Batch (10 reqs) | < 2000ms | 400ms (40ms avg) |

## PADRÕES

| # | Padrão | Descrição |
|---|--------|-----------|
| PERF-001 | SELECT com `limit` obrigatório em listagens |
| PERF-002 | SELECT com colunas específicas (`select("id, name")`) |
| PERF-003 | Indexar FKs e colunas de filtro |
| PERF-004 | Evitar N+1 queries (usar join ou select relacionado) |
| PERF-005 | Usar `single()` quando esperar 1 resultado |

## EXEMPLOS

```typescript
// ✅ Bom: colunas específicas, limit
await supabase
  .from("customers")
  .select("id, full_name, status")
  .eq("status", "active")
  .limit(20)
  .order("created_at", { ascending: false })

// ❌ Ruim: select *, sem limit
await supabase
  .from("customers")
  .select("*")
```

## ÍNDICES RECOMENDADOS

| Tipo | Quando |
|------|--------|
| B-tree | FKs e colunas de filtro |
| Partial unique | Unicidade condicional (WHERE archived_at IS NULL) |
| GIN (trgm) | Full-text search em nomes |
| Composto | Filtros compostos frequentes |

## ANTI-PADRÕES

```typescript
// ❌ N+1: query dentro de loop
for (const id of ids) {
  await supabase.from("customers").select("*").eq("id", id)
}

// ✅ Correto: IN filter
await supabase.from("customers").select("*").in("id", ids)
```

---

## REFERÊNCIAS

- HOMOLOGACAO_FINAL.md — Resultados de performance
- Supabase query performance (dashboard)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
