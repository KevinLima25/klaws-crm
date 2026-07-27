# REGRAS TÉCNICAS — TESTES

**Documento ID:** DOC-0049
**Nome:** TESTING_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os padrões e estratégias de testes para o KLAWS CRM.

---

## ESTRATÉGIA DE TESTES

| Tipo | Ferramenta | O quê testar |
|------|-----------|-------------|
| Unitário | Vitest | Regras de negócio, funções puras, scoring engine |
| Integração | Vitest | Repositórios, adapters, API endpoints |
| E2E | Playwright | Fluxos completos (login, CRUD, navegação) |
| Manual | Scripts Node | UAT, homologação, validação visual |

---

## TESTES UNITÁRIOS (VITEST)

### Localização
```
crm/tests/
├── login.spec.ts
├── communication/
│   ├── e2e/
│   ├── integration/
│   └── unit/
│       └── state-machine.test.ts
```

### Comandos
```bash
npm test              # Executa todos os testes
npm run test:watch    # Watch mode
```

### Regras
| # | Regra |
|---|-------|
| TST-001 | Toda regra de negócio deve ter teste unitário |
| TST-002 | Toda correção de bug deve ter teste de regressão |
| TST-003 | Testes devem ser independentes e isolados |

---

## TESTES DE SCRIPTS (HOMOLOGAÇÃO)

### Localização
```
crm/scripts/
├── uat_comprehensive.js    # 28 testes (homologação completa)
├── uat_auth_test.js        # Testes de autenticação
├── test_login.js           # Testes de login
├── test_tables.js          # Testes de tabelas
├── test_tables2.js         # Testes adicionais
└── ...                     # 38 scripts no total
```

### Resultado da Homologação
| Métrica | Valor |
|---------|-------|
| Total de testes | 28 |
| PASS | 27 (96.4%) |
| FAIL | 1 (WAHA — SCAN_QR_CODE) |

---

## TESTES E2E (PLAYWRIGHT)

### Comando
```bash
npm run test:e2e
```

---

## TESTES DE INTEGRAÇÃO (EXTERNOS)

Os testes de integração são executados via scripts Python e Node.js:
```
test_drive_integration.py   # Upload/Download/Delete Storage
test_calendar_integration.py # Create/Delete eventos
test_calendar_v2.py         # Calendar via Storage
```

---

## COBERTURA MÍNIMA

| Critério | Alvo |
|----------|------|
| Regras de negócio (domain) | > 80% |
| Casos de uso (application) | > 70% |
| Adaptadores (infrastructure) | > 60% |
| Geral | > 70% |

---

## REFERÊNCIAS

- DOC-0013_TESTING.md — Documentação de testes
- package.json — Scripts de teste
- crm/scripts/ — Scripts de homologação

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
