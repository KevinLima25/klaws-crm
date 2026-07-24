# KLAWS CRM — DATABASE ARCHITECTURE

```yaml
document:
  id: DATABASE_ARCHITECTURE
  version: 1.0.0
  status: APPROVED
  owner: KLAWS Engineering
  scope: Cartão de Todos Campinas Sul
  architecture: Single Tenant
  database: PostgreSQL via Supabase
  last_updated: 2026-07-23
dependencies:
  - ../foundation/00_PROJECT_CONSTITUTION.md
  - ../foundation/01_ENGINEERING_STANDARDS.md
  - ../foundation/04_DATABASE_CONVENTIONS.md
  - ../foundation/08_SECURITY_GUIDELINES.md
```

## 1. Objetivo

Este documento define a arquitetura oficial de dados do KLAWS CRM. Ele estabelece como dados operacionais, usuários, permissões, filas, atendimentos, documentos, auditoria e integrações devem ser modelados no Supabase/PostgreSQL.

O documento é normativo. Implementações que divergirem destas regras exigem atualização documental e decisão arquitetural registrada.

## 2. Princípios permanentes

1. O sistema é **Single Tenant**.
2. Cada franquia futura terá infraestrutura própria.
3. A **matrícula** é o identificador operacional central e imutável definido pelo franqueador.
4. O modelo de permissões é exclusivamente por **cargo**.
5. `SUPER ADMIN` é um perfil técnico, não um cargo operacional.
6. A timeline completa de auditoria é restrita a líderes ou cargos superiores.
7. Arquivos pesados e comprovantes ficam no Google Drive.
8. O Supabase armazena dados SQL, textos, metadados e fotos de perfil.
9. Toda tabela operacional relevante deve possuir rastreabilidade.
10. Nenhuma automação pode ignorar regras de integridade do banco.

## 3. Responsabilidades de armazenamento

| Tipo de dado | Destino oficial |
|---|---|
| Usuários, cargos, departamentos e permissões | Supabase |
| Clientes, matrículas e dados cadastrais | Supabase |
| Conversas, mensagens e filas | Supabase |
| Metadados de documentos | Supabase |
| Comprovantes, PDFs, planilhas e arquivos pesados | Google Drive |
| Foto de perfil de funcionário | Supabase Storage |
| Logs funcionais e auditoria | Supabase |
| Segredos, tokens e chaves | Variáveis de ambiente / cofre apropriado |
| Execuções técnicas do n8n | n8n, com resumo crítico no Supabase quando aplicável |

## 4. Convenções obrigatórias

- Tabelas e colunas em `snake_case`.
- Chaves primárias preferencialmente UUID.
- Datas em `timestamptz`.
- Horários persistidos em UTC.
- Exibição na aplicação em `America/Sao_Paulo`.
- Valores monetários em `numeric(14,2)`.
- CPF e CNPJ armazenados somente com dígitos.
- Matrícula armazenada como texto.
- E-mails normalizados em minúsculas.
- Status modelados por enum PostgreSQL ou domínio controlado.
- Exclusões físicas proibidas para registros auditáveis, salvo retenção legal ou técnica aprovada.
- Migrações são a única forma autorizada de alterar schema em produção.

## 5. Domínios principais

```mermaid
erDiagram
    AUTH_USERS ||--|| EMPLOYEES : "possui"
    ROLES ||--o{ EMPLOYEES : "define cargo"
    DEPARTMENTS ||--o{ EMPLOYEES : "aloca"
    CUSTOMERS ||--o{ CUSTOMER_ENROLLMENTS : "possui"
    CUSTOMER_ENROLLMENTS ||--o{ CONVERSATIONS : "origina"
    DEPARTMENTS ||--o{ QUEUES : "mantém"
    QUEUES ||--o{ QUEUE_ENTRIES : "recebe"
    CONVERSATIONS ||--o{ QUEUE_ENTRIES : "entra"
    CONVERSATIONS ||--o{ MESSAGES : "contém"
    EMPLOYEES ||--o{ CONVERSATION_ASSIGNMENTS : "assume"
    CONVERSATIONS ||--o{ CONVERSATION_ASSIGNMENTS : "é atribuída"
    DOCUMENTS ||--o{ DOCUMENT_LINKS : "relaciona"
    AUDIT_EVENTS }o--|| EMPLOYEES : "ator opcional"
```

