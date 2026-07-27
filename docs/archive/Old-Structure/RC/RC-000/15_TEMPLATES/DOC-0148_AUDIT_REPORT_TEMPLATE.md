# TEMPLATE DE RELATÓRIO DE AUDITORIA

**Documento ID:** DOC-0148
**Nome:** AUDIT_REPORT_TEMPLATE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Template para relatórios de auditoria de conformidade.

## QUANDO UTILIZAR

Ao realizar auditoria entre documentação oficial e implementação.

## ESTRUTURA

```markdown
# RELATÓRIO DE AUDITORIA — [Sistema/Projeto]

**Data:** YYYY-MM-DD
**Auditor:** [Nome]

---

## 1. RESUMO EXECUTIVO

| Indicador | Valor |
|-----------|-------|
| Documentos auditados | [N] |
| Conformidade geral | [XX]% |
| Violações CRITICAL | [N] |
| Violações HIGH | [N] |
| Violações MEDIUM | [N] |

---

## 2. DIVERGÊNCIAS ENCONTRADAS

### A-NNN | [Título]
| Campo | Valor |
|-------|-------|
| Categoria | [Categoria] |
| Gravidade | [CRITICAL/HIGH/MEDIUM/LOW] |
| Arquivo | [Arquivo:linha] |
| Descrição | [Descrição] |
| Impacto | [Impacto] |
| Sugestão | [Sugestão] |

---

## 3. FUNCIONALIDADES AUSENTES

| ID | Funcionalidade | Documento | Prioridade |
|----|---------------|-----------|------------|
| F-NNN | [Nome] | [Doc] | [Alta/Média/Baixa] |

---

## 4. RECOMENDAÇÃO

[Recomendação final]

---

## REFERÊNCIAS

- [Documentos consultados]

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | YYYY-MM-DD | Criação |

---

*Fim do documento.*
```

---

## EXEMPLO REAL

AUDITORIA_RC.md — 289 linhas, 10 divergências documentadas.

---

## REFERÊNCIAS

- AUDITORIA_RC.md — Relatório de auditoria real
- DOC-0007_PROJECT_ROLES.md — Papel do Auditor

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do template |

---

*Fim do documento.*
