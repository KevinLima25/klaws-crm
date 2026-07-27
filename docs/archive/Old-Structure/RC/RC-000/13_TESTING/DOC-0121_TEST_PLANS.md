# PLANOS DE TESTE

**Documento ID:** DOC-0207
**Nome:** TEST_PLANS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os planos de teste para cada módulo do KLAWS CRM.

---

## AUTENTICAÇÃO

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Validar fluxo completo de autenticação |
| **Ferramenta** | Script Node.js (crm/scripts/uat_auth_test.js) |
| **Casos** | 6 (4 logins válidos + 2 inválidos) |
| **Resultado** | 6/6 PASS ✅ |

### Casos
| Caso | Descrição | Resultado Esperado |
|------|-----------|-------------------|
| AUTH-01 | Login SUPER ADMIN | HTTP 200 + JWT |
| AUTH-02 | Login GERENTE | HTTP 200 + JWT |
| AUTH-03 | Login ASSISTENTE | HTTP 200 + JWT |
| AUTH-04 | Login ASSISTENTE FINANCEIRO | HTTP 200 + JWT |
| AUTH-05 | Login senha inválida | HTTP 400 |
| AUTH-06 | Login email inexistente | HTTP 400 |

---

## SUPABASE CRUD

| Campo | Descrição |
|-------|-----------|
| **Objetivo** | Validar operações CRUD via REST |
| **Ferramenta** | Script Node.js |
| **Casos** | 12 (SELECT, INSERT, UPDATE, DELETE, RLS) |
| **Resultado** | 12/12 PASS ✅ |

### Casos
| Caso | Descrição |
|------|-----------|
| CRUD-01 | SELECT anon (no JWT) — retorna 200 (RLS filtra) |
| CRUD-02 | SELECT autenticado — 12 tabelas OK |
| CRUD-03 | INSERT service_role — HTTP 201 |
| CRUD-04 | UPDATE service_role — HTTP 204 |
| CRUD-05 | DELETE service_role — HTTP 204 |
| CRUD-06 | INSERT anon (blocked) — HTTP 401 |

---

## INTEGRAÇÕES

| Teste | Resultado |
|-------|-----------|
| n8n webhooks (3 endpoints) | 3/3 PASS ✅ |
| OCR (2 cenários) | 2/2 PASS ✅ |
| WAHA health | ✅ |
| WAHA sessions | ✅ (SCAN_QR_CODE) |
| WAHA connected | ❌ |

---

## PERFORMANCE

| Teste | Alvo | Medido |
|-------|------|--------|
| Supabase SELECT (10 reqs) | < 100ms | 40ms avg |
| Login (4 usuários) | < 500ms | 130-424ms |
| n8n webhook CRM Chat | < 5000ms | 3551ms |

---

## TESTES DE SCRIPTS

### crm/scripts/ (38 scripts)
| Script | Função |
|--------|--------|
| uat_comprehensive.js | 28 testes de homologação geral |
| uat_auth_test.js | Testes específicos de autenticação |
| test_login.js | Testes de login |
| test_tables.js | Testes de acesso a tabelas |
| test_tables2.js | Testes adicionais de tabelas |
| check_n8n_workflows.js | Verificação de workflows n8n |
| setup_homologacao.js | Setup de dados de homologação |

---

## TESTES DE REGRESSÃO

Ao corrigir um defeito, executar:
1. Teste específico do módulo (Vitest)
2. Teste de API relacionado
3. Script de homologação geral (uat_comprehensive.js)

---

## REFERÊNCIAS

- DOC-0013_TESTING.md — Estratégia geral
- crm/scripts/ — Scripts de teste
- crm/tests/ — Testes unitários

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*

