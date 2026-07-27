# PROBLEMAS CONHECIDOS — HIGH

**Documento ID:** DOC-0063
**Nome:** HIGH_ISSUES
**Versão:** 1.0.0
**Status:** APPROVED

---

## ISH-001: WAHA WhatsApp não conectado

| Campo | Valor |
|-------|-------|
| **ID** | ISH-001 |
| **Título** | WAHA — Sessão WhatsApp em SCAN_QR_CODE |
| **Severidade** | HIGH |
| **Categoria** | Integração |
| **Status** | Aberto |

### Descrição
WAHA container está saudável e API responde em `http://localhost:3000`, mas a sessão `webjs` encontra-se em estado `SCAN_QR_CODE`. Nenhuma mensagem pode ser enviada ou recebida via WhatsApp.

### Impacto
Conexão, Sessão, Recebimento e Envio de mensagens WhatsApp (WAHA.md) completamente indisponíveis.

### Causa
Sessão WhatsApp Web requer escaneamento de QR code com o celular. Este processo não foi executado.

### Solução Temporária
Nenhuma (requer ação manual).

### Solução Definitiva
Acessar WAHA Swagger UI em `http://localhost:3000`, autenticar e escanear QR code com WhatsApp Business.

### Prioridade
Alta — Bloqueador de Go Live parcial

---

## ISH-002: ngrok como webhook URL

| Campo | Valor |
|-------|-------|
| **ID** | ISH-002 |
| **Título** | ngrok como URL pública de webhooks n8n |
| **Severidade** | HIGH |
| **Categoria** | Infraestrutura |
| **Status** | Aberto |

### Descrição
O n8n está configurado com `N8N_WEBHOOK_URL=https://thread-urologist-catching.ngrok-free.dev/`. Esta URL é temporária, pública e sem garantia de disponibilidade.

### Impacto
Webhooks podem ficar indisponíveis se ngrok parar ou URL mudar. WAHA envia eventos para `host.docker.internal:5678` (interno), mas webhooks externos dependem do ngrok.

### Causa
Ambiente de desenvolvimento local sem IP público ou DNS configurado.

### Solução Definitiva
Configurar domínio fixo + reverse proxy (nginx/Caddy) com SSL.

### Prioridade
Alta

---

## ISH-003: CRM em modo dev (npm run dev)

| Campo | Valor |
|-------|-------|
| **ID** | ISH-003 |
| **Título** | CRM rodando em npm run dev |
| **Severidade** | HIGH |
| **Categoria** | Infraestrutura |
| **Status** | Aberto |

### Descrição
O CRM executa `npm run dev` (Next.js development mode) dentro do container. Sem otimizações de produção, sem minificação, sem tree shaking, sem compilação estática.

### Impacto
Performance reduzida, consumo maior de memória, possíveis vazamentos.

### Solução Definitiva
Alterar para `next build && next start` em produção.

### Prioridade
Alta

---

## ISH-004: Sem infraestrutura de produção

| Campo | Valor |
|-------|-------|
| **ID** | ISH-004 |
| **Título** | Infraestrutura de produção inexistente |
| **Severidade** | HIGH |
| **Categoria** | Infraestrutura |
| **Status** | Aberto |

### Descrição
O sistema está configurado apenas para ambiente local (Docker Desktop). Não há:
- Ambiente de produção dedicado
- SSL/HTTPS configurado
- Domínio configurado
- Reverse proxy (nginx, Caddy, Traefik)
- Docker compose de produção
- Variáveis de ambiente de produção (.env.production)
- Sistema de backup automatizado

### Impacto
Impossibilidade de publicar o sistema em produção sem estas configurações.

### Causa
Projeto em fase de homologação/piloto. Infraestrutura de produção será configurada após aprovação do piloto.

### Solução Definitiva
Configurar ambiente de produção conforme checklist em GO_LIVE_REPORT.md.

### Prioridade
Alta

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
