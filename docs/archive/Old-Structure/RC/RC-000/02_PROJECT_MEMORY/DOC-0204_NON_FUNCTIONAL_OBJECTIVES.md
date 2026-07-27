# OBJETIVOS NÃO FUNCIONAIS

**Documento ID:** DOC-0015
**Nome:** NON_FUNCTIONAL_OBJECTIVES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar os requisitos não funcionais do sistema KLAWS CRM, incluindo performance, segurança, disponibilidade e manutenibilidade.

---

## REQUISITOS DE PERFORMANCE

### API REST (Supabase PostgREST)
| Operação | Alvo | Medido |
|----------|------|--------|
| SELECT simples | < 100ms | 40ms avg |
| INSERT simples | < 200ms | — |
| Autenticação (login) | < 500ms | 130-424ms |
| Webhook n8n (CRM Chat) | < 5000ms | 3551ms |

### OCR
| Operação | Alvo | Medido |
|----------|------|--------|
| Extração de imagem simples | < 5000ms | — |
| Validação (sem imagem) | < 100ms | Imediato |

---

## REQUISITOS DE SEGURANÇA

| Requisito | Status | Evidência |
|-----------|--------|-----------|
| RLS em todas as tabelas | ✅ | 59 tabelas com RLS |
| Autenticação obrigatória | ✅ | JWT + SSR cookies |
| CSP headers | ✅ | Middleware proxy.ts |
| Secrets em .env.local | ⚠️ | .env.local gitignorado |
| Service role key server-side | ⚠️ | Usada em admin.ts + supabase-storage-drive.ts |
| Rotação de chaves | ❌ | Pendente para produção |
| SSL | ❌ | Pendente para produção |

---

## REQUISITOS DE DISPONIBILIDADE

| Serviço | Healthcheck | Tempo desde início |
|---------|-------------|-------------------|
| CRM | wget /login (30s) | ~26h sem restart |
| n8n | wget /healthz (30s) | ~27h sem restart |
| OCR Service | wget /health (30s) | ~27h sem restart |
| WAHA | wget /health + API Key (30s) | ~2h sem restart |

### Healthcheck Configurations
- Todos os serviços: interval=30s, timeout=10s, retries=3
- n8n e WAHA: start_period=40s
- CRM: start_period=30s
- OCR: start_period=10s

---

## REQUISITOS DE MANUTENIBILIDADE

| Aspecto | Status | Detalhe |
|---------|--------|---------|
| Arquitetura modular | ✅ | 7 módulos Clean Architecture |
| Documentação | ✅ | RC Framework completo |
| TypeScript estrito | ✅ | strict: true |
| Testes unitários | ✅ | Vitest |
| Testes e2e | ✅ | Playwright |
| Convenções de código | ✅ | RC-000/08_CONVENTIONS |
| Migrações versionadas | ✅ | 16 + 1 seed |

---

## REQUISITOS DE AUDITABILIDADE

| Aspecto | Status | Tabelas |
|---------|--------|---------|
| Documentos | ✅ | document_audit_events |
| Funcionários | ✅ | employee_audit_events |
| Comunicação | ✅ | communication_events |
| Agendamento | ✅ | appointment_events |
| Clientes | ✅ | customer_status_history |
| Conciliação | ✅ | conciliacao_logs |

---

## REQUISITOS DE PORTABILIDADE

| Aspecto | Status |
|---------|--------|
| Containerizado (Docker) | ✅ |
| Dependência externa mínima | ⚠️ (Supabase cloud) |
| Sem lock-in de cloud | ⚠️ (Supabase pode ser self-hosted) |
| Sem dependência de HW específico | ✅ |

---

## HISTÓRICO DE VERSÕES

| Documento | Versão | Data |
|-----------|--------|------|
| DOC-0015 | 1.0.0 | 2026-07-24 |

---

*Fim do documento.*
