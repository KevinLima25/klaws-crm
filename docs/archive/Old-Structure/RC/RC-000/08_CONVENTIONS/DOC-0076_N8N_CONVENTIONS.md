# CONVENÇÕES DE WORKFLOWS N8N

**Documento ID:** DOC-0076
**Nome:** N8N_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções para criação e manutenção de workflows no n8n.

---

## IDENTIFICAÇÃO DE WORKFLOWS

| Convenção | Formato | Exemplo |
|-----------|---------|---------|
| ID do workflow | `WFCRM{NNN}{nome}{NN}` | `WFCRM001chat01` |
| Nome | Descritivo em português | `CRM Chat (Simplified Webhook)` |

## WEBHOOKS

| Convenção | Regra | Exemplo |
|-----------|-------|---------|
| Path | Minúsculo, hífen | `/webhook/crm-chat` |
| Método | Conforme operação | POST para recebimento |
| Content-Type | application/json | — |

## WORKFLOWS EXISTENTES

| ID | Nome | Webhook |
|----|------|---------|
| WFCRM001chat01 | CRM Chat | POST /webhook/crm-chat |
| WFCRM001comp01 | Agente_Comprovante | POST /webhook/comprovante |
| 8SXdF8J3lkwJOJXH | WAHA Webhook | POST /webhook/waha |
| UH5kg99biTCqPZ1F | Agente_Agendamento | — |

## CREDENCIAIS

As credenciais são gerenciadas dentro do n8n via interface:

| Nome | Tipo | Finalidade |
|------|------|------------|
| Google Drive account | OAuth2 | Documentos |
| Google Calendar account | OAuth2 | Agenda |
| Google Gemini(PaLM) Api | API Key | IA |
| Supabase API (service_role) | HTTP Header | Banco |
| Bot Agendamento | API Key | Telegram |

---

## REFERÊNCIAS

- DOC-0204_N8N.md — Arquitetura n8n
- n8n database — 8 workflows implementados

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



