# CONVENÇÕES DE SEGURANÇA E AUDITORIA

**Documento ID:** DOC-0080
**Nome:** SECURITY_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções de segurança e auditoria no KLAWS CRM.

---

## AUTENTICAÇÃO

| Convenção | Regra |
|-----------|-------|
| Login | email + password → Supabase Auth |
| Sessão | Cookies httpOnly (SSR) |
| API | createClient() SSR → valida sessão |
| Middleware | proxy.ts → redirect não autenticados |
| Logout | Limpar cookies → 204 No Content |

## AUTORIZAÇÃO

```
3 Camadas:
1. RLS (banco) — Filtra linhas por role
2. Application Auth (código) — Verifica permissões
3. Middleware (Next.js) — Redireciona não autenticados
```

## RLS (ROW LEVEL SECURITY)

| Convenção | Descrição |
|-----------|-----------|
| Obrigatório | 59/59 tabelas com RLS |
| Nomenclatura | `"{tabela}_{operacao}"` |
| SELECT | `auth.role() = 'authenticated'` |
| INSERT/UPDATE | Autenticado + cargo quando necessário |
| Auditoria | Append-only, sem UPDATE/DELETE |

## CHAVES E SECRETs

| Chave | Uso | Onde |
|-------|-----|------|
| Anon Key | Client-side | .env.local (NEXT_PUBLIC_) |
| Service Role | Server-side | .env.local (nunca exposta) |
| n8n API Key | n8n → CRM | .env.local |
| N8N Encryption | Criptografia n8n | infrastructure/.env |

## AUDITORIA

| Convenção | Descrição |
|-----------|-----------|
| Tabelas | 6 tabelas de auditoria |
| Estrutura | id, event_type, payload (jsonb), created_at |
| Imutabilidade | Append-only, sem UPDATE/DELETE |
| Acesso | Apenas cargos autorizados (RLS) |

## LOGS

| Tipo | Local |
|------|-------|
| Aplicação | Docker stdout (container logs) |
| Auditoria | Tabelas do banco |
| n8n | n8n Event Logs (SQLite) |

---

## REFERÊNCIAS

- DOC-0012_SECURITY.md
- DOC-0039_AUDIT.md
- DOC-0047_LOGGING.md
- DOC-0048_SECURITY.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
