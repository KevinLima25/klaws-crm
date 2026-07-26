# 02_MAPA_DO_FLUXO.md — Diagrama do CRM Chat (Simplified Webhook)

---

## Diagrama Mermaid (Visualização Completa)

```mermaid
flowchart TD
    %% ==== ESTILOS ====
    classDef webhook fill:#1f77b4,color:#fff,stroke:#333,stroke-width:2px
    classDef code fill:#ff7f0e,color:#fff,stroke:#333,stroke-width:1px
    classDef setNode fill:#2ca02c,color:#fff,stroke:#333,stroke-width:1px
    classDef agent fill:#d62728,color:#fff,stroke:#333,stroke-width:2px
    classDef llm fill:#9467bd,color:#fff,stroke:#333,stroke-width:1px
    classDef memory fill:#8c564b,color:#fff,stroke:#333,stroke-width:1px
    classDef tool fill:#e377c2,color:#fff,stroke:#333,stroke-width:1px
    classDef ifNode fill:#7f7f7f,color:#fff,stroke:#333,stroke-width:1px
    classDef pending fill:#bcbd22,color:#000,stroke:#333,stroke-width:1px
    classDef error fill:#d62728,color:#fff,stroke:#333,stroke-width:2px
    classDef extCall fill:#17becf,color:#fff,stroke:#333,stroke-width:2px,stroke-dasharray: 5 5

    %% ==== ENTRADA ====
    WEBHOOK[CRM Webhook v2\nPOST /crm-chat\nresponseMode=lastNode\n⚠️ SEM AUTH]
    BUFFER[Salvar no Buffer\nCode: extrai user_id, message\nfile_name, file_type do body/binary]
    DETECT[Detectar Comprovante\nCode: valida MIME/ext + keywords\nno filename → eh_comprovante]
    COMPROVANTE{Router: Comprovante?\n$json.eh_comprovante === true}

    %% ==== ROTEAMENTO MÍDIA (CASCATA) ====
    IMG{Router: Imagem?\n_file_type == "image"}
    PDF{Router: PDF?\n_file_type == "pdf"}
    AUDIO{Router: Audio?\n_file_type == "audio"}
    VIDEO{Router: Video?\n_file_type == "video"}
    SPREADSHEET{Router: Planilha?\nMIME/ext spreadsheet\n❌ NÃO EXISTE}

    %% ==== RESPOSTAS PENDING (PLACEHOLDERS) ====
    OCR_IMG[OCR_PENDING (Imagem)\nSet: "Recebi sua imagem.\nOCR em breve."]
    OCR_PDF[OCR_PENDING (PDF)\nSet: "Recebi seu PDF.\nOCR em breve."]
    AUDIO_P[AUDIO_PENDING\nSet: "Recebi seu áudio.\nProcessamento em breve."]
    VIDEO_P[VIDEO_PENDING\nSet: "Recebi seu vídeo.\nProcessamento em breve."]
    SHEET_P[SPREADSHEET_PENDING\nSet: "Planilha recebida.\nProcessamento em breve."\n❌ NÓ INEXISTENTE]

    %% ==== FLUXO TEXTO / IA ====
    DADOS[DADOS\nSet: ID=user_id, NAME=user_id,\nMESSAGE=message, DATE=now BR]
    AGENT[AI Agent\nLangChain Agent\nGemini 3.6 Flash\nSystem Prompt: Agendamento CDT\n⚠️ continueOnFail=true]
    FORMAT[Format Response\nSet: text = output || text || fallback]
    MEMORY[Simple Memory\nsessionKey=$json.ID\ncontextWindow=20]

    %% ==== FERRAMENTAS IA ====
    CAL_CHECK[VERIFICAR AGENDA\nGoogle Calendar Tool\ngetAll events]
    CAL_CREATE[Criar Evento\nGoogle Calendar Tool\ncreate event]
    CAL_DELETE[Delete an Event\nGoogle Calendar Tool\ndelete event]

    %% ==== CHAMADA EXTERNA (FIRE-AND-FORGET) ====
    SEND_COMP[Enviar para Agente Comprovante\nCode: HTTP POST\nhttp://localhost:5678/webhook/comprovante\npayload: user_id, message,\nfile_base64, file_name, file_type\n⚠️ NÃO AGUARDA RESPOSTA]

    %% ==== CONEXÕES PRINCIPAIS ====
    WEBHOOK --> BUFFER
    BUFFER --> DETECT
    DETECT --> COMPROVANTE

    %% Comprovante detectado → encaminha
    COMPROVANTE -->|true| SEND_COMP
    SEND_COMP -.->|FIRE & FORGET\nRESULTADO PERDIDO| EXT_COMP[Agente Comprovante\nWFCRM001comp01\n/webhook/comprovante]

    %% Não comprovante → cascade de mídia
    COMPROVANTE -->|false| IMG
    IMG -->|true| OCR_IMG
    IMG -->|false| PDF
    PDF -->|true| OCR_PDF
    PDF -->|false| AUDIO
    AUDIO -->|true| AUDIO_P
    AUDIO -->|false| VIDEO
    VIDEO -->|true| VIDEO_P
    VIDEO -->|false| DADOS

    %% Planilha (não implementada) cairia aqui
    %% VIDEO -->|false| SPREADSHEET
    %% SPREADSHEET -->|true| SHEET_P
    %% SPREADSHEET -->|false| DADOS

    %% Fluxo texto/IA
    DADOS --> AGENT
    AGENT --> FORMAT

    %% Memória anexada (conexão ai_memory)
    MEMORY -.->|ai_memory\nsessionKey=ID| AGENT

    %% LLM anexado (conexão ai_languageModel)
    GEMINI[Google Gemini Chat Model\nmodels/gemini-3.6-flash\nCredential: SHCrSearl3r2JwZp\n⚠️ DUPLICADA] -.->|ai_languageModel| AGENT

    %% Tools anexadas (conexões ai_tool)
    CAL_CHECK -.->|ai_tool| AGENT
    CAL_CREATE -.->|ai_tool| AGENT
    CAL_DELETE -.->|ai_tool| AGENT

    %% Resposta final do webhook (lastNode = Format Response)
    FORMAT -->|responseMode=lastNode\nRETORNA {text}| WEBHOOK

    %% Estilos
    class WEBHOOK webhook
    class BUFFER,DETECT,SEND_COMP code
    class DADOS,OCR_IMG,OCR_PDF,AUDIO_P,VIDEO_P,FORMAT setNode
    class AGENT agent
    class GEMINI llm
    class MEMORY memory
    class CAL_CHECK,CAL_CREATE,CAL_DELETE tool
    class COMPROVANTE,IMG,PDF,AUDIO,VIDEO,SPREADSHEET ifNode
    class OCR_IMG,OCR_PDF,AUDIO_P,VIDEO_P,SHEET_P pending
    class EXT_COMP extCall
```

