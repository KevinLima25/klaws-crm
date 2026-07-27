# ARQUITETURA WAHA (WHATSAPP)

**Documento ID:** DOC-0207
**Nome:** WAHA_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura da integração WhatsApp via WAHA no KLAWS CRM.

---

## VISÃO GERAL

WAHA (WhatsApp API) é o gateway de mensageria WhatsApp do CRM. Ele opera como um container Docker rodando WhatsApp Web via Puppeteer/Chrome, expondo uma API REST para envio/recebimento de mensagens e webhooks para eventos.

---

## CONFIGURAÇÃO DO SERVIÇO

| Parâmetro | Valor |
|-----------|-------|
| Imagem | `devlikeapro/waha` (oficial) |
| Porta | 3000 |
| API Key | `klaws-waha-api-key-2026` |
| Dashboard | admin / Kl@wsWaha2026 |
| Engine | webjs (WhatsApp Web) |
| Sessão | webjs — **SCAN_QR_CODE** |
| Webhook | `http://host.docker.internal:5678/webhook/waha` |
| Eventos | `message.any` |
| Rede | klaws_infra (bridge) |

---

## ARQUITETURA

```mermaid
graph TB
    subgraph "Docker Host"
        WAHA[WAHA<br/>:3000]
        N8N[n8n<br/>:5678]
        CRM[CRM API<br/>:3001]
    end

    subgraph "Externo"
        WP[WhatsApp<br/>Web]
        CEL[WhatsApp<br/>Business]
    end

    WAHA -->|engine webjs| WP
    CEL -->|QR Code| WAHA
    WAHA -->|POST /webhook/waha| N8N
    N8N -->|POST /api/v1/...| CRM
```

---

## API REST WAHA

### Endpoints Utilizados
| Método | Rota | Função |
|--------|------|--------|
| GET | `/health` | Healthcheck (com x-api-key) |
| GET | `/api/sessions` | Listar sessões |

### Autenticação
- Header: `x-api-key: {WAHA_API_KEY}`

---

## ESTADO DA SESSÃO

**Estado atual:** `SCAN_QR_CODE`

### Ciclo de Vida da Sessão
```
SCAN_QR_CODE → CONNECTED → DISCONNECTED
     ↓                            ↑
     └──── (re-scan QR) ──────────┘
```

### Para conectar
1. Acessar WAHA Swagger UI: `http://localhost:3000`
2. Autenticar: admin / Kl@wsWaha2026
3. Escanear QR code com WhatsApp Business

---

## INTEGRAÇÃO COM N8N

### Webhook Configuration
```yaml
WHATSAPP_HOOK_URL: http://host.docker.internal:5678/webhook/waha
WHATSAPP_HOOK_EVENTS: message.any
```

O WAHA encaminha todos os eventos de mensagem para o n8n, que processa através do workflow `WAHA Webhook` (8SXdF8J3lkwJOJXH).

### Fluxo de Mensagem Recebida
```
WhatsApp → WAHA → POST /webhook/waha → n8n WAHA Webhook
                                              ↓
                                    n8n CRM Chat workflow
                                              ↓
                                    POST /api/v1/internal/communication/inbound
                                              ↓
                                    Supabase (communication_messages)
```

---

## VOLUMES

| Host | Container | Conteúdo |
|------|-----------|----------|
| `./waha/sessions/` | `/app/.sessions` | Perfil Chrome (cookies, storages) |
| `./waha/media/` | `/app/.media` | Mídias WhatsApp |

---

## LIMITAÇÕES CONHECIDAS

1. **SCAN_QR_CODE** — Sessão não conectada, requer ação manual
2. **Chrome/Puppeteer** — Alto consumo de memória (~500MB+)
3. **WhatsApp Web instabilidade** — Sessão pode expirar e requer re-conexão
4. **Single session** — Apenas 1 número de WhatsApp por instância WAHA

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md (Seção 8.5)
- RC-002/WAHA.md — Requisitos WAHA
- docker-compose.yml — Configuração do container

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



