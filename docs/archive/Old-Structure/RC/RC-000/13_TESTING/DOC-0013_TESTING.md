# TESTES
**Documento:** DOC-0013
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. OBJETIVO

Documentar a estratégia de testes do KLAWS CRM, resultados de homologação, métricas de performance e cobertura funcional.

## 2. ESTRATÉGIA DE TESTES

### 2.1 Pirâmide de Testes

```
        /\
       /E2E\         Playwright (spec.ts)
      /------\
     /Integr.\       Vitest (integration/)
    /----------\
   /  Unitária  \    Vitest (unit/)
  /--------------\
 /  Testes Man.  \   Scripts JS (scripts/uat_*.js)
/------------------\
```

### 2.2 Ferramentas

| Ferramenta | Versão | Finalidade |
|------------|--------|------------|
| Vitest | ^4.1.10 | Testes unitários e de integração |
| Playwright | ^1.61.1 | Testes end-to-end (E2E) |
| Node.js | (runtime) | Scripts de homologação (UAT) |

### 2.3 Configuração (vitest.config.ts)
```typescript
export default defineConfig({
  test: {
    include: ["tests/**/*.vitest.{ts,tsx}", "src/**/*.vitest.{ts,tsx}"],
    exclude: ["tests/**/*.spec.ts", "node_modules"],
    environment: "node",
  },
})
```

Testes Playwright (`*.spec.ts`) são executados separadamente via `npx playwright test`.

## 3. TESTES VITEST (UNITÁRIOS E INTEGRAÇÃO)

### 3.1 Testes Unitários (domain-rules)

| Arquivo | Módulo | Cenários |
|---------|--------|----------|
| `tests/customer/unit/domain-rules.vitest.ts` | Customer Domain | Regras de CPF, matrícula |
| `tests/employee/unit/domain-rules.vitest.ts` | Employee Domain | Regras de funcionário |
| `tests/communication/unit/state-machine.vitest.ts` | Communication | Máquina de estados |
| `tests/communication/unit/state-machine.test.ts` | Communication | Estados de conversa |
| `tests/documents/unit/backend.vitest.ts` | Documents | Backend de documentos |
| `tests/documents/unit/domain-rules.vitest.ts` | Documents | Regras de documentos |
| `tests/scheduling/unit/domain-rules.vitest.ts` | Scheduling | Regras de agendamento |
| `tests/reconciliation/unit/domain-rules.vitest.ts` | Reconciliation | Regras de conciliação |
| `tests/analytics/unit/domain-rules.vitest.ts` | Analytics | Regras de métricas |

### 3.2 Testes de Integração

| Arquivo | Descrição |
|---------|-----------|
| `tests/communication/integration/state-machine.test.ts` | Integração state machine + repositório |
| `tests/communication/integration/api-communication.spec.ts` | Teste de API de comunicação (Playwright) |

### 3.3 Testes E2E

| Arquivo | Descrição |
|---------|-----------|
| `tests/communication/e2e/communication-flow.spec.ts` | Fluxo completo de comunicação |
| `tests/login.spec.ts` | Fluxo de login/logout (Playwright) |

## 4. SCRIPTS DE HOMOLOGAÇÃO (UAT)

### 4.1 Script Principal

`scripts/uat_comprehensive.js` — 28 testes automatizados via REST:

| Domínio | Testes | Resultado |
|---------|--------|-----------|
| Autenticação | 6 | 6 PASS |
| Supabase CRUD + RLS | 6 | 6 PASS |
| RBAC | 2 | 2 PASS |
| CRM API | 4 | 4 PASS |
| n8n Webhooks | 3 | 3 PASS |
| OCR | 3 | 3 PASS |
| WAHA | 3 | 2 PASS, 1 FAIL |
| Performance | 1 | 1 PASS |

### 4.2 Scripts Auxiliares (38 scripts)

