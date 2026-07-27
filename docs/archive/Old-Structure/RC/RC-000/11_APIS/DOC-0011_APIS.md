# CATÁLOGO DE APIs
**Documento:** DOC-0011
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. OBJETIVO

Documentar o catálogo completo de endpoints da API do KLAWS CRM, agrupados por módulo funcional, incluindo convenções de autenticação, resposta e versionamento.

## 2. CONVENÇÕES GLOBAIS

### 2.1 Prefixo de Versão
Todas as APIs públicas utilizam o prefixo `/api/v1/`. Endpoints sem prefixo de versão são considerados legados ou internos e serão gradualmente migrados.

### 2.2 Autenticação
- **Web (SSR Cookie):** Requisições provenientes do frontend Next.js utilizam cookie de sessão Supabase SSR. O middleware `createClient()` extrai o token do cookie automaticamente.
- **REST Direto (Bearer JWT):** Requisições externas ou via ferramentas como Postman/n8n utilizam header `Authorization: Bearer <JWT>` obtido via `POST /auth/v1/token` do Supabase Auth.
- **Service Role:** Endpoints internos utilizam `SUPABASE_SERVICE_ROLE_KEY` no header `apikey` para bypass de RLS quando necessário.

### 2.3 Formato de Resposta
- **Sucesso:** `{ "data": { ... } }` com status HTTP 200, 201 ou 204.
- **Erro:** `{ "code": "ERROR_CODE", "message": "Descrição legível" }` com status HTTP 4xx ou 5xx.
- **Validação:** `{ "code": "VALIDATION_ERROR", "message": "...", "details": { ... } }` com status HTTP 400.

### 2.4 Endpoints Internos
Endpoints prefixados com `/api/v1/internal/` são destinados exclusivamente a comunicação entre serviços (n8n, webhooks, jobs). Não expostos ao frontend.

### 2.5 Endpoints de Desenvolvimento
Endpoints prefixados com `/api/dev/` estão disponíveis apenas em ambiente de desenvolvimento.

## 3. CATÁLOGO DE ENDPOINTS (72 ENDPOINTS)

### 3.1 Saúde e Monitoramento (4 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/v1/health` | Health check do CRM |
| GET | `/api/v1/version` | Versão da aplicação |
| GET | `/api/v1/readiness` | Readiness check (dependências) |
| GET | `/login` | Página de login (SSR render) |

### 3.2 Autenticação e Perfil (5 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/auth/callback` | Callback OAuth/SSO do Supabase Auth |
| GET | `/api/me` | Perfil do usuário autenticado (cargo, permissões) |
| GET | `/api/profile` | Dados do perfil do usuário |
| PUT | `/api/profile/password` | Alteração de senha |
| POST | `/api/upload-avatar` | Upload de avatar do usuário |

### 3.3 Customers (14 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/v1/customers` | Listar clientes (com paginação) |
| POST | `/api/v1/customers` | Criar cliente |
| GET | `/api/v1/customers/{id}` | Obter cliente por ID |
| PUT | `/api/v1/customers/{id}` | Atualizar cliente |
| DELETE | `/api/v1/customers/{id}` | Remover cliente |
| GET | `/api/v1/customers/search` | Busca textual de clientes |
| GET | `/api/v1/customers/{id}/contacts` | Contatos do cliente |
| POST | `/api/v1/customers/{id}/contacts` | Adicionar contato |
| GET | `/api/v1/customers/{id}/dependents` | Dependentes do cliente |
| POST | `/api/v1/customers/{id}/dependents` | Adicionar dependente |
| GET | `/api/v1/customers/{id}/enrollments` | Matrículas do cliente |
| GET | `/api/v1/customers/{id}/documents` | Documentos do cliente |
| GET | `/api/v1/customers/{id}/status` | Status atual do cliente |
| GET | `/api/v1/customers/{id}/timeline` | Timeline de eventos do cliente |

### 3.4 Employees (13 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/v1/employees` | Listar funcionários |
| POST | `/api/v1/employees` | Criar funcionário |
| GET | `/api/v1/employees/{id}` | Obter funcionário por ID |
| PUT | `/api/v1/employees/{id}` | Atualizar funcionário |
| DELETE | `/api/v1/employees/{id}` | Remover funcionário |
| GET | `/api/v1/employees/{id}/permissions` | Permissões do funcionário |
| GET | `/api/v1/employees/{id}/audit` | Auditoria de ações do funcionário |
| GET | `/api/v1/employees/{id}/assignments` | Atribuições do funcionário |
| GET | `/api/v1/employees/{id}/sessions` | Sessões ativas do funcionário |
| POST | `/api/v1/employees/{id}/auth-link` | Gerar link de autenticação |
| POST | `/api/v1/employees/{id}/sessions/{sessionId}/revoke` | Revogar sessão |
| GET | `/api/v1/roles` | Listar cargos/roles |
| GET | `/api/v1/departments` | Listar departamentos |

