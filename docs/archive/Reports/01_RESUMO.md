# 01_RESUMO.md — CRM Chat (Simplified Webhook) — WFCRM001chat01

## Identificação
- **Nome**: CRM Chat (Simplified Webhook)
- **ID Interno**: WFCRM001chat01
- **Versão Ativa**: 4f5940f8-1230-4501-aedb-3ce706528bd0
- **Status**: Ativo (produção)
- **Nós**: 21
- **Última Atualização**: 2026-07-21T17:51:44.025804

## Objetivo do Workflow
Workflow principal do chat CRM. Recebe mensagens do frontend via webhook, roteia por tipo de mídia, detecta comprovantes, encaminha para processamento OCR, e processa texto via IA (Gemini) com ferramentas de Google Calendar.

---

## 1. Quem Chama Este Workflow

| Origem | Mecanismo | Endpoint |
|--------|-----------|----------|
| **Frontend React (Chat v2)** | POST via Next.js rewrite | `/api/webhook/crm-chat` → `http://n8n:5678/webhook/crm-chat` |
| **WAHA Webhook (WhatsApp)** | HTTP POST interno (n8n → n8n) | `http://localhost:5678/webhook/crm-chat` |

**WAHA Webhook** (workflow `8SXdF8J3lkwJOJXH`) encaminha mensagens WhatsApp normalizadas para este workflow com `source=whatsapp`, `user_id=from`, `message=body.message`.

---

## 2. Webhook Utilizado

| Parâmetro | Valor |
|-----------|-------|
| **Método** | POST |
| **Path** | `/crm-chat` |
| **Response Mode** | `lastNode` |
| **Webhook ID** | `wh_crm_1784660989708` |
| **Autenticação** | Nenhuma (exposto publicamente via porta 5678) |

---

## 3. Entradas Aceitas

### Via FormData (Frontend)
```json
{
  "user_id": "string (obrigatório)",
  "message": "string (texto da mensagem)",
  "files": "binary (opcional - imagem/PDF)",
  "name": "string (opcional)",
  "cargo": "string (opcional)",
  "source": "string (opcional, default: 'web')"
}
```

### Via JSON (WAHA Webhook)
```json
{
  "user_id": "string (número WhatsApp)",
  "message": "string (texto da mensagem)",
  "_file_type": "text|image|pdf|audio|video",
  "_file_name": "string (opcional)",
  "source": "whatsapp"
}
```

### Tipos de Mídia Suportados
| Tipo | `_file_type` | MIME Types | Extensões |
|------|--------------|------------|-----------|
| **Texto** | `text` | — | — |
| **Imagem** | `image` | `image/jpeg`, `image/png`, `image/jpg` | `.jpg`, `.jpeg`, `.png` |
| **PDF** | `pdf` | `application/pdf` | `.pdf` |
| **Áudio** | `audio` | `audio/*` | — |
| **Vídeo** | `video` | `video/*` | — |
| **Planilha** | Não suportado diretamente | — | — |

> **Nota**: Planilhas (.xls, .xlsx, .csv) são bloqueadas no **frontend** (`validateFile`), mas se chegarem ao n8n não há roteamento específico.

---

## 4. Identificação do Tipo de Entrada

Realizada em **cascata** via nós `IF` sequenciais (ordem de prioridade):

1. **`Router: Imagem?`** — `{{ $json.body._file_type || $json.body.file_type || "text" }} == "image"`
2. **`Router: PDF?`** — `== "pdf"`
3. **`Router: Audio?`** — `== "audio"`
4. **`Router: Video?`** — `== "video"`
5. **Default (texto)** — cai no nó `DADOS` → `AI Agent`

**Detecção de Comprovante** (nó `Detectar Comprovante`):
- Verifica MIME type válido (`image/jpeg`, `image/png`, `image/jpg`, `application/pdf`)
- Verifica extensão válida (`.jpg`, `.jpeg`, `.png`, `.pdf`)
- Procura **keywords** no nome do arquivo: `comprovante`, `boleto`, `pagamento`, `depósito`, `extrato`, `recibo`, `pix`, `transferência`, `holerite`, `rendimento`, `notafiscal`, `nf`, `fatura`, `mensalidade`, `contribuição`

---

## 5. Decisão de Roteamento

```mermaid
flowchart TD
    A[Webhook] --> B[Salvar no Buffer]
    B --> C[Detectar Comprovante]
    C --> D{É Comprovante?}
    D -->|Sim| E[Enviar para Agente Comprovante]
    D -->|Não| F{Imagem?}
    F -->|Sim| G[OCR_PENDING Imagem]
    F -->|Não| H{PDF?}
    H -->|Sim| I[OCR_PENDING PDF]
    H -->|Não| J{Áudio?}
    J -->|Sim| K[AUDIO_PENDING]
    J -->|Não| L{Vídeo?}
    L -->|Sim| M[VIDEO_PENDING]
    L -->|Não| N[DADOS → AI Agent]
```

---

## 6. Workflows Chamados

| Workflow Destino | Trigger | Método | Payload |
|------------------|---------|--------|---------|
| **Agente_Comprovante** (`WFCRM001comp01`) | Nó `Enviar para Agente Comprovante` | POST HTTP | `{ user_id, message, file_base64, file_name, file_type }` |
| **Google Calendar** | AI Agent (ferramentas) | API OAuth2 | Via `VERIFICAR AGENDA`, `Criar Evento`, `Delete an event` |

---

## 7. APIs Externas Chamadas

| API | Credencial | Uso |
|-----|------------|-----|
| **Google Gemini (Gemini 3.6 Flash)** | `googlePalmApi` (id: `SHCrSearl3r2JwZp`) | LLM do AI Agent |
| **Google Calendar** | `googleCalendarOAuth2Api` (id: `2oseAt8crzIC3A6h`) | Consultar/criar/cancelar agendamentos |
| **n8n Self-call** | — | POST `http://localhost:5678/webhook/comprovante` |

---

## 8. Resposta ao Frontend

- **Modo**: `responseMode=lastNode`
- **Nó Final**: `Format Response`
- **Formato**:
```json
{
  "text": "string (resposta da IA ou mensagem de fallback)"
}
```
- **Fallback** (quando IA falha): `"No momento o assistente esta temporariamente indisponivel devido ao limite de requisicoes da IA. Sua mensagem foi recebida. Tente novamente em alguns instantes."`
- **Timeout**: Sem timeout explícito no webhook (depende do LLM e ferramentas)

---

## Credenciais Utilizadas
| Tipo | ID | Nome |
|------|-----|------|
| `googlePalmApi` | `SHCrSearl3r2JwZp` | Google Gemini(PaLM) Api account |
| `googleCalendarOAuth2Api` | `2oseAt8crzIC3A6h` | Google Calendar account |

---

## Variáveis de Ambiente
- `GEMINI_API_KEY` (via docker-compose, injetada na credencial `googlePalmApi`)

---

## Observações Gerais
- Workflow mais complexo e crítico do sistema
- Roteia por tipo de mídia **antes** da IA
- Chamado tanto pelo frontend React quanto pelo WAHA Webhook
- **Não exportado no repositório** — apenas existe no banco SQLite do n8n
- Versão no repositório (`WFCRM001comp01_ai.json`) é do **Agente Comprovante**, não deste workflow