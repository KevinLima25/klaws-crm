# CONVENÇÕES DE API

**Documento ID:** DOC-0073
**Nome:** API_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções para criação e manutenção de APIs no KLAWS CRM.

---

## ROTAS

| Convenção | Regra | Exemplo |
|-----------|-------|---------|
| Prefixo | `/api/v1/` para endpoints estáveis | `/api/v1/customers` |
| Recursos | Plural | `/customers`, `/documents`, `/employees` |
| Parâmetros | `[id]` (Next.js convention) | `/customers/[id]` |
| Sub-recursos | Aninhados | `/customers/[id]/contacts` |
| Ações | POST no recurso | `/customers/[id]/status`, `/appointments/[id]/cancel` |
| Internos | `/api/v1/internal/` | `/api/v1/internal/communication/inbound` |
| Dev | `/api/dev/` | `/api/dev/apply-migration` |

## MÉTODOS HTTP

| Método | Operação | Código Sucesso |
|--------|----------|----------------|
| GET | Leitura | 200 |
| POST | Criação / Ação | 201 (criação) / 200 (ação) |
| PUT | Atualização total | 204 |
| PATCH | Atualização parcial | 204 |
| DELETE | Remoção | 204 |

## RESPOSTAS

```json
// Sucesso
{ "data": { ... } }

// Sucesso com lista
{ "data": [ ... ] }

// Erro
{ "code": "ERROR_CODE", "message": "Descrição" }
```

## ARQUIVOS

```
src/app/api/v1/{recurso}/route.ts
src/app/api/v1/{recurso}/[id]/route.ts
src/app/api/v1/{recurso}/[id]/{sub}/route.ts
```

## CLIENTES (FRONTEND)

Cada módulo deve ter seu cliente API em `src/lib/{modulo}/client.ts`:
```typescript
export async function fetchCustomers() {
  const res = await fetch("/api/v1/customers")
  return res.json()
}
```

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