---

## Fluxo Sequencial (Texto)

```
1. ENTRADA
   ├─ POST /webhook/crm-chat (FormData ou JSON)
   ├─ Headers: nenhum obrigatório (⚠️ sem auth)
   └─ Body: user_id, message, files (binary), _file_type, _file_name, source

2. NORMALIZAÇÃO
   └─ Salvar no Buffer: extrai campos do body/binary → passa adiante inalterado

3. DETECÇÃO DE COMPROVANTE
   ├─ Lê MIME/ext do binary OU body._file_type
   ├─ Keywords: comprovante, boleto, pagamento, depósito, extrato, recibo, pix, transferência, holerite, rendimento, notafiscal, nf, fatura, mensalidade, contribuição
   └─ Output: eh_comprovante (boolean), file_name, file_type

4. ROTEAMENTO PRINCIPAL
   ├─ SE eh_comprovante == true
   │   └─ Enviar para Agente Comprovante (HTTP POST localhost:5678/webhook/comprovante)
   │       ⚠️ FIRE-AND-FORGET — não aguarda, não retorna resultado ao usuário
   └─ SE eh_comprovante == false
       └─ CASCATA DE MÍDIA (ordem fixa):
           ├─ Imagem? → OCR_PENDING (Imagem)
           ├─ PDF? → OCR_PENDING (PDF)
           ├─ Áudio? → AUDIO_PENDING
           ├─ Vídeo? → VIDEO_PENDING
           └─ (Planilha? → ❌ NÃO EXISTE → cai em texto)
               └─ TEXTO PURO → DADOS → AI Agent

5. PROCESSAMENTO IA (TEXTO)
   ├─ DADOS: monta ID, NAME, MESSAGE, DATE (BR)
   ├─ AI Agent (LangChain):
   │   ├─ System Prompt: Agendamento CDT (200+ linhas hardcoded)
   │   ├─ LLM: Gemini 3.6 Flash (credencial SHCrSearl3r2JwZp)
   │   ├─ Memória: Simple Memory (sessionKey=ID=user_id, window=20)
   │   └─ Tools: VERIFICAR AGENDA, Criar Evento, Delete Event (Google Calendar)
   └─ Format Response: extrai output/text → fallback se vazio/erro

6. RESPOSTA WEBHOOK
   └─ responseMode=lastNode → retorna { "text": "..." }
```

