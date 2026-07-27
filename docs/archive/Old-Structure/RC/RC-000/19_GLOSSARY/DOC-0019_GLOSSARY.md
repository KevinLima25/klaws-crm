# GLOSSÁRIO
**Documento:** DOC-0019
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. OBJETIVO

Definir e padronizar a terminologia utilizada no projeto KLAWS CRM, garantindo entendimento comum entre todos os envolvidos.

## 2. GLOSSÁRIO COMPLETO

### A

**Adapter**
Implementação concreta de uma porta (Port) na arquitetura Clean Architecture. Exemplo: `SupabaseCustomerRepository` implementa `CustomerRepository`.

**Agente de IA (AI Agent)**
Workflow do n8n que utiliza inteligência artificial (Gemini) para processar mensagens, gerar respostas e executar ações no CRM. Exemplos: Agente_Comprovante, Agente_Agendamento.

**Analytics**
Módulo responsável por métricas, rankings e snapshots de desempenho do CRM. Inclui tabelas `metric_definitions`, `metric_snapshots` e `ranking_snapshots`.

**Anon Key**
Chave pública do Supabase usada para identificar o cliente. Começa com `sb_publishable_`. Por design, usuários anônimos recebem array vazio via RLS.

**API Route**
Rota da API Next.js em `src/app/api/`. Pode ser v1 (prefixada `/api/v1/`), interna (`/api/v1/internal/`), dev (`/api/dev/`) ou legada (sem prefixo).

**Approval Process**
Processo formal de aprovação definido no DOC-0006. Documentos passam por DRAFT -> REVIEW -> APPROVED -> PUBLISHED.

**Auditoria**
Processo de verificação de conformidade entre implementação e documentação. Realizado pelo Implementador Oficial (modo auditoria). Resultado: AUDITORIA_RC.md (62% conformidade).

**Authenticated Role**
Role do Supabase Auth atribuída a usuários logados. Usada em políticas RLS para permitir acesso ao banco.

### B

**Backup**
Cópia de segurança do banco de dados. Scripts existem mas não testados em produção.

**Bearer JWT**
Token JWT usado no header `Authorization: Bearer <token>` para autenticação REST direta. Obtido via `POST /auth/v1/token` do Supabase Auth.

**Bridge Network**
Tipo de rede Docker. O KLAWS usa `klaws_infra` com driver bridge para comunicação entre os 4 serviços (crm, n8n, ocr-service, waha).

### C

**CalendarPort**
Interface (port) para operações de calendário. Atualmente implementada via `DbCalendarAdapter` que persiste eventos em Supabase Storage (JSON no bucket `documents/calendar_events/`). Pendente implementação Google Calendar API real.

**Cargo**
Sinônimo de role/função do funcionário no CRM. Exemplos: SUPER ADMIN, GERENTE, ASSISTENTE, ASSISTENTE FINANCEIRO.

**Change Control**
Processo formal de controle de mudanças (DOC-0004). Toda alteração arquitetural requer Change Control aprovado.

**Clean Architecture**
Arquitetura de software com separação em camadas: domain (regras de negócio), application (casos de uso), infrastructure (adapters), api (interface HTTP). Implementada em `src/modules/`.

**Cookie SSR**
Cookie HTTP-only para autenticação server-side no Next.js. Gerenciado pelo `@supabase/ssr`.

**CRITICAL**
Classificação máxima de gravidade em auditoria. Bloqueia Go Live. Atualmente: Google Drive e Google Calendar.

**CRM**
Customer Relationship Management. Sistema de gestão de relacionamento com clientes.

**CRUD**
Create, Read, Update, Delete. Operações básicas de banco de dados via REST (PostgREST) ou repositórios.

### D

**DDD (Domain-Driven Design)**
Abordagem de design de software focada no domínio do negócio. Utilizada em conjunto com Clean Architecture no KLAWS CRM.

