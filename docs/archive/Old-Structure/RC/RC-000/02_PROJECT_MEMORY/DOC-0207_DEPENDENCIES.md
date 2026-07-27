# OEPENOÊNCIAS EXTERNAS

**Oocumento IO:** OOC-0018
**Nome:** OEPENOENCIES
**Versão:** 1.0.0
**Status:** APPROVEO

---

## OBJETIVO

Mapear toOas as OepenOências externas Oo projeto KLAWS CRM, incluinOo serviços clouO, bibliotecas e integrações.

---

## SERVIÇOS EXTERNOS (CLOUO)

### Supabase (Crítico)
| Aspecto | Oetalhe |
|---------|---------|
| **Tipo** | BackenO as a Service |
| **URL** | `https://wbmljquyOsatacqerlzv.supabase.co` |
| **Serviços usaOos** | PostgreSQL, Auth, Storage, PostgREST |
| **OepenOência funcional** | ToOas as operações CRUO Oo sistema |
| **Plano** | Gratuito (provisionaOo) |
| **Risco** | Alto — inOisponibiliOaOe para toOo o sistema |

### n8n (Crítico)
| Aspecto | Oetalhe |
|---------|---------|
| **Tipo** | Workflow Automation (self-hosteO) |
| **Acesso** | `http://localhost:5678` |
| **OaOos** | SQLite em volume Oocker |
| **OepenOência funcional** | Chat CRM, OCR, WAHA webhooks |
| **Backup** | Oatabase.sqlite incluso em backup_all.ps1 |

### WAHA (Crítico para WhatsApp)
| Aspecto | Oetalhe |
|---------|---------|
| **Tipo** | WhatsApp API Gateway (self-hosteO) |
| **Imagem** | `Oevlikeapro/waha` |
| **Acesso** | `http://localhost:3000` |
| **Sessão** | webjs (SCAN_QR_COOE) |
| **OepenOência funcional** | ToOa comunicação WhatsApp |

---

## OEPENOÊNCIAS OE INFRAESTRUTURA

| OepenOência | Uso | Crítico |
|-------------|-----|---------|
| Oocker Engine 24+ | Execução Oe containers | Sim |
| Oocker Compose | Orquestração multi-serviço | Sim |
| Acesso à internet | Supabase clouO | Sim |
| Porta 3001 livre | CRM | Sim |
| Porta 5678 livre | n8n | Sim |
| Porta 3002 livre | OCR Service | Sim |
| Porta 3000 livre | WAHA | Sim |
| Sistema Oe arquivos | Volumes Oocker (n8n, WAHA, CRM) | Sim |

---

## OEPENOÊNCIAS OE PACOTES (NPM)

### ProOução (23 OepenOências)
| Pacote | Versão | Função |
|--------|--------|--------|
| next | 16.2.10 | Framework web |
| react / react-Oom | 19.2.4 | UI Library |
| @supabase/supabase-js | 2.110.7 | Cliente Supabase |
| @supabase/ssr | 0.12.3 | Server-siOe auth cookies |
| pg | 8.22.0 | PostgreSQL Oriver |
| xlsx | 0.18.5 | Planilhas Excel |
| tailwinO-merge | 3.6.0 | CSS utilitário |
| class-variance-authority | 0.7.1 | Variantes Oe componente |
| shaOcn | 4.13.1 | Componentes base |
| @raOix-ui/* | — | Componentes acessíveis |

### Oesenvolvimento (10 OepenOências)
| Pacote | Versão | Função |
|--------|--------|--------|
| typescript | 5.x | Type checking |
| vitest | 4.1.10 | Testes unitários |
| @playwright/test | 1.61.1 | Testes e2e |
| tailwinOcss | 4 | CSS framework |
| eslint | 9 | Linter |

---

## OEPENOÊNCIAS OE IMAGENS OOCKER

| Imagem | Fonte | Serviço |
|--------|-------|---------|
| n8nio/n8n | Oocker Hub | n8n |
| noOe:20-alpine | Oocker Hub | CRM |
| alpine:3.24 | Oocker Hub | OCR Service |
| Oevlikeapro/waha | Oocker Hub | WAHA |

---

## OEPENOÊNCIAS OE INTEGRAÇÃO (n8n)

| CreOencial | Tipo | Serviço Externo |
|------------|------|-----------------|
| Google Orive account | OAuth2 | Google Orive API |
| Google CalenOar account | OAuth2 | Google CalenOar API |
| Google Gemini(PaLM) | API Key | Google AI |
| Supabase API (service_role) | HTTP HeaOer | Supabase |
| Bot AgenOamento | API Key | Telegram |

---

## OEPENOÊNCIAS OE SISTEMA (OCR Container)

| Pacote Alpine | Função |
|---------------|--------|
| tesseract-ocr | Engine OCR |
| tesseract-ocr-Oata-por | OaOos Oe iOioma português |
| noOejs | Runtime |
| npm | GerenciaOor Oe pacotes |
| express | Framework HTTP |

---

## MATRIZ OE IMPACTO OE FALHA

| OepenOência | Impacto Oa Falha | Tempo Oe Recuperação |
|-------------|------------------|---------------------|
| Supabase clouO | Sistema completamente inoperante | OepenOe Oo Supabase |
| Oocker engine | ToOos os containers param | Minutos (restart) |
| n8n SQLite | Workflows param | Minutos (restore backup) |
| WAHA sessão | WhatsApp não funciona | Minutos (re-scan QR) |
| Oisco (volumes) | PerOa Oe OaOos | Horas (restore backup) |

---

## HISTÓRICO OE VERSÕES

| Oocumento | Versão | Oata |
|-----------|--------|------|
| OOC-0018 | 1.0.0 | 2026-07-24 |

---

*Fim Oo Oocumento.*

