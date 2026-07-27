# REGRAS DE NEGÓCIO — FINANCEIRO

**Documento ID:** DOC-0035
**Nome:** FINANCIAL_BUSINESS_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras de negócio para o módulo financeiro do KLAWS CRM, incluindo conciliação e comprovantes.

---

## REGRA FIN-001: IMPORTAÇÃO DE DADOS

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `importacoes` |
| **Origens** | Arquivos financeiros (CSV, XLSX), extratos bancários |
| **Regras** | 1. Cada importação registra origem, arquivo, linha original<br/>2. Observação pode ser adicionada (migration 00005)<br/>3. Apenas ASSISTENTE FINANCEIRO e GERENTE podem importar |

---

## REGRA FIN-002: COMPROVANTES

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `comprovantes` |
| **Fluxo** | 1. Comprovante é recebido (upload ou OCR)<br/>2. OCR extrai texto<br/>3. Sistema preenche campos (nome_pagador, valor, data, matrículas)<br/>4. Comprovante fica pendente de conferência |
| **Campos extraídos** | nome_pagador, razao_social, nome_fantasia, data_hora, valor, matriculas |
| **Status** | pendente → aprovado / rejeitado / conferencia |
| **Confidence** | confidence_score (0-100) do OCR |
| **Drive** | arquivo_drive_id referencia o arquivo no Supabase Storage |

---

## REGRA FIN-003: CONCILIAÇÃO BANCÁRIA

| Campo | Descrição |
|-------|-----------|
| **Tabelas** | `payment_receipts`, `bank_transactions`, `reconciliation_runs`, `reconciliation_matches` |
| **Objetivo** | Matching automático entre comprovantes de pagamento e transações bancárias |
| **Motor** | Scoring engine em `src/modules/reconciliation/scoring.ts` (15 regras) |

### Status da Conciliação

| Status | Descrição |
|--------|-----------|
| `CONCILIADO_EXATO` | Match perfeito (valor + data + documento) |
| `CONCILIADO_DOCUMENTO` | Match por documento com pequenas divergências |
| `AGUARDANDO_DOCUMENTO` | Transação sem comprovante correspondente |
| `PENDENTE_SEM_CORRESPONDENCIA` | Sem correspondente em nenhuma fonte |
| `DIVERGENCIA_VALOR` | Valores não conferem |
| `DIVERGENCIA_DATA` | Datas não conferem |
| `DIVERGENCIA_VALOR_DATA` | Valor e data divergentes |
| `AMBIGUO_MULTIPLOS_CANDIDATOS` | Múltiplos matches possíveis |
| `DUPLICADO` | Mesmo documento em múltiplos registros |
| `DADOS_INSUFICIENTES` | Não é possível determinar match |
| `PENDENTE_CONFERENCIA` | Aguardando revisão manual |

---

## REGRA FIN-004: SCORING ENGINE

| Campo | Descrição |
|-------|-----------|
| **Localização** | `src/modules/reconciliation/scoring.ts` |
| **Regras** | 15 regras de pontuação para matching |
| **Score** | 0-100% |
| **Campos comparados** | valor, data, documento, nome do pagador |
| **Logs** | Toda execução registrada em `conciliacao_logs` com lote_execucao e motor_version |

---

## REGRA FIN-005: IDEMPOTÊNCIA

| Campo | Descrição |
|-------|-----------|
| **Chave** | `idempotencia_key` na tabela `conciliacoes` |
| **Regra** | Cada conciliação deve ter chave única de idempotência para evitar duplicidade |
| **Index** | UNIQUE (idempotencia_key) |

---

## REGRA FIN-006: PAGAMENTOS (PAYMENT RECEIPTS)

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `payment_receipts` |
| **Tipos** | pix, ted, doc, boleto, outros |
| **Status** | received, processing, processed, failed, duplicate, pending_review |
| **Deduplicação** | Se comprovante for duplicado, reference o original via duplicate_of_receipt_id |
| **Confidence** | confidence_score do OCR (0-100) |

---

## REGRA FIN-007: TRANSAÇÕES BANCÁRIAS

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `bank_transactions` |
| **Campos** | external_id, occurred_at, amount, description, counterparty_document |

---

## REGRA PROIBIDA

- Não é permitido deletar conciliações (apenas marcar como conferido)
- Não é permitido reimportar o mesmo lote (idempotência)

---

## REFERÊNCIAS

- MIGRATION: `00006_create_conciliacoes.sql` a `00009_rpc.sql`, `00015_reconciliation_core.sql`
- DOMAIN: `src/modules/reconciliation/domain/rules.ts`, `scoring.ts`
- API: `src/app/api/v1/reconciliation/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