**Docker Compose**
Orquestração de containers. Arquivo principal em `infrastructure/docker-compose.yml`. 4 serviços: crm, n8n, ocr-service, waha.

**Domain Rules**
Regras de negócio puras implementadas como funções em `domain/rules.ts`. Exemplo: `normalizeCpf()`, `normalizeEnrollment()`.

**DrivePort**
Interface (port) para armazenamento de documentos. Implementada via `SupabaseStorageDrive` que utiliza Supabase Storage bucket `documents`.

### E

**E2E (End-to-End)**
Testes de ponta a ponta com Playwright. Arquivos `*.spec.ts` em `tests/`.

**Employee**
Funcionário do CRM. Módulo em `src/modules/employee/`. Tabela `employees` com matrícula, CPF, email corporativo, status.

**Endpoint**
Ponto de acesso da API REST. Total: 72 endpoints no CRM.

### G

**Gerente de Go Live**
Responsável pela decisão GO/NO-GO. Autoridade única para aprovar ou reprovar o Go Live.

**GO/NO-GO**
Decisão formal de aprovação ou reprovação de release. Documentada em GO_NOGO_FINAL.md.

**Governance Charter**
Documento fundador do RC Framework (DOC-0001). Define princípios, regras e estrutura de governança.

### H

**Homologação**
Processo de testes formais para validar funcionalidades. 28 testes executados, 27 PASS (96.4%), 1 FAIL.

**HTTP Request Node**
Node do n8n para fazer requisições HTTP. **Bug conhecido:** `HttpRequestV3.node.ts:849` com `sendBody:true` causa TypeError. Substituído por Code node.

### I

**Idempotência**
Propriedade de uma operação poder ser executada múltiplas vezes sem efeitos colaterais. Aplicada em migrations (`on conflict do nothing`) e no Motor de Conciliação (8 regras, 14 cenários).

**Incident Response**
Plano de resposta a incidentes. Documento atual é placeholder de 1 linha.

**Integração**
Conexão com sistema externo. 6 integrações: Supabase, n8n, OCR, WAHA, DrivePort, CalendarPort.

**Internal Endpoint**
Endpoint prefixado com `/api/v1/internal/` destinado exclusivamente à comunicação entre serviços.

### J

**JWT (JSON Web Token)**
Token de autenticação. Usado para acesso ao Supabase PostgREST. Emitido pelo Supabase Auth. Expiração: 1 hora (access_token), 30 dias (refresh_token).

### K

**klaws_infra**
Nome da rede bridge Docker que conecta os 4 serviços do CRM.

**KPI (Key Performance Indicator)**
Indicador de desempenho. Documento KPIS.md é placeholder.

### L

**Lint**
Análise estática de código. Usa ESLint com config `eslint-config-next`.

### M

**MAJOR.MINOR.REVISION**
Formato de versionamento semântico. Atual: v1.0 (comercial), 0.1.0 (package.json).

**Migration**
Arquivo SQL sequencial para evolução do banco. 17 migrations no total (00001 a 00017).

**Module**
Módulo do sistema seguindo Clean Architecture. Customer, Employee, Communication, Documents, Scheduling, Analytics, Reconciliation.

**Motor de Conciliação (Scoring Engine)**
Motor determinístico com 8 regras para conciliação bancária. Implementado com idempotência e 14 cenários de teste.

### N

**n8n**
Plataforma de automação de workflows. 8 workflows ativos no KLAWS CRM. Container na porta 5678.

**ngrok**
Túnel HTTPS para expor webhooks locais. URL temporária: `https://thread-urologist-catching.ngrok-free.dev/`.

**Next.js 16**
Framework React utilizado no frontend. Versão com breaking changes. Arquivo AGENTS.md com regras específicas.

### O

**OCR (Optical Character Recognition)**
Reconhecimento óptico de caracteres. Serviço containerizado com Tesseract OCR (`-l por`). Porta 3002.

**OAuth2**
Protocolo de autorização. Pendente para Google Drive e Google Calendar APIs reais.

