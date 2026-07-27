# KLAWS CRM — COMMUNICATION MODULE

```yaml
document:
  id: COMMUNICATION_MODULE
  version: 1.0.0
  status: APPROVED
  owner: KLAWS Engineering
  release: 007
  implementation_model: Vertical Slice
  last_updated: 2026-07-23
dependencies:
  - ../foundation/00_PROJECT_CONSTITUTION.md
  - DATABASE.md
  - BACKEND_ARCHITECTURE.md
  - FRONTEND_ARCHITECTURE.md
```

## 1. Objetivo

Definir a arquitetura funcional completa do módulo de Comunicação do KLAWS CRM, cobrindo triagem por IA, identificação do cliente, roteamento, filas, handoff humano, atendimento, transferência, encerramento, auditoria e integração com WAHA, n8n, Supabase e frontend.

Este módulo será a primeira implementação vertical completa do projeto.

## 2. Escopo

Incluído:

- recebimento de mensagens via WhatsApp;
- identificação por CPF ou matrícula;
- seleção de departamento;
- entrada em fila;
- informação da posição na fila;
- atribuição a funcionário;
- bloqueio imediato da IA após handoff;
- atendimento humano;
- transferência entre filas;
- encerramento;
- anexos;
- status de entrega;
- auditoria;
- realtime;
- métricas operacionais.

Fora do escopo:

- consulta operacional em sistemas externos pela IA;
- cancelamentos automáticos;
- negociação automática;
- baixa financeira;
- conciliação bancária;
- respostas operacionais autônomas;
- multi-tenant.

## 3. Regra central da IA

A IA pode apenas:

1. solicitar CPF ou matrícula;
2. validar o formato;
3. identificar o setor desejado;
4. encaminhar para a fila correta;
5. informar a posição da fila.

A IA não pode:

- consultar sistemas operacionais;
- executar automações administrativas;
- responder questões operacionais;
- alterar dados;
- cancelar contratos;
- negociar;
- continuar respondendo após atribuição humana.

## 4. Estados da conversa

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Identifying
    Identifying --> Routing
    Routing --> Queued
    Queued --> Assigned
    Assigned --> InService
    InService --> WaitingCustomer
    WaitingCustomer --> InService
    InService --> WaitingInternal
    WaitingInternal --> InService
    InService --> Transferred
    Transferred --> Queued
    InService --> Closed
    Identifying --> Cancelled
    Queued --> Cancelled
    Assigned --> Cancelled
```

Estados oficiais:

- `new`
- `identifying`
- `routing`
- `queued`
- `assigned`
- `in_service`
- `waiting_customer`
- `waiting_internal`
- `transferred`
- `closed`
- `cancelled`

## 5. Modos de conversa

- `ai_triage`
- `queued`
- `human`
- `closed`

Regra crítica:

```text
Quando mode = human, qualquer resposta automática de IA deve ser bloqueada.
```

## 6. Fluxo principal

```mermaid
sequenceDiagram
    participant C as Cliente
    participant W as WAHA
    participant N as n8n
    participant B as Backend
    participant D as Supabase
    participant F as Funcionário

    C->>W: Envia mensagem
    W->>N: Webhook
    N->>B: Evento normalizado
    B->>D: Persiste mensagem e conversa
    B-->>N: Estado atual
    N->>C: Solicita CPF ou matrícula
    C->>W: Envia identificação
    W->>N: Webhook
    N->>B: Identificação
    B->>D: Vincula matrícula
    N->>C: Solicita departamento
    C->>W: Escolhe setor
    N->>B: Roteamento
    B->>D: Cria entrada de fila
    B-->>N: Posição
    N->>C: Informa posição
    F->>B: Assume conversa
    B->>D: Atribui funcionário e mode=human
    B-->>N: Handoff confirmado
    N->>N: Desabilita IA
    F->>B: Envia mensagem
    B->>N: Solicita envio
    N->>W: Envia mensagem
    W->>C: Entrega
```

## 7. Filas

Cada fila pertence a um departamento.

Ordenação padrão:

1. prioridade manual autorizada;
2. horário de entrada;
3. critérios operacionais futuros formalizados.

Regras:

- uma conversa não pode estar ativa em duas filas;
- transferências encerram a entrada anterior e criam outra;
- alteração manual de prioridade exige auditoria;
- posição deve ser recalculada por consulta confiável;
- limite de atendimentos simultâneos deve ser configurável por cargo ou fila.

## 8. Handoff humano

O handoff ocorre quando um funcionário autorizado assume a conversa.

A operação deve ser transacional:

1. validar conversa em estado assumível;
2. validar funcionário e cargo;
3. validar escopo da fila;
4. encerrar entrada ativa da fila;
5. criar assignment;
6. alterar `status=assigned`;
7. alterar `mode=human`;
8. registrar auditoria;
9. publicar evento realtime;
10. bloquear respostas da IA.

## 9. Transferência

Transferência autorizada exige:

- conversa ativa;
- funcionário responsável ou líder;
- fila de destino ativa;
- motivo obrigatório;
- encerramento da atribuição atual;
- criação de nova entrada de fila;
- auditoria;
- notificação interna;
- informação adequada ao cliente.

## 10. Encerramento

Campos mínimos:

- motivo;
- classificação;
- observação opcional;
- funcionário responsável;
- horário;
- status final.

Após encerramento:

- `mode=closed`;
- envio automático somente de mensagem final aprovada;
- novas mensagens do cliente podem abrir nova conversa conforme regra futura.

## 11. Mensagens

Tipos mínimos:

- `text`
- `image`
- `document`
- `audio`
- `video`
- `location`
- `system`
- `template`

Status:

- `pending`
- `sent`
- `delivered`
- `read`
- `failed`

## 12. Auditoria obrigatória

- criação de conversa;
- identificação;
- roteamento;
- entrada e saída de fila;
- alteração de prioridade;
- handoff;
- transferência;
- encerramento;
- reabertura;
- envio manual;
- falha crítica;
- acesso à timeline completa.

## 13. Realtime

Eventos mínimos:

- `conversation.created`
- `conversation.updated`
- `queue.entry.created`
- `queue.position.changed`
- `conversation.assigned`
- `message.created`
- `message.delivery.updated`
- `conversation.transferred`
- `conversation.closed`

## 14. Métricas

- tempo até identificação;
- tempo em fila;
- tempo até primeiro atendimento humano;
- duração média;
- abandono;
- transferências;
- conversas por funcionário;
- conversas por departamento;
- falhas de envio;
- volume por período.

## 15. Critérios de aceitação

- IA atua somente na triagem;
- CPF ou matrícula são solicitados;
- setor é identificado;
- posição é informada;
- handoff bloqueia IA imediatamente;
- conversa humana funciona em realtime;
- transferências são auditadas;
- encerramento é consistente;
- anexos são referenciados;
- eventos são idempotentes;
- permissões são por cargo;
- testes E2E críticos passam.
