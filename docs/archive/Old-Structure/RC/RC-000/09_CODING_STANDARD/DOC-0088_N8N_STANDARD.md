# PADRÃO DE CÓDIGO — N8N WORKFLOWS

**Documento ID:** DOC-0088
**Nome:** N8N_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o padrão para workflows n8n no KLAWS CRM.

---

## ESTRUTURA DE WORKFLOW

```
[Webhook Trigger]
      ↓
[HTTP Request / Supabase / Function]
      ↓
[Response / Webhook]
```

## PADRÃO DE WEBHOOK

| Elemento | Padrão |
|----------|--------|
| Path | `/webhook/{nome}` |
| Método | POST (recebimento) |
| Content-Type | application/json |
| Auth | API Key ou IP whitelist |

## PADRÃO DE CREDENCIAIS

| Tipo | Uso |
|------|-----|
| OAuth2 | Google Drive, Google Calendar |
| API Key | Gemini, Telegram, Supabase |
| Header Auth | Supabase Service Role |

## WORKFLOWS DE REFERÊNCIA

### CRM Chat (WFCRM001chat01)
```yaml
Trigger: POST /webhook/crm-chat
Steps:
  1. Receber mensagem
  2. Classificar com Gemini IA
  3. Rotear para fila
  4. Responder via webhook
```

### Agente_Comprovante (WFCRM001comp01)
```yaml
Trigger: POST /webhook/comprovante
Steps:
  1. Extrair anexo
  2. Converter para base64
  3. Chamar OCR Service (POST /ocr)
  4. Processar texto extraído
  5. Armazenar no Supabase
```

### WAHA Webhook (8SXdF8J3lkwJOJXH)
```yaml
Trigger: POST /webhook/waha (from WAHA)
Steps:
  1. Receber evento message.any
  2. Encaminhar para CRM Chat workflow
```

## ANTI-PADRÕES

- ❌ Credenciais hardcoded no workflow
- ❌ Workflows sem tratamento de erro
- ❌ Loops infinitos sem max executions

---

## REFERÊNCIAS

- DOC-0204_N8N.md — Arquitetura n8n
- DOC-0076_N8N_CONVENTIONS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



