# ADR-009: WAHA como Gateway WhatsApp

**Documento ID:** DOC-0059
**Nome:** ADR_WAHA
**Versão:** 1.0.0
**Status:** APPROVED

---

## METADADOS

| Campo | Valor |
|-------|-------|
| **ADR ID** | ADR-009 |
| **Título** | WAHA como Gateway WhatsApp |
| **Status** | APPROVED |
| **Data** | 2026-07-17 |
| **Responsável** | Arquiteto |

---

## CONTEXTO

Necessidade de integrar WhatsApp Business ao CRM para atendimento ao cliente.

## PROBLEMA

Escolher a solução de gateway WhatsApp que atenda aos requisitos de custo, controle e funcionalidades.

## ALTERNATIVAS CONSIDERADAS

| Alternativa | Prós | Contras |
|-------------|------|---------|
| WAHA | Self-hosted, API REST, webhook, open-source | Requer WhatsApp Web, sessão Chrome |
| WhatsApp Business API (oficial) | Oficial, estável | Caro, processo de aprovação demorado |
| Twilio WhatsApp | Fácil integração | Custo por mensagem, vendor lock-in |
| Baileys (biblioteca) | Leve, sem Chrome | Menos estável, poucos recursos |

## DECISÃO

**Adotar WAHA (devlikeapro/waha) como gateway WhatsApp.**

## JUSTIFICATIVA

- Self-hosted (zero custo de uso, apenas infraestrutura)
- API REST completa (envio/recebimento, mídia)
- Webhook para eventos (message.any)
- Sessão webjs (WhatsApp Web) via Puppeteer
- Open-source, comunidade ativa

## CONSEQUÊNCIAS

- Positivas: Controle total, sem custo por mensagem
- Negativas: Sessão via QR Code requer escaneamento manual
- Impacto: Sessão atual em SCAN_QR_CODE (não conectada)

---

## REFERÊNCIAS

- `infrastructure/docker-compose.yml` (waha service)
- RC-002/WAHA.md, DOC-0207_WAHA.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Registro da decisão |

---

*Fim do documento.*