---

## Roteamento por Tipo de Entrada (Resposta à Seção "ROTEAMENTO" do Contrato)

| Tipo de Entrada | `_file_type` / MIME | Rota no Workflow | Nó Final | Observação |
|-----------------|---------------------|------------------|----------|------------|
| **Texto** | `text` / ausente | `VIDEO?` → false → `DADOS` | `AI Agent` → `Format Response` | Fluxo principal |
| **Comprovante (Imagem/PDF)** | `image`/`pdf` + keywords no filename | `Detectar Comprovante` → true | `Enviar para Agente Comprovante` | ⚠️ Resultado perdido |
| **Imagem (não comprovante)** | `image` | `Router: Imagem?` → true | `OCR_PENDING (Imagem)` | Placeholder |
| **PDF (não comprovante)** | `pdf` | `Router: PDF?` → true | `OCR_PENDING (PDF)` | Placeholder |
| **Áudio** | `audio` | `Router: Audio?` → true | `AUDIO_PENDING` | Placeholder |
| **Vídeo** | `video` | `Router: Video?` → true | `VIDEO_PENDING` | Placeholder |
| **Planilha (.xls/.xlsx/.csv)** | `application/vnd.ms-excel` etc | **NÃO ROTEADA** → cai em texto | `AI Agent` | ❌ Bug: IA tenta agendar com CSV |

---

## Sub-Workflows / Chamadas Externas

| Workflow Alvo | Trigger | Método | Payload | Síncrono? |
|---------------|---------|--------|---------|-----------|
| **Agente Comprovante** (`WFCRM001comp01`) | `Enviar para Agente Comprovante` | POST HTTP | `{user_id, message, file_base64, file_name, file_type}` | **NÃO** (fire-and-forget) |
| **Google Calendar** | AI Agent (tools) | OAuth2 API | Via n8n Google Calendar Tool | Sim (tool call bloqueante) |

---

## Pontos de Falha Conhecidos no Fluxo

| # | Ponto | Tipo | Consequência |
|---|-------|------|--------------|
| 1 | Webhook sem auth | Segurança | Injeção arbitrária |
| 2 | `Enviar para Agente Comprovante` não aguarda | Arquitetura | Usuário não vê OCR |
| 3 | Roteamento confia em `_file_type` | Validação | Bypass de tipo |
| 4 | Planilha não roteada | Funcionalidade | IA alucina com CSV |
| 5 | `continueOnFail: true` no Agent | Observabilidade | Erros silenciosos |
| 6 | `localhost:5678` no self-call | Infra | Quebra em K8s |
| 7 | `responseMode=lastNode` sem error handling | UX | HTML de erro no frontend |
| 8 | Memória por `user_id` apenas | Contexto | Vazamento entre abas |

---

## Legenda Visual (Para Apresentação)

```
🔵 AZUL      = Webhook (entrada/saída HTTP)
🟠 LARANJA   = Code (lógica customizada JS)
🟢 VERDE     = Set (transformação, constantes, placeholders)
🔴 VERMELHO  = AI Agent (núcleo decisório LangChain)
🟣 ROXO      = LLM (Google Gemini)
🟤 MARROM    = Memory (contexto conversacional)
💗 ROSA      = Tools (Google Calendar)
⚫ CINZA     = IF (roteamento condicional)
🟡 AMARELO   = Pending (respostas placeholder "em breve")
🔷 CIANO     = Chamada externa (workflow/serviço)
```