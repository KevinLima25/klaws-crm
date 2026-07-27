# ADR-006: n8n para Workflows e Integrações

**Documento ID:** DOC-0056
**Nome:** ADR_N8N
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-006 |
| **Título** | n8n para Workflows e Integrações |
| **Status** | APPROVED |
| **Data** | 2026-07-17 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

Necessidade de automatizar processos de negócio e integrar serviços externos (Google, WhatsApp, Telegram, IA).

## PROBLEMA

Escolher a engine de automação que atenda aos requisitos de flexibilidade, integrações e custo.

## ALTERNATIVAS CONSIDERADAS

| Alternativa | Prós | Contras |
|-------------|------|---------|
| n8n | Open-source, 400+ nodes, self-hosted | SQLite (não recomendado para produção) |
| Zapier/Make | Fácil, muitos apps | Caro, vendor lock-in |
| Temporal | Robusto, escalável | Complexo, mais infraestrutura |
| Bull/BullMQ + Node | Controle total | Trabalho manual para cada integração |

## DECISÃO

**Adotar n8n como engine de automação e integração.**

## JUSTIFICATIVA

- Open-source, self-hosted (zero custo de licença)
- 400+ integrações nativas (Google, Supabase, Telegram, HTTP)
- Interface visual para construção de workflows
- Webhooks para integração com CRM
- Comunidade ativa, documentação extensa

## CONSEQUÊNCIAS

- Positivas: Automação visual, integrações rápidas
- Negativas: SQLite sem concorrência, backup manual necessário
- Impacto: 8 workflows implementados, 6 credenciais configuradas

---

## REFERÊNCIAS

- `infrastructure/docker-compose.yml` (n8n service)
- RC-002/N8N.md, DOC-0204_N8N.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*



