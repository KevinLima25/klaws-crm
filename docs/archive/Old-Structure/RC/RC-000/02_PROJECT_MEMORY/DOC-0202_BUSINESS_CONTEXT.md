# CONTEXTO DE NEGÓCIO

**Documento ID:** DOC-0013
**Nome:** BUSINESS_CONTEXT
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever o contexto de negócio no qual o KLAWS CRM está inserido, incluindo o domínio de atuação, os processos atendidos e o valor gerado.

---

## DOMÍNIO DE ATUAÇÃO

O KLAWS CRM atua no domínio de **gestão de relacionamento com clientes (CRM)** para operações de:
- Credenciamento e administração de meios de pagamento
- Gestão de carteira de clientes (pessoas físicas)
- Cobrança e conciliação financeira
- Atendimento ao consumidor

---

## PROCESSOS DE NEGÓCIO ATENDIDOS

### 1. Atendimento ao Cliente
**Canais:** WhatsApp + Chat Web
**Fluxo:**
- Cliente envia mensagem via WhatsApp
- WAHA recebe e encaminha para n8n via webhook
- n8n classifica (IA via Gemini) e direciona para fila
- Atendimento humano ou IA (CRM Chat workflow)
- Resposta enviada de volta via WAHA

### 2. Gestão de Documentos
**Tipos:** Comprovantes, contratos, relatórios
**Fluxo:**
- Upload de documento → Supabase Storage
- OCR automático (Tesseract) para comprovantes
- Processamento de IA (classificação, extração)
- Versionamento com histórico completo
- Compartilhamento temporário seguro

### 3. Conciliação Financeira
**Fluxo:**
- Importação de extratos bancários e arquivos financeiros
- OCR de comprovantes de pagamento
- Algoritmo de scoring (15 regras) para matching
- Classificação: CONCILIADO_EXATO a PENDENTE_CONFERENCIA
- Revisão manual de divergências

### 4. Agendamento
**Fluxo:**
- Definição de tipos de agendamento e regras de disponibilidade
- Cliente agenda horário
- Confirmação, executação ou cancelamento
- Sync com Google Calendar (futuro)

### 5. Analytics
**Métricas:** Desempenho por funcionário, departamento, período
**Rankings:** Comparativo entre vendedores, cobradores

---

## DOR DO NEGÓCIO (PROBLEMAS RESOLVIDOS)

| Problema | Como o CRM Resolve |
|----------|-------------------|
| Atendimento descentralizado | Unifica WhatsApp + Chat em uma plataforma |
| Comprovantes manuais | OCR automático com Tesseract |
| Conciliação manual | Scoring engine com 15 regras |
| Sem rastreabilidade | Auditoria completa em todas as operações |
| Permissões inconsistentes | RBAC com 12 roles + RLS no banco |
| Processos manuais | Automatização via n8n workflows |
| Documentos perdidos | Storage + versionamento + SHA-256 |

---

## INDICADORES DE NEGÓCIO (KPIS)

| KPI | Descrição | Referência |
|-----|-----------|------------|
| Tempo médio de atendimento | Primeira resposta ao cliente | RC-003/KPIS.md |
| Taxa de conciliação automática | % de matches automáticos | Scoring engine |
| Tempo de processamento OCR | De upload a texto extraído | OCR service |
| Disponibilidade do sistema | % de uptime dos containers | Healthchecks |
| Taxa de erros | % de falhas em integrações | n8n executions |

---

## HISTÓRICO DE VERSÕES

| Documento | Versão | Data |
|-----------|--------|------|
| DOC-0013 | 1.0.0 | 2026-07-24 |

---

*Fim do documento.*
