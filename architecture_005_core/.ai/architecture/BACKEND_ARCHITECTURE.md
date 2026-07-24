# KLAWS CRM — BACKEND ARCHITECTURE

```yaml
document:
  id: BACKEND_ARCHITECTURE
  version: 1.0.0
  status: APPROVED
  owner: KLAWS Engineering
  runtime: Next.js server runtime
  database: Supabase PostgreSQL
  orchestration: n8n
  communication_provider: WAHA
  last_updated: 2026-07-23
dependencies:
  - ../foundation/00_PROJECT_CONSTITUTION.md
  - ../foundation/01_ENGINEERING_STANDARDS.md
  - ../foundation/03_CODING_GUIDELINES.md
  - ../foundation/05_API_CONVENTIONS.md
  - ../foundation/08_SECURITY_GUIDELINES.md
  - DATABASE.md
```

## 1. Objetivo

Definir a arquitetura oficial do backend do KLAWS CRM, incluindo responsabilidades, limites entre aplicação, Supabase, n8n, WAHA, Google Drive e serviços externos.

## 2. Visão geral

```mermaid
flowchart LR
    UI[Next.js Frontend] --> API[Application Backend]
    API --> DB[(Supabase PostgreSQL)]
    API --> AUTH[Supabase Auth]
    API --> STORAGE[Supabase Storage]
    API --> DRIVE[Google Drive]
    WAHA[WAHA] --> N8N[n8n]
    N8N --> API
    API --> N8N
    API --> LOGS[Audit and Observability]
    N8N --> LOGS
```

## 3. Responsabilidades por componente

### 3.1 Next.js Backend

Responsável por:

- autenticação da aplicação;
- autorização por cargo;
- regras de negócio síncronas;
- APIs internas;
- validação de entrada;
- transações de banco;
- leitura e gravação controlada;
- geração de URLs temporárias;
- auditoria funcional;
- integração segura com n8n.

Não deve:

- armazenar estado em memória como fonte oficial;
- executar processamento longo na requisição;
- conter credenciais no cliente;
- delegar autorização ao frontend.

### 3.2 Supabase

Responsável por:

- PostgreSQL;
- autenticação;
- RLS;
- storage de fotos de perfil;
- realtime apenas onde aprovado;
- funções SQL controladas;
- backups do banco.

### 3.3 n8n

Responsável por:

- automações assíncronas;
- orquestração entre sistemas;
- ingestão de arquivos e eventos;
- processamento de comprovantes;
- chamadas de OCR/IA;
- rotinas agendadas;
- retries e tratamento de falhas;
- integração com Google Drive e WAHA.

O n8n não é a fonte oficial das regras centrais do sistema.

### 3.4 WAHA

Responsável por:

- conexão com WhatsApp;
- recebimento de eventos;
- envio de mensagens;
- status de entrega;
- anexos.

Não deve decidir regras de negócio.

### 3.5 Google Drive

Responsável por:

- comprovantes;
- planilhas exportadas;
- PDFs;
- anexos pesados;
- documentos operacionais.

O backend persiste somente metadados e referências.

## 4. Arquitetura em camadas

```mermaid
flowchart TB
    R[Route / Controller] --> A[Application Service]
    A --> D[Domain Rules]
    A --> P[Repository Ports]
    P --> I[Infrastructure Adapters]
    I --> S[(Supabase)]
    I --> G[Google Drive]
    I --> N[n8n]
    I --> W[WAHA]
```

### 4.1 Presentation/API

- recebe requisições;
- valida formato;
- identifica usuário;
- chama caso de uso;
- converte resultado em resposta;
- não contém regra de negócio complexa.

### 4.2 Application

- coordena casos de uso;
- abre transações;
- aplica autorização;
- registra auditoria;
- chama repositórios e integrações.

### 4.3 Domain

- contém regras independentes de framework;
- estados e transições;
- validações determinísticas;
- políticas de negócio;
- erros de domínio.

### 4.4 Infrastructure

- Supabase;
- Google Drive;
- n8n;
- WAHA;
- e-mail;
- OCR;
- provedores externos.

## 5. Estrutura recomendada

