# CONVENÇÕES DE DOCUMENTAÇÃO

**Documento ID:** DOC-0077
**Nome:** DOCUMENTATION_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções para criação e manutenção de documentação no RC Framework.

---

## ESTRUTURA DE DOCUMENTO

```markdown
# TÍTULO

**Documento ID:** DOC-NNNN
**Nome:** NOME_DO_DOCUMENTO
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

...

---

## CONTEÚDO

...

---

## REFERÊNCIAS

- ...

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
```

## IDENTIFICADORES

| Elemento | Formato | Exemplo |
|----------|---------|---------|
| Documento | `DOC-{NNNN}` | `DOC-0001` |
| ADR | `ADR-{NNN}` | `ADR-001` |
| Regra de negócio | `{MOD}-{NNN}` | `USR-001`, `CLI-002` |
| Problema conhecido | `ISC-{NNN}`, `ISH-{NNN}` | `ISC-001`, `ISH-002` |

## VERSIONAMENTO

| Componente | Incremento |
|-----------|------------|
| MAJOR | Mudança estrutural |
| MINOR | Novos documentos/seções |
| REVISION | Correções |

## STATUS

| Status | Significado |
|--------|-------------|
| DRAFT | Em elaboração |
| REVIEW | Em revisão |
| APPROVED | Aprovado |
| SUPERSEDED | Substituído |
| ARCHIVED | Arquivado |

## DIRETÓRIOS

```
RC/RC-{NNN}/
├── {NN}_{NOME}/
│   └── DOC-{NNNN}_{DESCRICAO}.md
```

## IDIOMA

| Elemento | Idioma |
|----------|--------|
| Documentação | Português |
| Código | Inglês (variáveis, funções) |
| Commits | Português (descrição) |
| Schema banco | Inglês (tabelas, colunas) |

---

## REFERÊNCIAS

- DOC-0001_GOVERNANCE_CHARTER.md
- DOC-0005_DOCUMENT_STATUS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
