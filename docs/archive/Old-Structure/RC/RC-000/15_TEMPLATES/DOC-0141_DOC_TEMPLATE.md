# TEMPLATE DE DOCUMENTO RC

**Documento ID:** DOC-0141
**Nome:** DOCUMENT_TEMPLATE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Template oficial para criação de documentos no RC Framework.

## QUANDO UTILIZAR

Criação de qualquer documento oficial no framework RC.

## ESTRUTURA OBRIGATÓRIA

```markdown
# TÍTULO DO DOCUMENTO

**Documento ID:** DOC-NNNN
**Nome:** NOME_DO_DOCUMENTO
**Versão:** 1.0.0
**Status:** [DRAFT | REVIEW | APPROVED | SUPERSEDED | ARCHIVED]

---

## OBJETIVO

[Descrição clara do propósito do documento]

---

## ESCOPO

[O que está incluído e excluído]

---

## CONTEÚDO

[Conteúdo principal do documento]

---

## REFERÊNCIAS

- [DOC-NNNN] — [Nome do documento relacionado]
- [Link para código ou recurso]

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | YYYY-MM-DD | Criação do documento |

---

*Fim do documento.*
```

## CAMPOS OBRIGATÓRIOS

| Campo | Descrição | Exemplo |
|-------|-----------|---------|
| Documento ID | ID único sequencial | DOC-0001 |
| Nome | Nome descritivo em MAIÚSCULO | GOVERNANCE_CHARTER |
| Versão | MAJOR.MINOR.REVISION | 1.0.0 |
| Status | Estado do documento | APPROVED |
| Objetivo | 1-2 parágrafos | — |
| Histórico | Tabela de alterações | — |

## REGRAS

1. IDs nunca são reutilizados
2. Todo documento novo inicia como DRAFT 1.0.0
3. Histórico é append-only
4. Arquivo salvo em UTF-8 com LF

---

## REFERÊNCIAS

- DOC-0005_DOCUMENT_STATUS.md — Estados válidos
- DOC-0077_DOC_CONVENTIONS.md — Convenções de documentação

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do template |

---

*Fim do documento.*
