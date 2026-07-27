# REGRAS DE NEGÓCIO — CONCILIAÇÃO

**Documento ID:** DOC-0036
**Nome:** CONCILIATION_BUSINESS_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Detalhar as regras do processo de conciliação financeira do KLAWS CRM, complementando o documento DOC-0035 com o fluxo completo e regras de matching.

---

## REGRA CON-001: FLUXO COMPLETO DE CONCILIAÇÃO

```
1. IMPORTAÇÃO
   ├── Arquivo financeiro (CSV/XLSX) → importacoes
   └── Comprovante (imagem/PDF) → OCR → comprovantes
         │
         ▼
2. PREPARAÇÃO
   ├── payment_receipts (dados estruturados dos comprovantes)
   └── bank_transactions (dados bancários)
         │
         ▼
3. EXECUÇÃO (Reconciliation Run)
   ├── POST /api/v1/reconciliation/run
   ├── reconciliation_runs (status: queued → running → completed/failed)
   └── Scoring engine processa matches
         │
         ▼
4. MATCHING
   ├── reconciliation_matches (score 0-100%)
   ├── Cada match relaciona: receipt × transaction × enrollment
   └── Status: exact, probable, divergent, no_match, pending_review
         │
         ▼
5. RESULTADO
   └── conciliacoes (status final + divergências)
         │
         ▼
6. REVISÃO
   └── POST /api/v1/reconciliation/[id]/review
       └── Conferência manual de divergências
```

---

## REGRA CON-002: SCORING

| Score | Classificação | Ação |
|-------|---------------|------|
| 100% | exact | Conciliação automática |
| 50-99% | probable | Sugestão para revisão |
| 1-49% | divergent | Marcar divergência |
| 0% | no_match | Sem correspondente |

### Fatores de Scoring
- Valor absoluto (peso maior)
- Data da transação (peso médio)
- Documento do contraparte (peso médio)
- Nome do pagador (peso menor)

---

## REGRA CON-003: LOGS DE EXECUÇÃO

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `conciliacao_logs` |
| **Campos** | lote_execucao (UUID), conciliacao_id, acao, detalhes (JSONB), motor_version |
| **Motor version** | 2.3.0 (migration 00008) |
| **Indexado por** | lote_execucao, conciliacao_id, motor_version |

---

## REGRA CON-004: REVIEW MANUAL

| Campo | Descrição |
|-------|-----------|
| **Quem** | ASSISTENTE FINANCEIRO ou GERENTE |
| **Endpoint** | `POST /api/v1/reconciliation/[id]/review` |
| **Ações** | Confirmar, rejeitar, ajustar divergência |

---

## REFERÊNCIAS

- MIGRATION: 00006 a 00009, 00015
- DOC-0035_FINANCIAL.md — Regras financeiras gerais
- API: `src/app/api/v1/reconciliation/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
