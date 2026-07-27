# CONVENÇÕES DE VARIÁVEIS DE AMBIENTE

**Documento ID:** DOC-0078
**Nome:** ENVIRONMENT_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções para variáveis de ambiente no KLAWS CRM.

---

## PREFIXOS

| Prefixo | Uso | Exemplo |
|---------|-----|---------|
| `NEXT_PUBLIC_` | Exposto ao client-side (browser) | `NEXT_PUBLIC_SUPABASE_URL` |
| `SUPABASE_` | Configuração do Supabase | `SUPABASE_SERVICE_ROLE_KEY` |
| `N8N_` | Configuração do n8n | `N8N_ENCRYPTION_KEY` |
| `WAHA_` | Configuração do WAHA | `WAHA_API_KEY` |
| `WHATSAPP_` | Configuração WhatsApp | `WHATSAPP_HOOK_URL` |
| `OCR_` | Configuração OCR | `OCR_SPACE_API_KEY` |

## ARQUIVOS

| Arquivo | Ambiente | Gitignored |
|---------|----------|------------|
| `.env` | Infraestrutura (Docker) | ✅ Sim |
| `.env.local` | CRM (Next.js) | ✅ Sim (`*.env.local`) |
| `.env.example` | Template/documentação | ❌ Não |

## VARIÁVEIS ATUAIS

### CRM (`crm/.env.local`)
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_N8N_WEBHOOK_URL
N8N_API_KEY
```

### Infraestrutura (`infrastructure/.env`)
```
N8N_ENCRYPTION_KEY
OCR_SPACE_API_KEY
WAHA_DASHBOARD_USERNAME
WAHA_DASHBOARD_PASSWORD
WHATSAPP_SWAGGER_USERNAME
WHATSAPP_SWAGGER_PASSWORD
WAHA_API_KEY
```

## REGRAS

| # | Regra |
|---|-------|
| ENV-001 | Secrets nunca devem ser hardcoded no código |
| ENV-002 | `*.env.local` está no .gitignore |
| ENV-003 | `NEXT_PUBLIC_` prefixo para variáveis públicas |
| ENV-004 | Service role key nunca exposta ao client |

---

## REFERÊNCIAS

- `crm/.env.local` — Configuração atual
- `infrastructure/.env` — Configuração Docker

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
