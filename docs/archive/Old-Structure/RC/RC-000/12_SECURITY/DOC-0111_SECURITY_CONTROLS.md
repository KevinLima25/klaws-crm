# CONTROLES DE SEGURANÇA

**Documento ID:** DOC-0111
**Nome:** SECURITY_CONTROLS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar todos os controles de segurança implementados, parciais e planejados no KLAWS CRM.

---

## MATRIZ DE CONTROLES

### Implementados ✅

| ID | Controle | Ameaça Mitigada | Implementação |
|----|----------|----------------|---------------|
| CTRL-001 | Autenticação via Supabase Auth | Acesso não autorizado | JWT + SSR cookies |
| CTRL-002 | RLS em 59/59 tabelas | Acesso não autorizado a dados | Policies PostgreSQL |
| CTRL-003 | HttpOnly cookies | XSS (cookie theft) | Supabase SSR |
| CTRL-004 | Content Security Policy | XSS/injection | middleware (proxy.ts) |
| CTRL-005 | X-Frame-Options: DENY | Clickjacking | middleware |
| CTRL-006 | X-Content-Type-Options | MIME sniffing | middleware |
| CTRL-007 | Referrer-Policy | Information leakage | middleware |
| CTRL-008 | Session refresh automático | Sessão expirada | Supabase SSR |
| CTRL-009 | Service role key server-side only | Exposição de privilégio admin | admin.ts apenas server |
| CTRL-010 | .env.local no .gitignore | Commit de secrets | .gitignore configurado |
| CTRL-011 | UUID como PK (não serial) | Enumeração de IDs | Todas as tabelas |
| CTRL-012 | Soft delete (archived_at) | Perda acidental de dados | Tabelas críticas |
| CTRL-013 | Auditoria append-only | Alteração não autorizada de logs | 6 tabelas de auditoria |
| CTRL-014 | Autorização por cargo (3 camadas) | Privilégio excessivo | RLS + Application + Middleware |
| CTRL-015 | Idempotência em operações críticas | Duplicidade | Conciliação, mensagens |

### Parciais ⚠️

| ID | Controle | Status | Gap |
|----|----------|--------|-----|
| CTRL-016 | SSL/HTTPS | ❌ Não implementado | Sem certificado |
| CTRL-017 | Reverse proxy | ❌ Não implementado | Portas expostas |
| CTRL-018 | Rotação de chaves | ❌ Não implementado | Service role + n8n key originais |
| CTRL-019 | Monitoramento/alertas | ❌ Não implementado | Sem Prometheus/Grafana |
| CTRL-020 | Rate limiting | ❌ Não implementado | Sem proteção contra brute force |
| CTRL-021 | Backup automatizado | ⚠️ Scripts existem | Sem scheduler ativo |
| CTRL-022 | Teste de penetração | ❌ Não realizado | Risco desconhecido |

---

## SEGREGAÇÃO DE FUNÇÕES (SOD)

| Cargo | Acesso a Dados Cliente | Acesso a Financeiro | Acesso a Admin |
|-------|----------------------|--------------------|----------------|
| super_admin | ✅ Total | ✅ Total | ✅ Total |
| gerente | ✅ Total | ✅ Total | ✅ Parcial |
| conciliador | ✅ Leitura | ✅ Conciliação | ❌ |
| assistente_financeiro | ✅ Leitura | ✅ Parcial | ❌ |
| lider_vendas | ✅ CRUD | ❌ | ❌ |
| demais cargos | ✅ Leitura (parcial) | ❌ | ❌ |

---

## PRINCÍPIO DO MENOR PRIVILÉGIO

| Camada | Aplicação |
|--------|-----------|
| Banco (RLS) | Usuário vê apenas dados que precisa |
| Application (Auth) | Funcionário executa apenas ações autorizadas |
| API (Middleware) | Rotas protegidas por autenticação |
| Storage | Buckets públicos mas arquivos referenciados por ID |

---

## REFERÊNCIAS

- DOC-0012_SECURITY.md — Documentação principal
- DOC-0100_RLS_POLICIES.md — RLS detalhado
- DOC-0038_PERMISSIONS.md — RBAC

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
