# APIs EXTERNAS

**Documento ID:** DOC-0201
**Nome:** EXTERNAL_APIS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as APIs externas consumidas pelo KLAWS CRM.

---

## SUPABASE (POSTGREST)

### Base URL
```
https://wbmljquydsatacqerlzv.supabase.co
```

### REST API (PostgREST)
```http
GET /rest/v1/{tabela}?select=col1,col2&limit=10
Authorization: Bearer {JWT}
apikey: {ANON_KEY}
```

| Método | Path | Função |
|--------|------|--------|
| GET | /rest/v1/{tabela} | Listar registros |
| POST | /rest/v1/{tabela} | Criar registro |
| PATCH | /rest/v1/{tabela}?id=eq.{id} | Atualizar |
| DELETE | /rest/v1/{tabela}?id=eq.{id} | Deletar |
| GET | /rest/v1/rpc/{funcao} | Chamar RPC |

### Auth API
```http
POST /auth/v1/token?grant_type=password
Content-Type: application/json
apikey: {ANON_KEY}

{ "email": "...", "password": "..." }
```

### Storage API
```http
POST /storage/v1/object/{bucket}/{path}
GET /storage/v1/object/public/{bucket}/{path}
DELETE /storage/v1/object/{bucket}/{path}
```

---

## WAHA (WHATSAPP API)

### Base URL
```
http://localhost:3000
```

### Endpoints
| Método | Path | Headers | Função |
|--------|------|---------|--------|
| GET | /health | x-api-key | Healthcheck |
| GET | /api/sessions | x-api-key | Listar sessões |

### Autenticação
```http
x-api-key: klaws-waha-api-key-2026
```

---

## OCR SERVICE

### Base URL
```
http://localhost:3002
```

### Endpoints
| Método | Path | Body | Resposta |
|--------|------|------|----------|
| POST | /ocr | { base64Image: "data:image/...;base64,..." } | { text, engine } |
| GET | /health | — | { status: "ok" } |

---

## N8N WEBHOOKS

### Base URL (Docker)
```
http://n8n:5678
```

### Webhooks Ativos
| Método | Path | Workflow |
|--------|------|----------|
| GET | /webhook/test-simple | TEST_SIMPLE |
| POST | /webhook/crm-chat | CRM Chat |
| POST | /webhook/comprovante | Agente_Comprovante |
| POST | /webhook/waha | WAHA Webhook |
| GET | /webhook/test-helpers | TEMP_HELPERS_TEST |
| GET | /webhook/test-auth | TEMP_TEST_AUTH |

---

## REFERÊNCIAS

- DOC-0203_SUPABASE.md — Arquitetura Supabase
- DOC-0204_N8N.md — Arquitetura n8n
- DOC-0207_WAHA.md — Arquitetura WAHA
- DOC-0208_AI.md — Arquitetura OCR

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



