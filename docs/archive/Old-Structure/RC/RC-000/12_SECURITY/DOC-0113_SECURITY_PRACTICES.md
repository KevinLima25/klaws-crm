# PRÁTICAS DE SEGURANÇA

**Documento ID:** DOC-0113
**Nome:** SECURITY_PRACTICES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as práticas obrigatórias e proibidas de segurança no KLAWS CRM.

---

## PRÁTICAS OBRIGATÓRIAS

| # | Prática | Descrição |
|---|---------|-----------|
| SP-001 | RLS obrigatório | Toda tabela deve ter RLS habilitado |
| SP-002 | Autenticação obrigatória | Todo endpoint (exceto login) requer sessão |
| SP-003 | Senha mínima 6 caracteres | Validação no servidor |
| SP-004 | Session cookie httpOnly | Sem acesso via JavaScript |
| SP-005 | Service role key server-side | Nunca exposta ao client |
| SP-006 | Secrets em .env.local | Gitignorado por *.env.local |
| SP-007 | UUID como PK | Evita enumeração |
| SP-008 | Auditoria append-only | Logs imutáveis |
| SP-009 | Soft delete | archived_at para exclusão lógica |
| SP-010 | Validação de entrada | Nunca confiar em dados do client |
| SP-011 | Tipo UUID como PK | Evita enumeração de IDs |

## PRÁTICAS PROIBIDAS

| # | Prática | Risco |
|---|---------|-------|
| SP-P01 | Desabilitar RLS em produção | Exposição total de dados |
| SP-P02 | Hardcode de secrets no código | Vazamento em repositório |
| SP-P03 | Expor service_role_key ao client | Acesso administrativo |
| SP-P04 | Usar serial integer como PK | Enumeração de registros |
| SP-P05 | Deletar fisicamente registros críticos | Perda de rastreabilidade |
| SP-P06 | Editar migration aplicada | Inconsistência entre ambientes |
| SP-P07 | SQL injection (concatenação) | Acesso não autorizado ao banco |
| SP-P08 | Logar dados sensíveis | Exposição de senhas/tokens |

---

## GESTÃO DE CREDENCIAIS

| Credencial | Armazenamento | Rotação | Acesso |
|-----------|--------------|---------|--------|
| Supabase Service Role Key | crm/.env.local | ❌ Pendente | Server-side (admin.ts) |
| Supabase Anon Key | crm/.env.local (NEXT_PUBLIC_) | ❌ Pendente | Client-side |
| n8n API Key | crm/.env.local | ❌ Pendente | Server-side |
| n8n Encryption Key | infrastructure/.env | — | n8n container |
| WAHA API Key | infrastructure/.env | — | WAHA container |

---

## PROTEÇÃO DE DADOS PESSOAIS (LGPD)

| Controle | Status |
|----------|--------|
| Consentimento de contato (consent_at) | ✅ Implementado |
| Soft delete para exclusão | ✅ Implementado |
| Auditoria de acesso a dados | ✅ Implementado |
| Criptografia em trânsito (SSL) | ❌ Pendente |
| Política de retenção de dados | ❌ Pendente |
| Classificação de dados | ❌ Pendente |

---

## LOGS DE SEGURANÇA

| Evento | Logado em | Retenção |
|--------|-----------|----------|
| Login | Supabase Auth Logs | Indeterminado |
| Logout | — | — |
| Acesso a documento | document_audit_events | Indeterminado |
| Mudança de status | customer_status_history | Indeterminado |
| Ação administrativa | employee_audit_events | Indeterminado |
| Falha de autenticação | Supabase Auth Logs | Indeterminado |

---

## REFERÊNCIAS

- DOC-0012_SECURITY.md
- DOC-0111_SECURITY_CONTROLS.md
- DOC-0112_SECURITY_RISKS.md
- DOC-0048_SECURITY.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
