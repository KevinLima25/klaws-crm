# REGRAS DE NEGÓCIO — OCR

**Documento ID:** DOC-0037
**Nome:** OCR_BUSINESS_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras de negócio para o processamento OCR de comprovantes no KLAWS CRM.

---

## REGRA OCR-001: FORMATOS DE ENTRADA

| Campo | Descrição |
|-------|-----------|
| **Formatos aceitos** | JPEG, PNG (imagens), PDF (convertido para imagem) |
| **Formato de envio** | Base64 data URI: `data:{mimeType};base64,{data}` |
| **Campo esperado** | `base64Image` no body da requisição |
| **Tamanho máximo** | 50MB (configurado no Express body-parser) |

---

## REGRA OCR-002: PROCESSAMENTO

| Campo | Descrição |
|-------|-----------|
| **Engine** | Tesseract OCR |
| **Idioma** | Português (`-l por`) |
| **PSM** | 3 (Page Segmentation Mode automático) |
| **Input** | Arquivo temporário em `/tmp/ocr_*` |
| **Timeout** | 30 segundos |
| **Output** | Texto extraído via stdout |

### Fluxo
```
Imagem/PDF → base64 data URI → POST /ocr
                                    ↓
                    OCR Service (Express + Tesseract)
                                    ↓
                    { text: "...", engine: "tesseract" }
```

---

## REGRA OCR-003: VALIDAÇÕES

| Cenário | Resposta |
|---------|----------|
| Imagem válida enviada | HTTP 200, `{ text: "...", engine: "tesseract" }` |
| Nenhuma imagem enviada | HTTP 400, `{ error: "no_image_data", text: "" }` |
| Data URI inválida | HTTP 400, `{ error: "invalid_data_uri", text: "" }` |
| Erro Tesseract | HTTP 200, `{ error: "...", text: "", engine: "tesseract" }` |

---

## REGRA OCR-004: CAMPOS EXTRAÍDOS DE COMPROVANTES

| Campo | Descrição | Origem |
|-------|-----------|--------|
| nome_pagador | Nome de quem pagou | OCR + heurística |
| valor | Valor do pagamento | OCR + regex |
| data_hora | Data e hora do pagamento | OCR + regex |
| matrículas | Lista de matrículas associadas | OCR + heurística |

---

## REGRA OCR-005: WORKFLOW N8N

| Campo | Descrição |
|-------|-----------|
| **Workflow** | Agente_Comprovante (WFCRM001comp01) |
| **Trigger** | POST /webhook/comprovante |
| **Processamento** | 1. Extrai anexo<br/>2. Converte para base64<br/>3. Chama OCR Service<br/>4. Processa resultado<br/>5. Armazena no banco |

---

## CRITÉRIOS DE ACEITE

- OCR funcional com Tesseract/português
- Validação correta de entradas inválidas
- n8n workflow processa comprovantes recebidos
- Extração de texto de imagens reais

---

## REFERÊNCIAS

- CÓDIGO: `infrastructure/ocr-service/server.js`
- RC-002/OCR.md — Requisitos OCR
- DOC-0208_AI.md — Arquitetura de IA

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



