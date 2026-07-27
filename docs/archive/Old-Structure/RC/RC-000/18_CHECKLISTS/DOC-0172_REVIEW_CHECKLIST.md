# CHECKLIST DE REVISÃO

**Documento ID:** DOC-0172
**Nome:** REVIEW_CHECKLIST
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Checklist para revisão de código, arquitetura e documentação.

---

## REVISÃO DE CÓDIGO

| # | Item | Bloqueante? |
|---|------|-------------|
| 1 | Código compila (tsc --noEmit) | ✅ Sim |
| 2 | Lint aprovado (eslint) | ✅ Sim |
| 3 | Testes relacionados passam | ✅ Sim |
| 4 | Clean Architecture respeitada | ✅ Sim |
| 5 | Sem `any` types | ✅ Sim |
| 6 | Sem secrets hardcoded | ✅ Sim |
| 7 | Nomenclatura consistente | ⚠️ Recomendado |
| 8 | Tratamento de erros adequado | ✅ Sim |
| 9 | Logs apropriados | ⚠️ Recomendado |
| 10 | Código legível e comentado | ⚠️ Recomendado |

## REVISÃO ARQUITETURAL

| # | Item | Bloqueante? |
|---|------|-------------|
| 1 | Não viola ARCHITECTURE_BASELINE | ✅ Sim |
| 2 | Não adiciona dependências não aprovadas | ✅ Sim |
| 3 | Segue Ports & Adapters | ✅ Sim |
| 4 | Integrações externas via interfaces | ✅ Sim |
| 5 | Performance adequada (< 100ms Supabase) | ⚠️ Recomendado |
| 6 | Escalabilidade considerada | ⚠️ Recomendado |

## REVISÃO DOCUMENTAL

| # | Item | Bloqueante? |
|---|------|-------------|
| 1 | Documentos RC atualizados | ✅ Sim |
| 2 | ARCHITECTURE_BASELINE atualizado (se aplicável) | ✅ Sim |
| 3 | Changelog atualizado | ✅ Sim |
| 4 | ADR registrado (se decisão arquitetural) | ✅ Sim |
| 5 | Referências cruzadas corretas | ⚠️ Recomendado |

## REVISÃO DE BANCO

| # | Item | Bloqueante? |
|---|------|-------------|
| 1 | Migration com nome correto (NNNN_descricao.sql)) | ✅ Sim |
| 2 | RLS habilitado em toda tabela nova | ✅ Sim |
| 3 | Policies definidas (SELECT/INSERT/UPDATE) | ✅ Sim |
| 4 | UUID como PK | ✅ Sim |
| 5 | Indexes criados para FKs | ✅ Sim |
| 6 | Triggers com tratamento adequado | ✅ Sim |

## REVISÃO DE SEGURANÇA

| # | Item | Bloqueante? |
|---|------|-------------|
| 1 | Nenhum secret hardcoded | ✅ Sim |
| 2 | RLS implementado | ✅ Sim |
| 3 | Autenticação verificada em APIs | ✅ Sim |
| 4 | Validação de entrada | ✅ Sim |
| 5 | Sem SQL injection | ✅ Sim |
| 6 | Service role key server-side only | ✅ Sim |

---

## CRITÉRIOS

| Resultado | Condição |
|-----------|----------|
| ✅ APROVADO | Todos os bloqueantes atendidos |
| ❌ REJEITADO | Qualquer bloqueante não atendido |
| ⚠️ APROVADO COM RESSALVAS | Todos bloqueantes OK, recomendações pendentes |

---

## REFERÊNCIAS

- DOC-0050_CODE_REVIEW.md
- DOC-0048_SECURITY.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
