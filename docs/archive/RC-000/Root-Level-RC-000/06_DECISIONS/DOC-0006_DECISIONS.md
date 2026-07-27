# ARCHITECTURAL DECISIONS
**Documento:** DOC-0006
**Versão:** 1.0.0
**Status:** APPROVED
---

## REGISTRO DE DECISÕES ARQUITETURAIS (ADR)

### ADR-001: Supabase como Backend-as-a-Service
**Data:** 2026-06
**Decisão:** Adotar Supabase como plataforma de backend unificada.
**Contexto:** Necessidade de banco de dados relacional gerenciado, autenticação, storage e API REST. Evitar gerenciamento de infraestrutura de banco de dados.
**Consequências:** PostgreSQL gerenciado com 59 tabelas, autenticação via Supabase Auth, storage via Supabase Storage, API via PostgREST. Dependência de provedor externo para disponibilidade.
**Alternativas:** Firebase (NoSQL, inadequado para dados relacionais), PostgreSQL autogerenciado (maior custo operacional).

### ADR-002: Next.js App Router com React 19
**Data:** 2026-06
**Decisão:** Utilizar Next.js 16 com App Router e React 19.
**Contexto:** Necessidade de SSR, rotas de API integradas, experiência de desenvolvimento unificada frontend/backend.
**Consequências:** 72 API routes em `src/app/api/`, Server Components por padrão, client components com `use client`. Compatibilidade com Supabase SSR.
**Alternativas:** Remix (menor ecossistema), Vite + React Router (sem SSR nativo).

### ADR-003: n8n para Automação de Workflows
**Data:** 2026-06
**Decisão:** Adotar n8n como orquestrador de workflows de negócio.
**Contexto:** Necessidade de automação visual de processos: roteamento de mensagens, OCR, conciliação, notificações.
**Consequências:** Workflows gerenciados via API. Bug do HTTP Request node (typeVersion 4.2) exige workaround com Code nodes. Webhook toggle manual pós-restart.
**Alternativas:** Zapier/Make (SaaS, custo por operação), Node.js custom (maior complexidade de desenvolvimento).

### ADR-004: Docker Compose com 4 Serviços
**Data:** 2026-06
**Decisão:** Containerização completa com Docker Compose em rede bridge.
**Contexto:** Múltiplos serviços interdependentes (CRM, n8n, OCR, WhatsApp). Necessidade de isolamento e orquestração local.
**Consequências:** 4 containers: crm (3001), n8n (5678), ocr-service (3002), waha (3000). Rede `klaws_infra`. Healthchecks configurados. Infraestrutura canônica em `./infrastructure/`.
**Alternativas:** Kubernetes (overkill para projeto atual), serviços separados sem orquestração (maior complexidade).

### ADR-005: Clean Architecture com Ports and Adapters
**Data:** 2026-06
**Decisão:** Implementar Clean Architecture com 4 camadas por módulo.
**Contexto:** Necessidade de separação de concerns, testabilidade, e adaptabilidade a mudanças de infraestrutura.
**Consequências:** 7 módulos independentes. Domínios puros sem dependências externas. Infraestrutura intercambiável via interfaces (ports). Maior número de arquivos, mas menor acoplamento.
**Alternativas:** MVC tradicional (acoplamento com framework), arquitetura hexagonal similar.

### ADR-006: Supabase Storage Substitution do Google Drive
**Data:** 2026-07
**Decisão:** Utilizar Supabase Storage para armazenamento de documentos, não Google Drive.
**Contexto:** A interface `CustomerDocumentStorage` existe com métodos para upload, mas a implementação `GoogleDriveCustomerDocumentStorage` em `src/modules/customer/infrastructure/google-drive-storage.ts` lança `NOT_IMPLEMENTED`. Google Drive requer OAuth e API complexa.
**Consequências:** Documentos armazenados em buckets do Supabase Storage. Tabelas `documents` e `document_versions` referenciam arquivos por `drive_file_id` (nomenclatura mantida por compatibilidade). SHA256 usado para deduplicação.
**Alternativas:** Implementar Google Drive API (complexidade alta, OAuth pendente), AWS S3 (outro provedor).

### ADR-007: DbCalendarAdapter Substitution do Google Calendar
**Data:** 2026-07
**Decisão:** Gerenciar agendamentos via tabela `appointments` no PostgreSQL, não via Google Calendar API.
**Contexto:** Google Calendar OAuth não configurado. Necessidade de funcionalidade de agendamento imediata.
**Consequências:** Tabela `appointments` (migration 00014) com controle de conflito via índice único `uq_appointment_slot`. Eventos de agenda registrados em `appointment_events`. Google Calendar pode ser adicionado posteriormente como sincronização adicional.
**Alternativas:** Google Calendar API (bloqueado por OAuth), Calendly (terceirização).