## 6. Tabelas de identidade e organização

### 6.1 `departments`

Representa os setores operacionais.

Campos mínimos:

| Campo | Tipo | Regra |
|---|---|---|
| `id` | uuid | PK |
| `code` | text | único e imutável |
| `name` | text | obrigatório |
| `description` | text | opcional |
| `is_active` | boolean | padrão `true` |
| `created_at` | timestamptz | obrigatório |
| `updated_at` | timestamptz | obrigatório |

### 6.2 `roles`

Representa cargos operacionais e o perfil técnico `SUPER ADMIN`.

Campos mínimos:

| Campo | Tipo | Regra |
|---|---|---|
| `id` | uuid | PK |
| `code` | text | único |
| `name` | text | obrigatório |
| `level` | integer | hierarquia crescente |
| `is_technical` | boolean | `true` apenas para perfis técnicos |
| `is_active` | boolean | padrão `true` |
| `created_at` | timestamptz | obrigatório |
| `updated_at` | timestamptz | obrigatório |

Regras:

- Permissões individuais por usuário são proibidas.
- O nível do cargo pode ser usado para restringir auditoria.
- `SUPER ADMIN` deve ter `is_technical = true`.
- O cargo do funcionário deve ser versionado em histórico quando alterado.

### 6.3 `employees`

Vincula o usuário autenticado à identidade operacional.

Campos mínimos:

| Campo | Tipo | Regra |
|---|---|---|
| `id` | uuid | PK |
| `auth_user_id` | uuid | único, referência a `auth.users` |
| `employee_number` | text | identificador interno, se existente |
| `full_name` | text | obrigatório |
| `email` | text | único e normalizado |
| `role_id` | uuid | FK obrigatório |
| `department_id` | uuid | FK opcional para perfil técnico |
| `profile_photo_path` | text | opcional |
| `status` | text | `active`, `inactive`, `suspended` |
| `created_at` | timestamptz | obrigatório |
| `updated_at` | timestamptz | obrigatório |

### 6.4 `employee_role_history`

Mantém histórico de mudanças de cargo.

Campos:

- `id`
- `employee_id`
- `previous_role_id`
- `new_role_id`
- `changed_by_employee_id`
- `reason`
- `effective_at`
- `created_at`

## 7. Clientes e matrícula

### 7.1 `customers`

Representa a pessoa física atendida.

Campos mínimos:

| Campo | Tipo | Regra |
|---|---|---|
| `id` | uuid | PK |
| `full_name` | text | obrigatório |
| `cpf` | text | 11 dígitos, índice único parcial quando preenchido |
| `phone_e164` | text | normalizado |
| `email` | text | opcional |
| `birth_date` | date | opcional |
| `created_at` | timestamptz | obrigatório |
| `updated_at` | timestamptz | obrigatório |

### 7.2 `customer_enrollments`

Representa a matrícula operacional.

Campos mínimos:

| Campo | Tipo | Regra |
|---|---|---|
| `id` | uuid | PK |
| `customer_id` | uuid | FK obrigatório |
| `registration_number` | text | matrícula; única e imutável |
| `unit_code` | text | exemplo: `SP599000000` |
| `status` | text | status operacional |
| `source_system` | text | sistema de origem |
| `created_at` | timestamptz | obrigatório |
| `updated_at` | timestamptz | obrigatório |

Regras críticas:

- `registration_number` nunca deve ser alterado.
- Correções devem criar um novo vínculo ou procedimento de migração aprovado.
- Matrícula é a chave operacional preferencial em integrações.
- CPF não substitui matrícula como chave central.

## 8. Comunicação e filas

### 8.1 `channels`

Canais disponíveis, como WhatsApp.

Campos:

- `id`
- `code`
- `name`
- `provider`
- `is_active`
- `created_at`
- `updated_at`

### 8.2 `contacts`

Identidades externas em um canal.

Campos:

- `id`
- `channel_id`
- `external_contact_id`
- `phone_e164`
- `display_name`
- `customer_id`
- `created_at`
- `updated_at`

### 8.3 `conversations`

Unidade central de atendimento.

Campos mínimos:

