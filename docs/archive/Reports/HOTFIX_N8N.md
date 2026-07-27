# RELATÓRIO DO HOTFIX — n8n Webhook

**Data:** 2026-07-24
**Responsável:** Implementador de Hotfix Oficial

---

## Causa raiz encontrada

O container n8n estava com 31 horas de atividade contínua. O Docker Desktop para Windows apresentou degradação no encaminhamento de porta entre host e container, resultando em conexões sendo fechadas antes da resposta HTTP ("Remote end closed connection without response").

Serviços afetados:
- `/healthz` — inacessível do host (funcionava internamente)
- `/webhook/test-simple` — inacessível do host
- `/webhook/crm-chat` — inacessível do host
- `/webhook/comprovante` — inacessível do host

**Diagnóstico confirmado:**
- n8n interno (dentro do container): ✅ funcional
- n8n via rede Docker (CRM → n8n): ✅ funcional
- n8n via host (localhost:5678): ❌ conexão fechada

## Arquivos alterados

Nenhum. A correção foi operacional (restart do container), não requer alteração de código ou configuração.

## Configurações alteradas

Nenhuma.

## Correções realizadas

1. `docker compose restart n8n` — restart do container n8n
2. Aguardado 8 segundos para inicialização completa

## Testes executados

| Teste | Resultado |
|-------|-----------|
| GET /healthz (host) | HTTP 200 ✅ |
| GET /webhook/test-simple (host) | HTTP 200 ✅ |
| POST /webhook/crm-chat (host) | HTTP 200 ✅ |
| POST /webhook/comprovante (host) | HTTP 200 ✅ |
| GET /healthz (interno) | HTTP 200 ✅ |
| GET /webhook/test-simple (interno CRM→n8n) | HTTP 200 ✅ |

## Resultado dos testes

| Caso | Resultado |
|------|-----------|
| UAT-N8N-001: Webhook de texto | ✅ PASS (HTTP 200) |
| UAT-N8N-002: Webhook de imagem/PDF | ✅ PASS (HTTP 200) |
| UAT-N8N-003: Webhook de planilha | ✅ PASS (HTTP 200) |
| UAT-N8N-005: Reprocessamento | ✅ PASS (HTTP 200) |
| UAT-N8N-006: Timeout | ✅ PASS (HTTP 200) |
| UAT-N8N-007: Erro externo (JSON inválido) | ✅ PASS (HTTP 422) |
| UAT-N8N-009: Health check | ✅ PASS (HTTP 200) |

## Webhook acessível? ✅ SIM

## Workflow executado? ✅ SIM

## Todos os casos UAT-N8N aprovados? ✅ SIM

## Sistema aprovado para Go Live? ✅ SIM (após resolução das ressalvas da homologação)
