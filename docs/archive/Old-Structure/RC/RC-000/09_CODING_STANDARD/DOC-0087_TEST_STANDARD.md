# PADRÃO DE CÓDIGO — TESTES

**Documento ID:** DOC-0087
**Nome:** TESTING_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o padrão para testes no KLAWS CRM.

---

## TESTES UNITÁRIOS (VITEST)

### Localização
```
crm/tests/{modulo}/unit/{nome}.test.ts
```

### Estrutura
```typescript
import { describe, it, expect } from "vitest"

describe("ModuleName", () => {
  it("should do something", () => {
    const result = functionUnderTest(input)
    expect(result).toBe(expected)
  })
  
  it("should handle errors", () => {
    expect(() => functionUnderTest(invalidInput)).toThrow()
  })
})
```

## TESTES DE INTEGRAÇÃO

```typescript
// Testes que envolvem banco ou API
describe("Customer Repository", () => {
  it("should create a customer", async () => {
    const result = await repository.create({ full_name: "Test" })
    expect(result).toHaveProperty("id")
  })
})
```

## COMMANDOS

```bash
npm test              # Vitest (todos)
npm run test:watch    # Watch mode
npm run test:e2e      # Playwright
```

## SCRIPTS DE HOMOLOGAÇÃO

```javascript
// crm/scripts/ — Testes funcionais via HTTP
// Executar: docker exec crm node /app/scripts/{script}.js
```

## COBERTURA MÍNIMA

| Tipo | Alvo |
|------|------|
| Regras de negócio (domain) | > 80% |
| Casos de uso | > 70% |
| Adaptadores | > 60% |

## ANTI-PADRÕES

```typescript
// ❌ Proibido: Teste que depende de estado global
// ❌ Proibido: Teste sem assertion
// ❌ Proibido: Teste que acessa rede sem mock
```

---

## REFERÊNCIAS

- `crm/tests/` — Testes existentes
- DOC-0049_TESTING.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