### 3.5 Comunicação (9 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/v1/communication/queues` | Listar filas de comunicação |
| GET | `/api/v1/communication/queues/{id}/conversations` | Conversas de uma fila |
| GET | `/api/v1/communication/conversations/{id}` | Obter conversa |
| GET | `/api/v1/communication/conversations/{id}/messages` | Mensagens da conversa |
| POST | `/api/v1/communication/conversations/{id}/assign` | Atribuir conversa a agente |
| POST | `/api/v1/communication/conversations/{id}/transfer` | Transferir conversa |
| POST | `/api/v1/communication/conversations/{id}/close` | Encerrar conversa |
| POST | `/api/v1/internal/communication/inbound` | Receber evento de comunicação externo (n8n/WAHA) |
| GET | `/api/clientes/busca` | Busca de clientes (legado) |

### 3.6 Documentos (16 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/v1/documents` | Listar documentos |
| POST | `/api/v1/documents` | Upload de documento |
| GET | `/api/v1/documents/{id}` | Obter documento |
| PUT | `/api/v1/documents/{id}` | Atualizar metadados |
| DELETE | `/api/v1/documents/{id}` | Remover documento |
| GET | `/api/v1/documents/{id}/versions` | Versões do documento |
| GET | `/api/v1/documents/{id}/versions/{versionId}/download` | Download de versão |
| POST | `/api/v1/documents/{id}/process` | Iniciar processamento |
| POST | `/api/v1/documents/{id}/process/{processingId}/review` | Revisão de processamento |
| PUT | `/api/v1/documents/{id}/archive` | Arquivar documento |
| PUT | `/api/v1/documents/{id}/restore` | Restaurar documento |
| GET | `/api/v1/documents/{id}/timeline` | Timeline do documento |
| POST | `/api/v1/documents/{id}/shares` | Compartilhar documento |
| DELETE | `/api/v1/documents/{id}/shares/{shareId}/revoke` | Revogar compartilhamento |
| POST | `/api/v1/documents/{id}/links` | Criar link compartilhável |
| DELETE | `/api/v1/documents/{id}/links/{linkId}` | Remover link |
| POST | `/api/v1/internal/documents/processing/callback` | Callback de processamento interno |

### 3.7 Agendamentos (4 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/v1/appointments` | Listar agendamentos |
| POST | `/api/v1/appointments` | Criar agendamento |
| GET | `/api/v1/appointments/{id}` | Obter agendamento |
| PUT | `/api/v1/appointments/{id}/cancel` | Cancelar agendamento |
| GET | `/api/v1/availability` | Disponibilidade de horários |

### 3.8 Reconciliação (3 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/v1/reconciliation/run` | Executar reconciliação |
| GET | `/api/v1/reconciliation/{id}/review` | Obter resultado para revisão |
| GET | `/api/v1/receipts` | Listar recibos |
| POST | `/api/conciliacao` | Executar conciliação (legado) |
| GET | `/api/conciliacao/teste` | Teste de conciliação |

### 3.9 Analytics (3 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/v1/analytics/metrics` | Métricas do dashboard |
| GET | `/api/v1/analytics/rankings` | Rankings e top lists |
| POST | `/api/v1/analytics/refresh` | Atualizar cache de métricas |
| GET | `/api/dashboard` | Dashboard (legado) |

### 3.10 Administrativo (4 endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/admin/users` | Gerenciar usuários |
| PUT | `/api/admin/users` | Atualizar usuário |
| GET | `/api/agentes-config` | Configuração de agentes IA |
| PUT | `/api/agentes-config` | Atualizar configuração de agentes |
| POST | `/api/create-user` | Criar usuário (admin) |
| GET | `/api/pendencias` | Pendências do sistema |
| POST | `/api/sync-funcionarios` | Sincronizar funcionários (legado) |
| POST | `/api/importar` | Importar dados |

### 3.11 Desenvolvimento (1 endpoint)
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/dev/apply-migration` | Aplicar migration avulsa |

### 3.12 Clientes (Frontend) (1 endpoint)
| GET | `/api/clientes/timeline` | Timeline de clientes (frontend) |

## 4. ENDPOINTS POR MODULO (CLEAN ARCHITECTURE)

A organização dos endpoints segue a estrutura de módulos do Clean Architecture:

| Módulo | Diretório Base | Endpoints |
|--------|----------------|-----------|
| customer | `/src/modules/customer/` | 14 |
| employee | `/src/modules/employee/` | 13 |
| communication | `/src/modules/communication/` | 9 |
| documents | `/src/modules/documents/` | 16 |
| scheduling | `/src/modules/scheduling/` | 5 |
| analytics | `/src/modules/analytics/` | 3 |
| reconciliation | `/src/modules/reconciliation/` | 3 |

## 5. INTEGRAÇÕES EXTERNAS

| Serviço | Endpoints | Autenticação |
|---------|-----------|--------------|
| Supabase PostgREST | `https://*.supabase.co/rest/v1/*` | apikey + Bearer JWT |
| Supabase Auth | `https://*.supabase.co/auth/v1/*` | apikey + Bearer JWT |
| Supabase Storage | `https://*.supabase.co/storage/v1/*` | Bearer JWT |
| n8n Webhooks | `http://n8n:5678/webhook/*` | Via docker network |
| n8n API | `http://n8n:5678/api/v1/*` | X-N8N-API-KEY |
| WAHA | `http://waha:3000/*` | x-api-key |
| OCR Service | `http://ocr-service:3002/*` | Nenhuma (rede interna) |