| Campo | Tipo | Regra |
|---|---|---|
| `id` | uuid | PK |
| `contact_id` | uuid | FK obrigatório |
| `customer_enrollment_id` | uuid | preenchido após identificação |
| `department_id` | uuid | destino atual |
| `status` | text | estado da conversa |
| `mode` | text | `ai_triage`, `queued`, `human`, `closed` |
| `opened_at` | timestamptz | obrigatório |
| `closed_at` | timestamptz | opcional |
| `last_message_at` | timestamptz | índice |
| `created_at` | timestamptz | obrigatório |
| `updated_at` | timestamptz | obrigatório |

Estados mínimos:

- `new`
- `identifying`
- `routing`
- `queued`
- `assigned`
- `in_service`
- `waiting_customer`
- `waiting_internal`
- `closed`
- `cancelled`

### 8.4 `messages`

Registra mensagens recebidas e enviadas.

Campos:

- `id`
- `conversation_id`
- `provider_message_id`
- `direction`
- `sender_type`
- `sender_employee_id`
- `message_type`
- `body_text`
- `document_id`
- `delivery_status`
- `sent_at`
- `received_at`
- `created_at`

Regras:

- `provider_message_id` deve ser único por provedor quando disponível.
- Mensagens não devem ser alteradas após persistência, exceto campos técnicos de entrega.
- Edição lógica deve gerar evento de auditoria.
- Anexos são referenciados por `document_id`.

### 8.5 `queues`

Fila por departamento e finalidade.

Campos:

- `id`
- `department_id`
- `code`
- `name`
- `is_active`
- `max_concurrent_per_employee`
- `created_at`
- `updated_at`

### 8.6 `queue_entries`

Representa a posição de uma conversa na fila.

Campos:

- `id`
- `queue_id`
- `conversation_id`
- `priority`
- `position_token`
- `status`
- `entered_at`
- `called_at`
- `assigned_at`
- `left_at`
- `created_at`

Regras:

- Uma conversa não pode possuir duas entradas ativas na mesma fila.
- Posição exibida pode ser calculada por `priority`, `entered_at` e critérios oficiais.
- Mudança manual de prioridade exige auditoria.
- A IA apenas encaminha e informa posição; não executa atendimento operacional.

### 8.7 `conversation_assignments`

Histórico de funcionários que assumiram a conversa.

Campos:

- `id`
- `conversation_id`
- `employee_id`
- `assignment_type`
- `assigned_by_employee_id`
- `started_at`
- `ended_at`
- `end_reason`
- `created_at`

## 9. Documentos e Google Drive

### 9.1 `documents`

Armazena somente metadados.

Campos mínimos:

| Campo | Tipo | Regra |
|---|---|---|
| `id` | uuid | PK |
| `storage_provider` | text | `google_drive` ou `supabase_storage` |
| `external_file_id` | text | ID externo |
| `file_name` | text | obrigatório |
| `mime_type` | text | obrigatório |
| `size_bytes` | bigint | opcional |
| `checksum_sha256` | text | recomendado |
| `drive_folder_id` | text | quando aplicável |
| `web_view_url` | text | opcional |
| `uploaded_by_employee_id` | uuid | opcional |
| `created_at` | timestamptz | obrigatório |

### 9.2 `document_links`

Relaciona documentos a entidades.

Campos:

- `id`
- `document_id`
- `entity_type`
- `entity_id`
- `relation_type`
- `created_at`

Regras:

- Arquivo pesado nunca deve ser salvo em campo binário SQL.
- URLs públicas permanentes são proibidas para documentos sensíveis.
- Acesso ao Drive deve ser concedido por integração controlada.
- Exclusão no Drive deve atualizar o registro no Supabase.

## 10. Auditoria

### 10.1 `audit_events`

Tabela append-only.

Campos mínimos:

| Campo | Tipo |
|---|---|
| `id` | uuid |
| `occurred_at` | timestamptz |
| `actor_employee_id` | uuid |
| `actor_type` | text |
| `action` | text |
| `entity_type` | text |
| `entity_id` | uuid/text |
| `request_id` | text |
| `source` | text |
| `before_data` | jsonb |
| `after_data` | jsonb |
| `metadata` | jsonb |

Regras:

- Updates e deletes em `audit_events` são proibidos para usuários da aplicação.
- Eventos devem ser gravados para mudanças críticas.
- Dados secretos não podem ser copiados para a auditoria.
- A timeline completa só pode ser consultada por cargos autorizados.
- Funcionários comuns podem ver somente eventos funcionais necessários ao trabalho.

