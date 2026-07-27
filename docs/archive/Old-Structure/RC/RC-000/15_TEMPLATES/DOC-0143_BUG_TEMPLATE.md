# TEMPLATE DE REGISTRO DE BUG

**Documento ID:** DOC-0143
**Nome:** BUG_TEMPLATE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Template para registro de bugs encontrados no KLAWS CRM.

## QUANDO UTILIZAR

Ao identificar um comportamento inesperado ou incorreto no sistema.

## ESTRUTURA

```markdown
# BUG-NNN: Título do Bug

## METADADOS

| Campo | Valor |
|-------|-------|
| ID | BUG-NNN |
| Severidade | [BLOCKER | CRITICAL | HIGH | MEDIUM | LOW] |
| Status | [NEW | TRIAGE | FIXING | TESTING | CLOSED] |
| Reportado por | Nome |
| Data | YYYY-MM-DD |
| Módulo | [Módulo afetado] |

---

## DESCRIÇÃO

[Descrição clara do bug]

## PRÉ-CONDIÇÕES

1. [Passo 1]
2. [Passo 2]

## PASSOS PARA REPRODUZIR

1. Acessar [local]
2. Executar [ação]
3. Observar [resultado]

## RESULTADO ESPERADO

[O que deveria acontecer]

## RESULTADO OBTIDO

[O que aconteceu]

## AMBIENTE

| Item | Valor |
|------|-------|
| Navegador | Chrome/Firefox/... |
| SO | Windows/Linux/Mac |
| Container | crm/n8n/... |

## EVIDÊNCIAS

[Links para logs, screenshots, respostas HTTP]

## ARQUIVOS RELACIONADOS

- [Caminho do arquivo com problema]

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | YYYY-MM-DD | Criação |

---

*Fim do registro.*
```

---

## EXEMPLO DE BUG REGISTRADO

Ver D-001 em HOMOLOGACAO_FINAL.md:
- Título: WAHA — WhatsApp não conectado
- Severidade: HIGH
- Status: Aberto

---

## REFERÊNCIAS

- DOC-0004_CHANGE_CONTROL.md — Fluxo de correção

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do template |

---

*Fim do documento.*
