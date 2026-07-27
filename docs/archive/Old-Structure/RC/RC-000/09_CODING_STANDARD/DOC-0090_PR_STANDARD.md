# PADRÃO DE CÓDIGO — PULL REQUEST

**Documento ID:** DOC-0090
**Nome:** PR_STANDARD
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os critérios mínimos para Pull Requests no KLAWS CRM.

---

## CHECKLIST PR

### Código
- [ ] Compila sem erros (`npx tsc --noEmit`)
- [ ] Lint aprovado (`npm run lint`)
- [ ] Testes relacionados passam (`npm test`)
- [ ] Sem `any` types (strict mode)
- [ ] Sem secrets hardcoded
- [ ] Segue Clean Architecture

### Banco
- [ ] Migration nomeada corretamente
- [ ] RLS habilitado na nova tabela
- [ ] Policies definidas
- [ ] UUID como PK
- [ ] Índices criados

### API
- [ ] Prefixo `/api/v1/`
- [ ] Autenticação verificada
- [ ] Tratamento de erro implementado
- [ ] Resposta no padrão `{ data }` / `{ code, message }`

### Documentação
- [ ] Documentos RC atualizados
- [ ] Changelog atualizado
- [ ] Commit message no formato padrão

## CRITÉRIOS DE APROVAÇÃO

| Critério | Bloqueante? |
|----------|-------------|
| Compila | ✅ Sim |
| Lint | ✅ Sim |
| Testes passam | ✅ Sim |
| RLS implementado | ✅ Sim |
| Sem secrets expostos | ✅ Sim |
| Documentação atualizada | ✅ Sim |
| Código legível | ⚠️ Recomendado |

## FORMATO DE COMMIT

```
tipo(escopo): descrição

Tipos: feat, fix, refactor, perf, docs, test, build, chore
Escopos: rbac, auth, api, database, n8n, gdrive, calendar, infra, docs
```

## ANTI-PADRÕES

- ❌ PR com múltiplas funcionalidades não relacionadas
- ❌ PR sem descrição
- ❌ PR quebrando build existente
- ❌ PR com migrations que editam migrações existentes

---

## REFERÊNCIAS

- DOC-0050_CODE_REVIEW.md
- DOC-0075_GIT_CONVENTIONS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
