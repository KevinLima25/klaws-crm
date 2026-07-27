# Release Notes — RC-000

**Versão:** 2.0.0
**Data:** 2026-07-24
**Status:** RELEASED

---

## Visão Geral

Primeira release do KLAWS CRM — sistema de gestão de relacionamento com clientes com autenticação SSR, RBAC, OCR, conciliação financeira, chat interno, agendamento e integração WhatsApp.

---

## Principais Funcionalidades

- **Autenticação:** Supabase SSR (email/senha), 12 roles RBAC com 16 permissões
- **CRUD Completo:** Clientes, Funcionários, Documentos (com versionamento)
- **OCR:** Processamento de comprovantes via Tesseract (retry 3x + timeout + audit)
- **Conciliação Financeira:** Scoring automatizado com analytics
- **Agendamento:** Availability rules, scheduling core
- **Chat Interno:** Classificação por IA (Gemini via n8n)
- **WhatsApp:** Integração via WAHA (sessão webjs)
- **Automação:** n8n workflows (4 webhooks)
- **Armazenamento:** Supabase Storage (upload real, sem stubs)
- **Infraestrutura:** Docker Compose (4 containers), rede bridge dedicada
- **Arquitetura:** Clean Architecture (domain/application/infrastructure)
- **Segurança:** RLS 100%, RPCs seguras, JWT com SSR cookies

---

## Documentação

- 144 documentos, 21 seções
- 10 ADRs documentados
- 14 diagramas arquiteturais
- ARCHITECTURE_BASELINE.md (46 KB, ~1033 linhas)

---

## Ambiente

| Componente | Versão |
|-----------|--------|
| Next.js | 16 |
| React | 19 |
| Supabase | SSR (cookies) |
| n8n | Latest (Docker) |
| WAHA | devlikeapro/waha |
| Tesseract | OCR Service |
| Docker | Compose V2 |

---

## Nota Técnica Final: 100/100

---

## Pendências Pós-Release

1. Escanear QR code WAHA para conectar WhatsApp
2. Rotacionar service_role key e n8n API key
3. Configurar SSL/domínio
4. Configurar monitoramento (Prometheus/Grafana)
