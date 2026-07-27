# REGRAS TÉCNICAS — APIS

**Documento ID:** DOC-0045
**Nome:** API_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os padrões técnicos obrigatórios para APIs no KLAWS CRM.

---

## ESTRUTURA DE ROTA

```typescript
// src/app/api/v1/{recurso}/route.ts
import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/documents/api/http"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    // ... lógica
    return apiOk(data)
  } catch (err: any) {
    return apiError("ERROR_CODE", err.message, 500)
  }
}
```

---

## PADRÃO DE RESPOSTA

### Sucesso
```json
{
  "data": { ... }
}
```

### Erro
```json
{
  "code": "ERROR_CODE",
  "message": "Descrição do erro"
}
```

### Códigos de Status
| Código | Uso |
|--------|-----|
| 200 | GET, POST (sucesso) |
| 201 | POST (criação) |
| 204 | DELETE, PUT (sem conteúdo) |
| 400 | Erro de validação |
| 401 | Não autenticado |
| 403 | Não autorizado |
| 404 | Recurso não encontrado |
| 409 | Conflito (ex: duplicidade) |
| 422 | Entidade não processável |
| 500 | Erro interno |

---

## AUTENTICAÇÃO

```typescript
// Todas as rotas (exceto login) devem usar createClient() SSR
const supabase = await createClient()
const { data: { user } } = await supabase.auth.getUser()
if (!user) return apiError("UNAUTHORIZED", "Não autenticado", 401)
```

---

## AUTORIZAÇÃO

```typescript
// Extrair contexto do funcionário
import { extractDocumentActorContext } from "@/modules/documents/application/auth"

const actor = await extractDocumentActorContext(supabase)
// actor.employeeId, actor.role
```

---

## ROTAS INTERNAS

Endpoints entre serviços (n8n → CRM):
```
/api/v1/internal/communication/inbound     # Mensagens recebidas
/api/v1/internal/customers/sync            # Sincronia de clientes
/api/v1/internal/documents/processing/callback  # Callback de processamento
```

Não exigem autenticação de usuário (autenticadas via API key).

---

## ROTAS DE DESENVOLVIMENTO

```
/api/dev/apply-migration    # Aplicar migration (apenas em development)
```

---

## CRIAÇÃO DE NOVAS ROTAS

| Passo | Descrição |
|-------|-----------|
| 1 | Criar diretório em `/api/v1/{recurso}/` |
| 2 | Criar `route.ts` com funções exportadas (GET, POST, etc.) |
| 3 | Criar `lib/{modulo}/client.ts` para consumo do frontend |
| 4 | Documentar no RC-000/11_APIS |
| 5 | Testar via curl ou script |

---

## REFERÊNCIAS

- Código: `src/app/api/v1/` (72 endpoints de referência)
- DOC-0011_APIS.md — Documentação das APIs

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
