# TEMPLATE DE PULL REQUEST

**Documento ID:** DOC-0149
**Nome:** PR_TEMPLATE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Template para Pull Requests no repositório KLAWS CRM.

## QUANDO UTILIZAR

Todo PR submetido ao repositório do projeto.

## ESTRUTURA

```markdown
## Descrição

[Descrição clara e concisa do que este PR implementa ou corrige]

## Tipo de Mudança

- [ ] feat: Nova funcionalidade
- [ ] fix: Correção de bug
- [ ] refactor: Refatoração
- [ ] perf: Melhoria de performance
- [ ] docs: Documentação
- [ ] test: Testes
- [ ] build: Build/dependências
- [ ] chore: Manutenção

## Checklist

### Código
- [ ] Compila sem erros (`npx tsc --noEmit`)
- [ ] Lint aprovado (`npm run lint`)
- [ ] Testes relacionados passam (`npm test`)
- [ ] Sem `any` types (strict mode)
- [ ] Sem secrets hardcoded
- [ ] Segue Clean Architecture

### Banco
- [ ] Migration nomeada corretamente (se aplicável)
- [ ] RLS habilitado (se aplicável)
- [ ] UUID como PK (se aplicável)

### API (se aplicável)
- [ ] Prefixo /api/v1/
- [ ] Autenticação verificada
- [ ] Tratamento de erro implementado

### Documentação
- [ ] Documentos RC atualizados
- [ ] Commit message no formato padrão

## Testes Executados

[Descrever os testes realizados]

## Evidências

[Links para logs, prints, respostas HTTP]

## Issues Relacionadas

Closes #[issue_number]
```

## REGRAS

| # | Regra |
|---|-------|
| 1 | PR deve conter descrição clara |
| 2 | Checklist deve ser preenchido |
| 3 | Testes relacionados devem ser executados |
| 4 | Um PR = uma alteração lógica |
| 5 | Não misturar feat + fix no mesmo PR |

---

## REFERÊNCIAS

- DOC-0050_CODE_REVIEW.md
- DOC-0090_PR_STANDARD.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do template |

---

*Fim do documento.*