| Script | Finalidade |
|--------|------------|
| `uat_comprehensive.js` | Suite principal de 28 testes |
| `uat_auth_test.js` | Testes de autenticação específicos |
| `test_tables.js`, `test_tables2.js` | Validação de tabelas Supabase |
| `test_login.js` | Teste de login isolado |
| `setup_homologacao.js`, `setup_homologacao2.js` | Setup de ambiente de homologação |
| `apply_seed.js` | Aplicar seed de dados |
| `apply-communication-migration.js` | Aplicar migration de comunicação |
| `check_n8n_workflows.js` | Verificar workflows ativos no n8n |
| `validate_pgrst.js` | Validar schema PostgREST |
| `schema_tricks.js`, `schema_tricks2.js` | Análise de schema |
| `inventory*.js` (8 scripts) | Inventário de tabelas e registros |
| `investigate*.js` (5 scripts) | Investigação de dados |
| `reload_pgrst*.js` (6 scripts) | Recarregar schema PostgREST |
| `root_cause*.js` (4 scripts) | Análise de causa raiz |
| `retry_gerente.js` | Teste de role GERENTE |
| `create_test_data.js`, `create_test_data2.js` | Criação de dados de teste |

## 5. RESULTADOS DE HOMOLOGAÇÃO

### 5.1 Resumo (HOMOLOGACAO_FINAL.md)

| Indicador | Valor |
|-----------|-------|
| Testes executados | 28 |
| PASS | 27 (96.4%) |
| FAIL | 1 (3.6%) — WAHA WhatsApp não conectado |
| BLOCKED | 0 |
| Tempo total | 7.6s |
| Decisão | **GO** para RC-003 |

### 5.2 Detalhamento por Domínio

| Domínio | PASS | FAIL | Performance |
|---------|------|------|-------------|
| Autenticação (login 4 usuários) | 6 | 0 | 130-424ms por login |
| Supabase CRUD + RLS | 6 | 0 | 40ms avg |
| RBAC (role_permissions) | 2 | 0 | 48 registros confirmados |
| CRM API (health, version) | 4 | 0 | 97-188ms |
| n8n Webhooks | 3 | 0 | 157-3551ms |
| OCR Service | 3 | 0 | 200ms avg |
| WAHA API | 2 | 1 | SCAN_QR_CODE |
| Performance (10 reqs) | 1 | 0 | 40ms avg |

### 5.3 Defeitos Encontrados

| ID | Título | Severidade | Status |
|----|--------|-----------|--------|
| D-001 | WAHA — WhatsApp não conectado | HIGH | Aberto (SCAN_QR_CODE) |

## 6. COBERTURA FUNCIONAL

| Funcionalidade | Cobertura | Status |
|----------------|-----------|--------|
| Autenticação (login/logout) | 100% | ✅ |
| Supabase CRUD | 100% | ✅ |
| RLS (anon blocking) | 100% | ✅ |
| RBAC (role_permissions) | 100% | ✅ |
| CRM API (públicas) | 100% | ✅ |
| n8n Webhooks | 100% | ✅ |
| OCR Extração | 100% | ✅ |
| WAHA API | 66% | ⚠️ |
| Google Drive | 0% | ❌ |
| Google Calendar | 0% | ❌ |

## 7. PERFORMANCE

| Operação | Média | Mínimo | Máximo | Amostras |
|----------|-------|--------|--------|----------|
| Supabase REST (SELECT) | 40ms | 15ms | 120ms | 10 reqs |
| Login (JWT) | 205ms | 130ms | 424ms | 4 usuários |
| n8n Webhook (test-simple) | 342ms | — | — | 1 req |
| n8n Webhook (crm-chat) | 3551ms | — | — | 1 req |
| n8n Webhook (comprovante) | 157ms | — | — | 1 req |
| OCR (imagem) | ~200ms | — | — | 2 reqs |

## 8. TESTES FUTUROS RECOMENDADOS

| Teste | Prioridade | Motivo |
|-------|------------|--------|
| Upload de arquivo via chat | Alta | Frontend envia FormData, backend não processa |
| Agente Comprovante (OCR) | Alta | Workflow não existe no DB |
| Agente Conciliação (CTN+Extrato) | Alta | Workflow não existe no DB |
| Google Calendar (CRUD eventos) | Alta | OAuth não configurado |
| Fluxo WhatsApp -> n8n | Média | WAHA rodando mas webhook não testado |
| Admin/agentes page | Média | GET e PUT da API não testados |