## 11. Integrações e idempotência

### 11.1 `integration_events`

Registra eventos recebidos e enviados.

Campos:

- `id`
- `integration_code`
- `external_event_id`
- `direction`
- `event_type`
- `status`
- `payload_hash`
- `attempt_count`
- `last_error`
- `received_at`
- `processed_at`
- `created_at`

Restrição recomendada:

```sql
unique (integration_code, external_event_id)
```

### 11.2 `idempotency_keys`

Campos:

- `id`
- `scope`
- `idempotency_key`
- `request_hash`
- `response_code`
- `response_body`
- `expires_at`
- `created_at`

## 12. RLS e autorização

RLS deve permanecer ativa em todas as tabelas expostas ao cliente.

Princípios:

1. O navegador nunca recebe credenciais administrativas.
2. `service_role` somente no backend e automações controladas.
3. Políticas devem utilizar identidade autenticada e cargo.
4. Permissões individuais não podem ser introduzidas.
5. Consultas de auditoria precisam validar nível hierárquico.
6. Dados de departamentos devem ser filtrados conforme responsabilidade do cargo.

Exemplo conceitual:

```sql
create policy "employees_read_operational_scope"
on public.conversations
for select
to authenticated
using (
  exists (
    select 1
    from public.employees e
    join public.roles r on r.id = e.role_id
    where e.auth_user_id = auth.uid()
      and e.status = 'active'
      and (
        r.code = 'SUPER_ADMIN'
        or e.department_id = conversations.department_id
        or r.level >= 80
      )
  )
);
```

O SQL definitivo deve ser criado por migração e testado.

## 13. Índices mínimos

Índices recomendados:

```sql
create unique index uq_customer_enrollments_registration
  on customer_enrollments (registration_number);

create index ix_conversations_department_status
  on conversations (department_id, status);

create index ix_conversations_last_message
  on conversations (last_message_at desc);

create index ix_messages_conversation_created
  on messages (conversation_id, created_at);

create index ix_queue_entries_active_order
  on queue_entries (queue_id, priority desc, entered_at)
  where status = 'waiting';

create index ix_audit_events_entity
  on audit_events (entity_type, entity_id, occurred_at desc);

create unique index uq_integration_external_event
  on integration_events (integration_code, external_event_id);
```

## 14. Migrações

- Diretório oficial: `supabase/migrations`.
- Nome: `YYYYMMDDHHMMSS_descricao_em_snake_case.sql`.
- Toda migração deve ser reversível quando tecnicamente possível.
- Nunca editar migração já aplicada em produção.
- Seeds não devem conter dados pessoais reais.
- Alterações destrutivas exigem backup e plano de recuperação.

## 15. Backups e retenção

Requisitos mínimos:

- Backup automático do PostgreSQL.
- Cópia periódica validada fora da instância principal.
- Teste de restauração documentado.
- Retenção definida por criticidade e exigência legal.
- Google Drive deve possuir política de retenção separada.
- Exclusões devem respeitar LGPD e obrigações contratuais.

## 16. Observabilidade

Métricas mínimas:

- conexões ativas;
- latência de consultas;
- taxa de erros;
- crescimento das tabelas;
- falhas de integração;
- bloqueios e deadlocks;
- tamanho de auditoria;
- mensagens pendentes;
- itens ativos por fila.

## 17. Critérios de aceitação

Este documento é considerado implementado quando:

- o schema é criado por migrações;
- matrícula possui unicidade e imutabilidade;
- RLS está ativa e testada;
- permissões funcionam somente por cargo;
- documentos pesados estão fora do PostgreSQL;
- auditoria append-only está funcionando;
- eventos externos são idempotentes;
- índices críticos estão aplicados;
- restauração de backup foi testada;
- documentação e schema estão sincronizados.

## 18. Proibições

É proibido:

- armazenar comprovantes pesados em colunas SQL;
- usar CPF como chave primária;
- alterar matrícula diretamente;
- criar exceção de permissão por usuário;
- expor `service_role` ao frontend;
- apagar auditoria por operação comum;
- depender apenas de RAG para validações determinísticas;
- alterar schema diretamente pelo painel de produção sem migração.