### ADR-008: Tesseract OCR em Microserviço HTTP
**Data:** 2026-07
**Decisão:** Implementar OCR local com Tesseract em container Alpine separado.
**Contexto:** Necessidade de extração de texto de comprovantes de pagamento. OCR.space tem custo e dependência externa.
**Consequências:** Serviço HTTP independente (ocr-service) em Alpine + Node.js + Tesseract. POST /ocr para processamento. GET /health para healthcheck. Processamento assíncrono via n8n. Sem dependência externa de API de OCR.
**Alternativas:** OCR.space (custo, latência de rede), Google Vision API (custo, dependência externa).

### ADR-009: Code Node no lugar de HTTP Request Node (n8n)
**Data:** 2026-07
**Decisão:** Substituir HTTP Request node por Code node com `this.helpers.httpRequest()`.
**Contexto:** Bug sistêmico no HTTP Request node (typeVersion 4.2) causa TypeError em `HttpRequestV3.node.ts:849` quando `sendBody: true` + POST/PUT.
**Consequências:** Perda de consistência visual. Manutenção requer conhecimento de JavaScript/n8n API. Se bug for corrigido, migração de volta é trivial.
**Alternativas:** Downgrade do n8n (perde features), esperar correção upstream (sem previsão).

### ADR-010: Cookie-based Supabase SSR Auth
**Data:** 2026-07
**Decisão:** Utilizar autenticação baseada em cookies com `@supabase/ssr`.
**Contexto:** Necessidade de autenticação segura com suporte a SSR e middleware Next.js.
**Consequências:** Tokens JWT armazenados em HTTP-only cookies. Refresh automático via cookie rotation. Suporte a middleware para proteção de rotas. Compatível com Server Components.
**Alternativas:** PKCE flow com localStorage (menos seguro), auth helpers legados (depreciados).

### ADR-011: Service Role Key Exclusivamente Server-Side
**Data:** 2026-07
**Decisão:** `SUPABASE_SERVICE_ROLE_KEY` usada apenas em API routes server-side.
**Contexto:** Service role key bypassa RLS e permite acesso irrestrito. Exposição ao cliente seria catastrófica.
**Consequências:** Operações que exigem bypass de RLS (admin, integrações internas) passam por API routes que usam service_role key. Cliente usa apenas anon key com RLS.
**Alternativas:** Usar anon key com RLS para tudo (limitação em operações administrativas).

### ADR-012: Linha de Base de Migrações (17 migrações)
**Data:** 2026-07-23
**Decisão:** Estabelecer 17 migrações como baseline do banco de dados.
**Contexto:** Migrações legadas (00001-00009) e migrações clean architecture (00010-00017) precisam de numbering unificado.
**Consequências:** 17 arquivos SQL em `crm/supabase/migrations/`. Todas as migrações são idempotentes (IF NOT EXISTS, ON CONFLICT DO NOTHING). 59 tabelas, 16 enum types, 11 funções/RPCs, 7 triggers.
**Alternativas:** Squash em migração única (perde histórico), numbering separado (confuso).

### ADR-013: N8N_WEBHOOK_URL com ngrok
**Data:** 2026-07
**Decisão:** Configurar N8N_WEBHOOK_URL apontando para túnel ngrok.
**Contexto:** WAHA webhook precisa de URL pública para enviar mensagens WhatsApp. n8n em localhost não é acessível externamente.
**Consequências:** `N8N_WEBHOOK_URL=https://thread-urologist-catching.ngrok-free.dev/`. ngrok.exe na raiz do projeto. Webhooks funcionam via Internet. ngrok é temporário e deve ser substituído por domínio real em produção.
**Alternativas:** Domínio real com DNS (não disponível), Cloudflare Tunnel (alternativa viável), expor n8n diretamente (inseguro).

### ADR-014: Tabela `funcionarios` como Fonte de Autorização
**Data:** 2026-06
**Decisão:** Utilizar a tabela `funcionarios` com coluna `cargo` como base do sistema de autorização.
**Contexto:** Necessidade de controle de acesso baseado em cargo do funcionário. Sistema legado pré-datava o módulo Employee.
**Consequências:** A função `communication_has_cargo()` consulta `public.funcionarios` para verificar se o usuário tem cargo específico. Todas as políticas RLS usam esta função. O módulo Employee (migration 00012) eventualmente substituirá este sistema legado.
**Alternativas:** Roles do Supabase (não suporta hierarquia de cargos), tabela separada de permissões (adotada em paralelo com role_permissions).

### ADR-015: Remoção do Buffer/Router do Workflow n8n
**Data:** 2026-07
**Decisão:** Simplificar workflow CRM Chat removendo nós Wait e Switch de roteamento.
**Contexto:** Wait de 30s causava timeout na resposta HTTP. Buffer/router dependia de workflows que não existem no banco.
**Consequências:** Workflow linear: Webhook -> Salvar no Buffer -> DADOS -> AI Agent -> Format Response. Sem roteamento por tipo de arquivo. Quando agentes especializados forem criados, Switch/router precisará ser readicionado.
**Alternativas:** Stubs para workflows faltantes (cria falsa sensação de completude), responseMode=responseNode (muda contrato com frontend).