```text
src/
├── app/
│   └── api/
│       └── v1/
├── modules/
│   ├── auth/
│   ├── employees/
│   ├── customers/
│   ├── communication/
│   ├── queues/
│   ├── documents/
│   └── audit/
├── shared/
│   ├── errors/
│   ├── http/
│   ├── validation/
│   ├── logging/
│   ├── security/
│   └── types/
└── infrastructure/
    ├── supabase/
    ├── google-drive/
    ├── n8n/
    ├── waha/
    └── observability/
```

Estrutura interna de módulo:

```text
modules/communication/
├── domain/
├── application/
├── infrastructure/
├── api/
├── schemas/
├── types/
└── tests/
```

## 6. Padrão de API

Base:

```text
/api/v1
```

Resposta de sucesso:

```json
{
  "data": {},
  "meta": {
    "requestId": "req_..."
  }
}
```

Erro:

```json
{
  "error": {
    "code": "CONVERSATION_NOT_FOUND",
    "message": "Conversa não encontrada.",
    "details": null
  },
  "meta": {
    "requestId": "req_..."
  }
}
```

## 7. Autenticação e autorização

Fluxo:

```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant A as Backend
    participant S as Supabase Auth
    participant D as Database

    U->>F: Login
    F->>S: Autentica
    S-->>F: Sessão
    F->>A: Requisição autenticada
    A->>S: Valida sessão
    A->>D: Busca funcionário e cargo
    A->>A: Autoriza por cargo
    A-->>F: Resultado
```

Regras:

- Permissão é derivada do cargo.
- Não existe override individual.
- `SUPER ADMIN` é técnico.
- Backend e RLS devem concordar.
- Ocultar botão no frontend não é autorização.
- Acesso completo à auditoria exige cargo elegível.

## 8. Comunicação: limite da IA

A IA pode:

- solicitar CPF ou matrícula;
- identificar o setor;
- encaminhar para a fila;
- informar posição.

A IA não pode:

- consultar sistemas operacionais;
- executar automações administrativas;
- responder dúvidas operacionais;
- negociar;
- cancelar;
- alterar dados;
- continuar após funcionário assumir.

Máquina de estados:

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Identifying
    Identifying --> Routing
    Routing --> Queued
    Queued --> HumanAssigned
    HumanAssigned --> HumanService
    HumanService --> Closed
    Identifying --> Cancelled
    Queued --> Cancelled
```

Ao ocorrer `HumanAssigned`, o modo da conversa deve mudar para `human`, e qualquer resposta automática de IA deve ser bloqueada.

## 9. Transações e consistência

Operações que exigem transação:

- criar conversa e primeira entrada de fila;
- assumir conversa e finalizar fila;
- transferir entre departamentos;
- alterar cargo e registrar histórico;
- vincular documento e auditoria;
- fechar atendimento e atualizar estado.

Nunca usar múltiplas gravações independentes quando a operação precisa ser atômica.

## 10. Idempotência

Obrigatória em:

- webhooks WAHA;
- callbacks n8n;
- criação de eventos;
- upload de documentos;
- conciliação financeira;
- comandos repetíveis por retry.

Cabeçalho recomendado:

```text
Idempotency-Key: <uuid>
```

Regras:

- mesma chave e mesmo payload retorna o resultado original;
- mesma chave e payload diferente retorna conflito;
- eventos externos devem possuir índice único.

## 11. Processos assíncronos

Utilizar n8n quando:

- duração for imprevisível;
- houver OCR;
- houver arquivo pesado;
- houver chamadas externas;
- houver retry;
- houver agendamento;
- houver processamento em lote.

O endpoint deve responder com `202 Accepted` quando o processamento for assíncrono.

Exemplo:

```json
{
  "data": {
    "jobId": "job_...",
    "status": "accepted"
  },
  "meta": {
    "requestId": "req_..."
  }
}
```

## 12. Webhooks

Todo webhook deve:

1. validar assinatura ou segredo;
2. aplicar rate limit;
3. registrar evento bruto permitido;
4. validar schema;
5. aplicar idempotência;
6. responder rapidamente;
7. processar de forma assíncrona quando necessário;
8. registrar falha sem expor segredos.

## 13. Tratamento de erros

Categorias:

| Categoria | HTTP |
|---|---:|
| validação | 400 |
| autenticação | 401 |
| autorização | 403 |
| não encontrado | 404 |
| conflito | 409 |
| limite | 429 |
| erro de integração | 502 |
| indisponibilidade | 503 |
| erro interno | 500 |

Erros internos não devem revelar stack trace ao cliente.

## 14. Auditoria

Eventos obrigatórios:

- login administrativo sensível;
- mudança de cargo;
- mudança de departamento;
- transferência de conversa;
- mudança manual de prioridade;
- visualização da timeline completa;
- upload ou remoção de documento;
- alteração de configuração;
- execução manual de automação;
- acesso técnico por `SUPER ADMIN`.

Cada requisição deve possuir `request_id`.

## 15. Logs

Formato estruturado JSON:

```json
{
  "timestamp": "2026-07-23T18:00:00Z",
  "level": "info",
  "service": "klaws-backend",
  "requestId": "req_123",
  "actorId": "employee_uuid",
  "action": "conversation.assigned",
  "entityId": "conversation_uuid",
  "durationMs": 42
}
```

Nunca registrar:

- senhas;
- tokens;
- cookies;
- conteúdo integral sensível;
- número completo de cartão;
- chaves privadas.

## 16. Segurança

Obrigatório:

- validação com schema;
- prepared statements;
- RLS;
- CSRF quando aplicável;
- CORS restritivo;
- rate limiting;
- segredo rotacionável;
- timeout em integrações;
- tamanho máximo de upload;
- lista permitida de MIME types;
- checksum de arquivo;
- antivírus quando a infraestrutura permitir.

## 17. Google Drive

Fluxo de upload:

```mermaid
sequenceDiagram
    participant U as Usuário
    participant A as Backend
    participant G as Google Drive
    participant D as Supabase

    U->>A: Envia arquivo
    A->>A: Valida tamanho, MIME e autorização
    A->>G: Upload
    G-->>A: fileId
    A->>D: Grava metadados
    A->>D: Registra auditoria
    A-->>U: Documento registrado
