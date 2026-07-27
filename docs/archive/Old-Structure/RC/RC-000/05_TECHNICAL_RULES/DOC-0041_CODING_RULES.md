# REGRAS TÉCNICAS — DESENVOLVIMENTO

**Documento ID:** DOC-0041
**Nome:** CODING_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras técnicas obrigatórias para desenvolvimento no KLAWS CRM, aplicáveis a toda implementação no projeto.

---

## REGRAS GERAIS

| # | Regra | Descrição |
|---|-------|-----------|
| DEV-001 | TypeScript obrigatório | Todo código novo deve ser escrito em TypeScript (strict mode) |
| DEV-002 | Clean Architecture | Módulos devem seguir a estrutura application/domain/infrastructure/api |
| DEV-003 | Imutabilidade de migrações | Migrações aplicadas nunca são editadas. Correções = novas migrations |
| DEV-004 | Sem secrets no código | Nenhuma chave, token ou senha pode ser hardcoded |
| DEV-005 | RLS obrigatório | Toda tabela nova deve ter RLS habilitado e policies definidas |
| DEV-006 | UUID como PK | Toda tabela nova deve usar UUID v4 como primary key |
| DEV-007 | Timestamps obrigatórios | Toda tabela deve ter created_at (e updated_at quando mutável) |
| DEV-008 | Soft delete padrão | Tabelas com registros críticos devem ter archived_at/deleted_at |
| DEV-009 | Idempotência | Operações críticas devem ter chave de idempotência |
| DEV-010 | Sem binários no banco | SHA-256 no banco, arquivos no Supabase Storage |

---

## REGRAS PROIBIDAS

| # | Regra | Motivo |
|---|-------|--------|
| PRO-001 | Não usar `any` em TypeScript | Viola strict mode |
| PRO-002 | Não usar `var` | Usar const/let |
| PRO-003 | Não editar migration aplicada | Viola controle de versão |
| PRO-004 | Não expor service_role_key ao client | Risco de segurança |
| PRO-005 | Não desabilitar RLS em tabelas | Viola política de segurança |
| PRO-006 | Não usar BLOB/bytea para arquivos | Storage é para arquivos |
| PRO-007 | Não fazer soft delete sem archived_at | Rastreabilidade perdida |

---

## PADRÕES DE CÓDIGO

### TypeScript
```typescript
// strict: true no tsconfig.json
// Path alias: @/ → src/*
import { createClient } from "@/lib/supabase/server"
```

### Async/Await
```typescript
// Preferir async/await sobre .then()/.catch()
async function execute() {
  const result = await operation()
  return result
}
```

### Error Handling
```typescript
// Usar try/catch com error types específicos
try {
  await operation()
} catch (err: unknown) {
  throw new Error(`operation_failed:${err.message}`)
}
```

---

## CRITÉRIOS DE ACEITE

- Todo código novo utiliza TypeScript strict mode
- Nenhuma ocorrência de `any` no código-fonte
- Clean Architecture seguida em todos os módulos
- Nenhuma migration aplicada é editada
- RLS habilitado em todas as tabelas novas
- UUID v4 como primary key em todas as tabelas novas
- Timestamps e soft delete implementados conforme regras
- Nenhum secret hardcoded no código
- Nenhum binário armazenado no banco de dados

---

## REFERÊNCIAS

- tsconfig.json (strict mode, paths)
- ARCHITECTURE_BASELINE.md (Seção 21 — Padrões Obrigatórios)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
