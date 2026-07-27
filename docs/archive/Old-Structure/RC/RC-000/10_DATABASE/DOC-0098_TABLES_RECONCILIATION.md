# BANCO DE DADOS — RECONCILIAÇÃO

**Documento ID:** DOC-0098
**Nome:** RECONCILIATION_TABLES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as tabelas do módulo de reconciliação financeira (migrations 00006-00009, 00015).

---

## TABELAS (6)

### conciliacoes
Resultados de conciliação.

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK |
| user_id | UUID | FK → auth.users |
| id_importacao_a | UUID | FK → importacoes |
| id_importacao_b | UUID | FK → importacoes |
| id_comprovante | UUID | FK → comprovantes |
| status | TEXT | CHECK(status IN (11 valores)) |
| regra_aplicada | TEXT | NOT NULL |
| campos_comparados | JSONB | |
| divergencias | JSONB | |
| valor_origem | NUMERIC(14,2) | |
| valor_destino | NUMERIC(14,2) | |
| idempotencia_key | TEXT | NOT NULL, UNIQUE |
| lote_execucao | UUID | |
| motor_version | TEXT | DEFAULT '2.3.0' |
| conferido | BOOLEAN | DEFAULT false |

### Status Possíveis
CONCILIADO_EXATO, CONCILIADO_DOCUMENTO, AGUARDANDO_DOCUMENTO, PENDENTE_SEM_CORRESPONDENCIA, DIVERGENCIA_VALOR, DIVERGENCIA_DATA, DIVERGENCIA_VALOR_DATA, AMBIGUO_MULTIPLOS_CANDIDATOS, DUPLICADO, DADOS_INSUFICIENTES, PENDENTE_CONFERENCIA

### conciliacao_logs
Logs de execução.

| Coluna | Tipo |
|--------|------|
| lote_execucao | UUID NOT NULL |
| conciliacao_id | UUID FK |
| acao | TEXT NOT NULL |
| detalhes | JSONB |
| motor_version | TEXT DEFAULT '2.3.0' |

### payment_receipts
Comprovantes de pagamento.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| document_id | UUID NOT NULL |
| receipt_type | TEXT CHECK(IN pix,ted,doc,boleto,outros) |
| status | TEXT CHECK(IN received,processing,processed,failed,duplicate,pending_review) |
| amount | NUMERIC(14,2) |
| payer_name | TEXT |
| duplicate_of_receipt_id | UUID FK (self) |

### bank_transactions
Transações bancárias.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| external_id | TEXT |
| occurred_at | TIMESTAMPTZ NOT NULL |
| amount | NUMERIC(14,2) NOT NULL |
| description | TEXT |
| counterparty_document | TEXT |

### reconciliation_runs
Execuções de conciliação.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| status | TEXT CHECK(IN queued,running,completed,failed) |

### reconciliation_matches
Matching receipt × transaction.

| Coluna | Tipo |
|--------|------|
| id | UUID PK |
| run_id | UUID FK |
| receipt_id | UUID FK |
| bank_transaction_id | UUID FK |
| status | TEXT CHECK(IN exact,probable,divergent,no_match,pending_review) |
| score | NUMERIC(5,2) DEFAULT 0 |

---

## POLICIES RLS

- SELECT/INSERT/UPDATE: true (aberto para autenticados)
- Logs: apenas ASSISTENTE FINANCEIRO/GERENTE

---

## SCORING ENGINE

- 15 regras de matching
- Score 0-100%
- Fatores: valor, data, documento, nome pagador

---

## REFERÊNCIAS

- Migrations: 00006-00009, 00015
- Módulo: `src/modules/reconciliation/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