```

Se o upload no Drive concluir e a gravação no banco falhar, o backend deve tentar remover o arquivo órfão ou registrar tarefa de compensação.

## 18. Integração n8n

O backend deve expor endpoints específicos para automações.

Exemplo:

```text
POST /api/v1/internal/automation-events
```

Requisitos:

- autenticação máquina a máquina;
- segredo separado por ambiente;
- escopos mínimos;
- idempotência;
- rastreabilidade;
- payload versionado.

## 19. Health checks

Endpoints recomendados:

```text
GET /api/health
GET /api/ready
```

`health` indica processo ativo.

`ready` verifica dependências críticas sem expor detalhes.

## 20. Performance

Regras:

- paginação obrigatória em listas;
- limite máximo por página;
- evitar `select *`;
- consultas com índices;
- N+1 proibido;
- timeout em chamadas externas;
- cache somente quando não comprometer autorização;
- processamento pesado fora da requisição.

## 21. Testes mínimos

- unidade para regras de domínio;
- integração para repositórios;
- RLS para cargos;
- API para contratos HTTP;
- idempotência;
- transações;
- webhooks;
- bloqueio de IA após atendimento humano;
- upload e compensação;
- auditoria.

## 22. Variáveis de ambiente

Categorias mínimas:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
N8N_WEBHOOK_BASE_URL
N8N_INTERNAL_SECRET
WAHA_BASE_URL
WAHA_API_KEY
GOOGLE_DRIVE_FOLDER_ID
GOOGLE_SERVICE_ACCOUNT_JSON
APP_ENV
APP_BASE_URL
LOG_LEVEL
```

Segredos nunca devem ser commitados.

## 23. Critérios de aceitação

A arquitetura está implementada quando:

- módulos seguem limites definidos;
- APIs usam `/api/v1`;
- autorização por cargo funciona;
- RLS está validada;
- IA é bloqueada após atribuição humana;
- webhooks são idempotentes;
- operações críticas são transacionais;
- arquivos pesados ficam no Drive;
- auditoria e logs estruturados existem;
- testes críticos passam;
- health checks estão ativos;
- segredos estão fora do código.

## 24. Proibições

- usar `service_role` no navegador;
- colocar regra crítica apenas no frontend;
- permitir permissão individual;
- usar n8n como banco oficial;
- deixar IA responder após funcionário assumir;
- processar OCR pesado em rota síncrona;
- aceitar webhook sem autenticação;
- gravar arquivo pesado no PostgreSQL;
- alterar schema sem migração;
- retornar stack trace ao cliente.
