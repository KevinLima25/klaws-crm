# CHECKLIST DE DESENVOLVIMENTO

**Documento ID:** DOC-0171
**Nome:** DEVELOPMENT_CHECKLIST
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Checklist para atividades de desenvolvimento no KLAWS CRM.

## MOMENTO DE UTILIZAÇÃO

Antes de iniciar e após finalizar cada implementação.

---

## CHECKLIST PRÉ-IMPLEMENTAÇÃO

| # | Item | Obrigatório? |
|---|------|-------------|
| 1 | Documento RC correspondente lido | ✅ Sim |
| 2 | Architecture Baseline consultado | ✅ Sim |
| 3 | Especificação clara do que implementar | ✅ Sim |
| 4 | Dependências identificadas | ✅ Sim |
| 5 | Impacto em outros módulos avaliado | ✅ Sim |
| 6 | Testes planejados | ⚠️ Recomendado |

## CHECKLIST PÓS-IMPLEMENTAÇÃO

| # | Item | Como Verificar |
|---|------|----------------|
| 1 | Compila sem erros | `npx tsc --noEmit` |
| 2 | Lint aprovado | `npm run lint` |
| 3 | Testes passam | `npm test` |
| 4 | Clean Architecture seguida | application/domain/infrastructure |
| 5 | RLS implementado (se nova tabela) | Verificar migration |
| 6 | UUID como PK (se nova tabela) | Verificar migration |
| 7 | Timestamps presentes | created_at, updated_at |
| 8 | Sem `any` types | TypeScript strict |
| 9 | Sem secrets hardcoded | Revisar código |
| 10 | Documentação atualizada | Documentos RC |
| 11 | Commit message no padrão | tipo(escopo): descrição |

## CHECKLIST DE NOVA API

| # | Item |
|---|------|
| 1 | Prefixo /api/v1/ |
| 2 | Autenticação via createClient() SSR |
| 3 | Tratamento de erro com apiError() |
| 4 | Resposta no padrão { data } ou { code, message } |
| 5 | Códigos HTTP adequados (200/201/204/400/401/403/404/500) |
| 6 | Cliente frontend em lib/{modulo}/client.ts |

---

## CRITÉRIOS DE APROVAÇÃO

- ✅ Todos os itens obrigatórios atendidos
- ❌ Qualquer item obrigatório não atendido

---

## REFERÊNCIAS

- DOC-0041_CODING_RULES.md
- DOC-0045_API_STANDARD.md
- DOC-0050_CODE_REVIEW.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