### P

**Permission**
Permissão individual no sistema RBAC. 16 permissions definidas. Exemplos: employee.create, customer.read, documents.manage.

**Piloto**
Fase RC-003. Execução controlada com usuários reais. Não executado. Documentos são placeholders.

**Playwright**
Framework de testes E2E. Versão ^1.61.1.

**Port**
Interface na arquitetura Clean Architecture (Ports & Adapters). Exemplos: `DrivePort`, `CalendarPort`, `CustomerRepository`.

**PostgREST**
Servidor REST automático do Supabase sobre PostgreSQL. Expõe tabelas como endpoints REST.

**Profile**
Perfil de usuário vinculado ao `auth.users` do Supabase. Tabela `profiles` com email, nome, avatar.

### R

**RBAC (Role-Based Access Control)**
Controle de acesso baseado em funções. 12 roles, 16 permissions, 48 mapeamentos em `role_permissions`.

**RC (Release Candidate)**
Versão candidata a release. Processo em 6 fases: RC-000 a RC-005.

**React 19**
Versão do React utilizada no frontend (19.2.4).

**Reconciliação**
Processo de conciliação bancária (CTN + Extrato). Motor determinístico com 8 regras e Scoring Engine.

**RLS (Row Level Security)**
Segurança em nível de linha do PostgreSQL. Impedida que usuários vejam dados de outros usuários. Políticas definidas por migration.

**Role**
Função/cargo no sistema. 12 roles. Exemplos: super_admin, gerente, assistente, assistente_financeiro.

**Rollback**
Procedimento de reversão de deploy. Documento atual é placeholder. Nunca testado.

### S

**Scoring Engine**
Ver Motor de Conciliação.

**SCAN_QR_CODE**
Estado atual da sessão WAHA. WhatsApp Web aguardando escaneamento de QR code. Impede funcionamento do WhatsApp.

**Seed**
Dados iniciais inseridos via migration. Exemplo: `00017_seed_role_permissions.sql` com 48 registros.

**Service Role Key**
Chave administrativa do Supabase que bypassa RLS. Usada apenas server-side. Armazenada em .env.local.

**SSR (Server-Side Rendering)**
Renderização no lado do servidor Next.js. Cookies SSR gerenciados pelo `@supabase/ssr`.

**SSL/TLS**
Criptografia de tráfego. **Não configurado.** Nenhum certificado.

**Supabase**
Plataforma backend-as-a-service. Fornece PostgreSQL, Auth, Storage, PostgREST. Projeto: `wbmljquydsatacqerlzv.supabase.co`.

**Supabase Storage**
Serviço de armazenamento de arquivos do Supabase. Usado como backend do DrivePort (bucket `documents`) e CalendarPort (bucket `documents/calendar_events/`).

### T

**Tesseract**
Motor OCR open-source. Usado no serviço `ocr-service` com idioma português (`-l por`).

**Timeline**
Linha do tempo de eventos. Disponível para customers, employees e documents.

### U

**UAT (User Acceptance Testing)**
Testes de aceitação do usuário. Fase RC-001. 5 casos aprovados.

### V

**Version Policy**
Política de versionamento (DOC-0003). MAJOR.MINOR.REVISION para documentos e software.

**Vitest**
Framework de testes unitários. Versão ^4.1.10. Configurado em `vitest.config.ts`.

### W

**WAHA (WhatsApp API)**
Container com API WhatsApp (`devlikeapro/waha`). Porta 3000. Sessão atual: SCAN_QR_CODE.

**Webhook**
Endpoint HTTP do n8n para receber eventos. 3 endpoints: test-simple, crm-chat, comprovante.

**Workflow**
Automação no n8n. 8 workflows ativos. Exemplos: CRM Chat, Agente_Comprovante, WAHA Webhook.

### Z

**Zod**
Biblioteca de validação de schema TypeScript. Usada para validar payloads de API.
