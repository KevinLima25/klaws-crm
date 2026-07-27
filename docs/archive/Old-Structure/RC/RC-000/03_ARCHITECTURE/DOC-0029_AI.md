# ARQUITETURA DE IA

**Documento ID:** DOC-0208
**Nome:** AI_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura de Inteligência Artificial no KLAWS CRM, incluindo OCR, classificação de mensagens e processamento de documentos.

---

## COMPONENTES DE IA

| Componente | Tecnologia | Função |
|------------|-----------|--------|
| OCR | Tesseract (open-source) | Extração de texto de imagens/documentos |
| Classificação | Google Gemini (via n8n) | Classificação de mensagens do chat |
| Processamento | n8n workflows | Orquestração dos fluxos de IA |
| Extract | Regex + heurística | Extração de campos de comprovantes |

---

## OCR — TESSERACT

### Arquitetura
```mermaid
graph LR
    subgraph "OCR Service Container"
        EX[Express Server<br/>:3002]
        TES[Tesseract CLI<br/>-l por --psm 3]
    end

    subgraph "Processamento"
        N8N[n8n]
        CRM[CRM API]
    end

    subgraph "Input"
        IMG[Imagem/PDF<br/>base64 data URI]
    end

    IMG -->|POST /ocr| EX
    EX --> TES
    TES -->|stdout| EX
    EX -->|{ text, engine }| N8N
    N8N --> CRM
```

### Fluxo de OCR
1. Comprovante é enviado para n8n (POST /webhook/comprovante)
2. n8n extrai o anexo e converte para base64 data URI
3. n8n chama OCR Service: `POST /ocr { base64Image: "data:image/...;base64,..." }`
4. OCR Service decodifica, executa Tesseract CLI
5. Tesseract retorna texto extraído (stdout)
6. OCR Service responde: `{ text: "...", engine: "tesseract" }`
7. n8n processa o resultado e armazena no banco

### Configuração Tesseract
| Parâmetro | Valor |
|-----------|-------|
| Idioma | `por` (Português) |
| PSM | `3` (Page Segmentation Mode automático) |
| Input | Arquivo temporário em `/tmp/ocr_*` |
| Timeout | 30 segundos |

### API OCR Service
| Método | Rota | Request | Response |
|--------|------|---------|----------|
| POST | `/ocr` | `{ base64Image: string }` | `{ text: string, engine: "tesseract" }` |
| GET | `/health` | — | `{ status: "ok" }` |

---

## CLASSIFICAÇÃO DE MENSAGENS — GOOGLE GEMINI

A classificação de mensagens do chat é realizada pelo n8n utilizando a credencial Google Gemini(PaLM) API (ID: SHCrSearl3r2JwZp).

### Fluxo
1. Mensagem chega via WhatsApp ou chat web
2. n8n CRM Chat workflow é acionado
3. Google Gemini classifica a mensagem (intenção, sentimento, urgência)
4. Baseado na classificação, a mensagem é roteada para fila apropriada ou respondida automaticamente

---

## PROCESSAMENTO DE DOCUMENTOS

O módulo de documentos (`src/modules/documents`) suporta múltiplos tipos de processamento via IA:

| Tipo de Processamento | Descrição |
|----------------------|-----------|
| `ocr` | Extração de texto |
| `classification` | Classificação do tipo de documento |
| `field_extraction` | Extração de campos específicos (valor, data, etc.) |
| `validation` | Validação de dados extraídos |
| `comprovante_conference` | Conferência de comprovante |
| `alert_generation` | Geração de alertas baseados no conteúdo |

### Estados do Processamento
```
queued → running → completed
                → failed
                → skipped
```

---

## WORKFLOWS DE IA NO N8N

| Workflow | Tipo de IA | Função |
|----------|-----------|--------|
| CRM Chat (WFCRM001chat01) | Gemini + Heurística | Classificação e resposta de mensagens |
| Agente_Comprovante (WFCRM001comp01) | Tesseract OCR | Extração de texto de comprovantes |
| Agente_Agendamento (UH5kg99biTCqPZ1F) | — | Gestão de agendamentos |

---

## LIMITAÇÕES DA IA

| Componente | Limitação |
|------------|-----------|
| Tesseract | Precisão variável com documentos de baixa qualidade |
| Gemini (n8n) | Depende de conectividade com API Google |
| Heurística | Regras fixas para extração de campos podem falhar com formatos não previstos |

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md (Seção 13, 14)
- DOC-0204_N8N.md — Workflows n8n
- infraestructure/ocr-service/server.js — Implementação OCR

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



