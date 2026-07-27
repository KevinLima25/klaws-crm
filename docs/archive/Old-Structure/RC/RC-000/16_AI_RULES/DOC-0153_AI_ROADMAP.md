# ROADMAP DA ARQUITETURA DE IA

**Documento ID:** DOC-0153
**Nome:** AI_ROADMAP
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar o roadmap da arquitetura de IA do KLAWS CRM.

---

## IA IMPLEMENTADA

| Componente | Tecnologia | Status | Uso |
|------------|-----------|--------|-----|
| OCR | Tesseract | ✅ | Extração de texto de comprovantes |
| Classificação | Google Gemini (via n8n) | ✅ | Classificação de mensagens do chat |
| Automação | n8n workflows | ✅ | Orquestração de processos |

---

## IA EM OPERAÇÃO

### OCR (Tesseract)
- **Engine:** Tesseract CLI
- **Idioma:** Português (`-l por`)
- **PSM:** 3 (automático)
- **Input:** Imagens via base64 data URI
- **Endpoint:** POST /ocr
- **Workflow n8n:** Agente_Comprovante (WFCRM001comp01)

### Classificação de Mensagens (Gemini)
- **Engine:** Google Gemini (PaLM) API
- **Credencial:** n8n (SHCrSearl3r2JwZp)
- **Workflow n8n:** CRM Chat (WFCRM001chat01)
- **Função:** Classificar intenção, sentimento, urgência

### Processamento de Documentos
- **Tipos:** ocr, classification, field_extraction, validation, comprovante_conference, alert_generation
- **Engine:** n8n + OCR Service
- **Tabela:** document_processing

---

## FERRAMENTAS DISPONÍVEIS PARA AGENTES

| Ferramenta | Uso | Limitação |
|-----------|-----|-----------|
| Supabase MCP | Consulta ao banco | Apenas leitura (MCP) |
| Playwright | Testes e2e | Navegador headless |
| n8n | Workflows | UI manual |
| Tesseract | OCR | Apenas texto de imagens |
| Gemini | Classificação | Via n8n apenas |

---

## ROADMAP FUTURO

| Período | Item | Prioridade |
|---------|------|-----------|
| Curto prazo | Google Drive API (implementar adapter) | Alta |
| Curto prazo | Google Calendar API (implementar adapter) | Alta |
| Médio prazo | Google Gemini diretamente no CRM | Média |
| Médio prazo | Classificação automática de documentos | Média |
| Longo prazo | Chatbot com IA generativa no CRM | Baixa |
| Longo prazo | Análise preditiva de conciliação | Baixa |

---

## REFERÊNCIAS

- DOC-0208_AI.md — Arquitetura de IA
- DOC-0204_N8N.md — Workflows n8n

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



