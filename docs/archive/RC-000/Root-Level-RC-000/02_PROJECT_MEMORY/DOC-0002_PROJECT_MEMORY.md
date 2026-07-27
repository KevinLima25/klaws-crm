# PROJECT MEMORY
**Documento:** DOC-0002
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. HISTÓRICO DO PROJETO

O KLAWS CRM é uma plataforma de gestão operacional desenvolvida para a Administradora de Cartão de Todos Campinas Sul LTDA. O projeto teve início como um sistema monolítico de chat com integração WhatsApp e evoluiu para uma plataforma completa de CRM com 7 módulos, automação de workflows, OCR de comprovantes e conciliação financeira.

### Linha do Tempo

| Data | Marco | Descrição |
|------|-------|-----------|
| 2026-06 | Sprint 1.0 | Início do projeto. Configuração Next.js + Supabase, autenticação SSR, estrutura inicial de chat. |
| 2026-06 | Sprint 1.1 | Implementação do chat web com interface de usuário, tabela chat_messages, integração básica com n8n. |
| 2026-06 | Sprint 1.2 | Criação da tabela funcionarios, sincronização de dados, cargo e perfis. Início da integração WAHA. |
| 2026-07 | Sprint 1.3 | Protótipo do Master Router n8n. Rotas do webhook, AI Agent com Gemini para triagem. |
| 2026-07 | Sprint 1.4 | Implementação da fila de atendimento, AI Agent funcional, toggle via API pós-restart. |
| 2026-07 | Sprint 1.8 | OCR Local com Tesseract via microserviço HTTP (ocr-service). Pipeline completa de OCR no n8n. |
| 2026-07-22 | RC-000 v1.0 | Criação do Release Candidate Framework (RC-000). Estrutura de governança do projeto. |
| 2026-07-23 | Migrações 001-009 | Migrações legadas: profiles, chat_messages, funcionarios, comprovantes, agentes_config, importacoes, conciliacoes. |
| 2026-07-23 | Migração 010 | Communication Core: departamentos, canais, contatos, conversas, mensagens, filas, atribuições, eventos. State machine completa. |
| 2026-07-23 | Migração 011 | Customer Core: clientes, matrículas, dependentes, contatos, endereços, documentos, notas, status history, integrações. |
| 2026-07-23 | Migração 012 | Employee Core: funcionários, auth links, roles (11), permissions (16), departamentos (5), unidades, assignments, sessões, auditoria. |
| 2026-07-23 | Migração 013 | Documents Core: pastas, documentos, versões, links, tags, processamento (OCR), auditoria, compartilhamentos. |
| 2026-07-23 | Migração 014 | Scheduling Core: tipos de agendamento, regras de disponibilidade, compromissos, eventos. |
| 2026-07-23 | Migração 015 | Reconciliation Core: comprovantes de pagamento, transações bancárias, execuções de conciliação, matches. |
| 2026-07-23 | Migração 016 | Analytics Core: definições de métricas, snapshots, rankings. |
| 2026-07-23 | Migração 017 | Seed role_permissions: 54 mappings entre 11 roles e 16 permissions. |
| 2026-07 | RC-001 | UAT concluído: 5/5 cenários aprovados. Testes de fluxo de chat, OCR, conciliação, autenticação, dashboard. |
| 2026-07 | RC-002 | Integrações: 3/6 aprovadas. WhatsApp (WAHA) aprovado, n8n aprovado, OCR Service aprovado. Google Drive pendente, Google Calendar pendente, Gemini AI parcial. |
| 2026-07 | RC-003 | Pilot: BLOQUEADO. WAHA QR code não escaneado (HIGH), Google Drive/Calendar não implementados (CRITICAL), CRM roda em dev mode (HIGH). |
| 2026-07-24 | Containerização | Docker compose unificado: 4 serviços (crm, n8n, ocr-service, waha) na rede klaws_infra. Infraestrutura canônica movida para ./infrastructure/. |

## 2. CRONOLOGIA DE DECISÕES

