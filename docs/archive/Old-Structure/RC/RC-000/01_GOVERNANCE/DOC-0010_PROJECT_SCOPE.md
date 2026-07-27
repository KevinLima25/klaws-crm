# ESCOPO DO PROJETO

**Documento ID:** DOC-0010
**Nome:** PROJECT_SCOPE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o escopo do projeto KLAWS CRM, delimitando o que está incluído e excluído, bem como as principais funcionalidades e integrações.

---

## ESCOPO INCLUÍDO

### Funcionalidades Core
- CRM Web (Next.js 16 + React 19)
- Autenticação via Supabase Auth (email/senha)
- Autorização via RBAC (12 roles, 16 permissions, RLS)
- Dashboard com métricas e rankings de desempenho
- Gestão de clientes (cadastro, contatos, endereços, dependentes, matrículas)
- Gestão de funcionários (vínculo, permissões, sessões, auditoria)
- Gestão de documentos com versionamento
- Chat interno multicanal (WhatsApp + Web)
- OCR de comprovantes com Tesseract
- Conciliação financeira automatizada com scoring
- Agendamento de compromissos
- Gestão de comunicação (filas, atribuição, transferência)

### Integrações
- Supabase (PostgreSQL, Auth, Storage, PostgREST)
- n8n (workflows, webhooks)
- WAHA (WhatsApp API)
- OCR Service (Tesseract)
- Supabase Storage (armazenamento de documentos)
- Telegram (notificações via n8n)

### Infraestrutura
- Docker Compose (4 serviços: crm, n8n, ocr-service, waha)
- Docker network bridge (klaws_infra)
- Rede local Docker (host.docker.internal para webhooks)

---

## ESCOPO EXCLUÍDO

### Não implementado (planejado para futuro)
- Google Drive API nativa (substituída por Supabase Storage)
- Google Calendar API nativa (substituída por storage de eventos)
- Aplicativo mobile nativo
- Chat em tempo real com WebSocket
- BI externo (Metabase, Superset)
- CI/CD automatizado (GitHub Actions)
- Deploy em cloud pública
- LDAP/SSO (Single Sign-On)
- API pública para terceiros
- Marketplace de integrações

### Não planejado
- Aplicativo desktop
- Offline-first
- P2P messaging
- Criptografia ponta a ponta
- Blockchain
- Machine Learning avançado (além OCR básico)

---

## LIMITAÇÕES CONHECIDAS

| Limitação | Impacto | Contorno |
|-----------|---------|----------|
| Node.js 20 sem WebSocket nativo | Chat não é real-time | Polling via n8n webhooks |
| SQLite no n8n | Sem concorrência | Backup periódico |
| Sessão WAHA via Chrome/Puppeteer | Requer QR scan manual | Processo documentado |
| ngrok para webhooks | URL temporária | Substituir antes de produção |
| Dev mode (npm run dev) | Sem otimizações | build + start em produção |
| Sem reverse proxy | Portas expostas | Adicionar nginx/Traefik |

---

## PRINCIPAIS TECNOLOGIAS

| Componente | Tecnologia | Versão |
|------------|------------|--------|
| Framework Web | Next.js | 16.2.10 |
| UI Library | React | 19.2.4 |
| Linguagem | TypeScript | 5.x |
| Estilização | Tailwind CSS | 4 |
| Database | PostgreSQL (Supabase) | 15+ |
| Autenticação | Supabase Auth | — |
| Storage | Supabase Storage | — |
| REST API | PostgREST | — |
| Automação | n8n | 2.30.7 |
| WhatsApp | WAHA (devlikeapro) | — |
| OCR | Tesseract | latest (Alpine) |
| Container | Docker | compose |
| Testes | Vitest + Playwright | — |

---

## REFERÊNCIAS

- DOC-0001: Governance Charter
- ARCHITECTURE_BASELINE.md: Seção 2 (Escopo)
- RC-002/INTEGRATION_MASTER.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
