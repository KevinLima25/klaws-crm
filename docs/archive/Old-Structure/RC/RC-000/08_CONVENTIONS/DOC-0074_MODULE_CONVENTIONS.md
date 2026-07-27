# CONVENÇÕES DE MÓDULOS

**Documento ID:** DOC-0074
**Nome:** MODULE_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções para criação e organização de módulos no KLAWS CRM.

---

## ESTRUTURA OBRIGATÓRIA

```
src/modules/{nome_modulo}/
├── application/
│   ├── auth.ts              # Autorização específica do módulo
│   ├── contracts.ts         # Interfaces (ports)
│   └── use-cases.ts         # Casos de uso (opcional)
├── domain/
│   └── rules.ts             # Regras de negócio
├── infrastructure/
│   └── supabase-repository.ts  # Implementação concreta
├── api/
│   └── http.ts              # Helpers de resposta HTTP
├── schemas/
│   └── index.ts             # Validação Zod
└── types/
    └── index.ts             # Tipos TypeScript
```

## CONVENÇÕES POR CAMADA

### Application
- `contracts.ts` — Define interfaces (ports) que a camada de infraestrutura implementa
- `auth.ts` — Funções de autorização (extractActorContext, assertMayXxx)
- `use-cases.ts` — Classes que orquestram operações (opcional)

### Domain
- `rules.ts` — Regras de negócio PURAS (sem dependência de framework)
- Funções puras, sem efeitos colaterais

### Infrastructure
- `supabase-repository.ts` — Implementa interfaces de contracts.ts
- Adapters nomeados conforme o serviço: `supabase-storage-drive.ts`, `db-calendar.ts`

## MÓDULOS EXISTENTES (REFERÊNCIA)

| Módulo | application | domain | infrastructure |
|--------|-------------|--------|---------------|
| analytics | auth, contracts | rules | — |
| communication | auth, contracts, service | state-machine | supabase-repository |
| customer | auth, contracts, use-cases | rules | google-drive-storage, supabase-repository |
| documents | auth, contracts, use-cases | rules | drive-port, supabase-storage-drive, processing-port, supabase-repository |
| employee | contracts, use-cases | rules | supabase-repository |
| reconciliation | auth, contracts | rules, scoring | — |
| scheduling | auth, contracts | rules | db-calendar |

---

## REFERÊNCIAS

- `src/modules/` — 7 módulos implementados
- ARCHITECTURE_BASELINE.md (Seção 6)

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