| # | Data | Decisão | Autor | Contexto |
|---|------|---------|-------|----------|
| ADR-001 | 2026-06 | Supabase como Backend-as-a-Service | Arquiteto | Substitui backend customizado. PostgreSQL gerenciado, Auth, Storage, PostgREST. |
| ADR-002 | 2026-06 | Next.js App Router com React Server Components | Arquiteto | SSR para SEO, performance, experiência de desenvolvimento unificada. |
| ADR-003 | 2026-06 | n8n para automação de workflows | Arquiteto | Orquestração visual de agentes, webhooks, integrações. Substitui lógica de backend customizada. |
| ADR-004 | 2026-06 | Docker Compose com 4 serviços | Arquiteto | Containerização: crm, n8n, ocr-service, waha. Rede bridge klaws_infra. |
| ADR-005 | 2026-06 | Clean Architecture com Ports and Adapters | Arquiteto | Separação de concerns: domain, application, infrastructure. 7 módulos. |
| ADR-006 | 2026-06 | Supabase Storage como substituto do Google Drive | Arquiteto | Google Drive não implementado. Storage do Supabase é a solução real para documentos. |
| ADR-007 | 2026-07 | DbCalendarAdapter como substituto do Google Calendar | Arquiteto | Google Calendar não implementado. Agendamentos via tabela appointments (migration 014). |
| ADR-008 | 2026-07 | Tesseract OCR em microserviço HTTP | Arquiteto | OCR local com Alpine + Tesseract, sem dependência externa de OCR.space. |
| ADR-009 | 2026-07 | Code Node no lugar de HTTP Request Node (n8n) | Arquiteto | Bug sistêmico no HTTP Request node (typeVersion 4.2). Workaround com this.helpers.httpRequest(). |
| ADR-010 | 2026-07 | Cookie-based Supabase SSR Auth | Arquiteto | Autenticação via cookies com @supabase/ssr. Tokens gerenciados pelo servidor. |
| ADR-011 | 2026-07 | Service Role Key exclusivamente server-side | Arquiteto | Chave de serviço do Supabase nunca exposta ao cliente. Uso restrito a API routes. |
| ADR-012 | 2026-07 | RLS como camada primária de segurança | Arquiteto | Row Level Security em todas as 59 tabelas. Políticas baseadas em cargo do funcionário. |
| ADR-013 | 2026-07 | N8N_WEBHOOK_URL com ngrok para webhooks públicos | Arquiteto | N8N_WEBHOOK_URL=https://thread-urologist-catching.ngrok-free.dev/. Necessário para WAHA hook. |

## 3. RELEASES E SPRINTS

| Release | Foco | Status |
|---------|------|--------|
| Sprint 1.0 | Fundamentos Next.js + Supabase | CONCLUÍDO |
| Sprint 1.1 | Chat web, message_buffer | CONCLUÍDO |
| Sprint 1.2 | Funcionários, cargos, WAHA | CONCLUÍDO |
| Sprint 1.3 | Master Router n8n | CONCLUÍDO |
| Sprint 1.4 | AI Agent, filas | CONCLUÍDO |
| Sprint 1.8 | OCR Local Tesseract | CONCLUÍDO |
| Release 007 | Módulo Communication | CONCLUÍDO |
| Release 008 | Módulo Customer | CONCLUÍDO |
| Release 009 | Módulo Employee + RBAC | CONCLUÍDO |
| Release 010 | Módulo Documents | CONCLUÍDO |
| Release 011 | Módulo Scheduling | CONCLUÍDO |
| Release 012 | Módulo Reconciliation | CONCLUÍDO |
| Release 013 | Módulo Analytics | CONCLUÍDO |
| Sprint 2.3 | Motor de Conciliação | CONCLUÍDO |
| Sprint 3.2 | Consolidação Documentação | EM ANDAMENTO |

## 4. TÓPICOS BLOQUEADOS

| Tópico | RC | Status | Motivo |
|--------|----|--------|--------|
| WAHA QR Code Scan | RC-003 | BLOQUEADO | Scan manual não realizado. WAHA Dashboard não acessado para autenticação da sessão WhatsApp. |
| Google Drive Integration | RC-002 | NÃO IMPLEMENTADO | Adapter criado (google-drive-storage.ts) mas throw new Error('NOT_IMPLEMENTED'). Substituído por Supabase Storage. |
| Google Calendar Integration | RC-002 | NÃO IMPLEMENTADO | CalendarPort não implementado. Substituído por DbCalendarAdapter (tabela appointments). |
| Reverse Proxy | RC-003 | NÃO IMPLEMENTADO | Nginx/Traefik não configurado. Todos os serviços expõem portas diretamente. |
| Monitoring | RC-003 | NÃO IMPLEMENTADO | Sem Prometheus, Grafana, ou qualquer sistema de monitoramento. Healthchecks básicos apenas. |
| Certificados SSL | RC-003 | NÃO IMPLEMENTADO | Todos os serviços em HTTP puro. ngrok fornece HTTPS para webhook. |
| Testes E2E | RC-001 | PARCIAL | Apenas login.spec.ts com Playwright. Demais fluxos testados manualmente. |
