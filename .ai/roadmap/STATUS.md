# KLAWS CRM — Status Atual

> **Data:** 2026-07-23
> **Versão Documento:** 3.2
> **Sprint Atual:** Sprint 3.2 — Consolidação da Documentação
> **Próximo Sprint:** Sprint 4.0 — Communication Module

## Módulos Concluídos

### Frontend (Next.js 16 + React 19 + Tailwind v4 + shadcn/ui)
| Módulo | Status |
|--------|--------|
| Autenticação (Supabase SSR) | ✅ Login/registro, middleware, auth callback |
| Sidebar role-based | ✅ Links condicionais por cargo, badge chat |
| Dashboard V2 | ✅ Rankings role-based, indicadores |
| Chat Interface V2 | ✅ Upload arquivo, tabs, mensagens |
| Perfil (avatar, nome, cargo) | ✅ Upload avatar via Storage |
| Timeline do Cliente | ✅ `/crm/clientes/timeline`, filtros tipo/status |
| Central de Pendências | ✅ `/admin/pendencias`, API `/api/pendencias` |
| Admin (usuários, agentes, sync) | ✅ CRUD, toggle agentes por cargo |

### Backend / APIs
| Módulo | Status |
|--------|--------|
| API Routes (Next.js) | ✅ Dashboard, clientes, timeline, pendências, upload |
| Supabase Migrations | ✅ 00001 a 00009 |
| RLS Policies | ✅ Isolamento por cargo (SELF/SECTOR/GLOBAL) |

### Conciliação Bancária
| Componente | Status |
|------------|--------|
| Motor Conciliação | ✅ V2.3.0 |
| API Conciliação | ✅ Rotas e endpoints |
| Frontend Conciliação | ✅ Página admin |
| Testes | ✅ Realizados |

### OCR
| Componente | Status |
|------------|--------|
| OCR Service (Tesseract) | ✅ Docker, health OK |
| Workflow Agente Comprovante | ✅ Funcional |
| Pipeline OCR | ✅ Upload → Validação → OCR → Resposta |

### n8n Workflows
| Workflow | ID | Status |
|----------|----|--------|
| CRM Chat | WFCRM001chat01 | ✅ Funcional (Master Router) |
| Agente Comprovante | WFCRM001comp01 | ✅ Funcional (OCR Tesseract) |
| WAHA Webhook | WgnQElkUjRP7f0J4 | ✅ Ativo |
| TEST_SIMPLE | hE98JJ7xVSjqfaNL | ✅ Teste |
| TEMP_HELPERS_TEST | qepLW5eRWooGrDan | ✅ Teste |
| TEMP_TEST_AUTH | jzJwWWKjTxEW1XZ8 | ✅ Teste |
| Agente Comprovante (OCR) | WFCRM001ocr01 | ❌ Desativado (env vars) |
| Agente Agendamento | UH5kg99biTCqPZ1F | ❌ Inativo (Telegram — obsoleto) |

## Infraestrutura Docker

| Serviço | Container | Porta | Status |
|---------|-----------|-------|--------|
| CRM | `crm` | 3001 | ✅ Healthy |
| n8n | `n8n` | 5678 | ✅ Healthy |
| OCR Service | `ocr-service` | 3002 | ✅ Healthy |
| WAHA | `waha` | 3000 | ⏳ Exited (sob demanda) |
| Rede | `klaws_infra` | — | ✅ Unificada |

Diretório canônico: `C:\KLAWS\infrastructure`

## Comunicação (Fase 4 — Em planejamento)

| Funcionalidade | Status |
|----------------|--------|
| IA Triagem (CPF/Matrícula → Fila) | 📝 Planejado |
| WhatsApp Oficial (fila) | 📝 Planejado |
| WhatsApp Individual | 📝 Planejado |
| SLA (10 min alerta) | 📝 Planejado |
| Dashboard com validação | 📝 Planejado |
| Permissões por cargo | 📝 Documentado |
| Histórico (Supabase + Drive) | 📝 Planejado |
| SUPER ADMIN | 📝 Documentado |

## Histórico de Sprints

| Sprint | Status |
|--------|--------|
| UX 1.1 — Responsividade Mobile | ✅ |
| UX 1.2 — Dashboard Inteligente | ✅ |
| UX 2.0 — Timeline do Cliente | ✅ |
| UX 2.1 — Touch Targets | ✅ |
| UX 2.2 — Central de Pendências | ✅ |
| UX 2.3 — Review Gate Fase 2 | ✅ |
| UX 3.0 — Central de Atendimento | ✅ |
| INFRA 3.3 — Migração Docker | ✅ |
| **UX 3.1 — Perfil Operacional** | **🔜** |
| **UX 3.2 — Review Gate Fase 3** | **🔜** |
| **INFRA 3.4 — Auditoria Infra** | **🔜** |
| **Sprint 4.0 — Communication** | **📝 Planejado** |

## Observações

- WAHA container existe mas necessita scan QR para ativar sessão.
- Agente_Agendamento (Telegram) permanece inativo — sem previsão de ativação.
- Documentação de arquitetura finalizada em Sprint 3.2.
- Projeto mantém arquitetura monocliente (Cartão de Todos Campinas Sul).
