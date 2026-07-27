# COMMUNICATION — BACKEND SPEC

## 1. Casos de uso

- ReceiveInboundMessage
- IdentifyCustomer
- RouteConversation
- EnqueueConversation
- GetQueuePosition
- AssignConversation
- SendHumanMessage
- TransferConversation
- CloseConversation
- UpdateDeliveryStatus
- AttachDocument
- ListDepartmentQueues
- ListQueueConversations
- GetConversationTimeline

## 2. Endpoints

```text
POST   /api/v1/internal/communication/inbound
POST   /api/v1/communication/conversations/:id/identify
POST   /api/v1/communication/conversations/:id/route
POST   /api/v1/communication/conversations/:id/enqueue
GET    /api/v1/communication/conversations/:id/queue-position
POST   /api/v1/communication/conversations/:id/assign
POST   /api/v1/communication/conversations/:id/messages
POST   /api/v1/communication/conversations/:id/transfer
POST   /api/v1/communication/conversations/:id/close
GET    /api/v1/communication/conversations/:id
GET    /api/v1/communication/conversations/:id/messages
GET    /api/v1/communication/queues
GET    /api/v1/communication/queues/:id/conversations
```

## 3. Evento inbound normalizado

```json
{
  "eventId": "external_event_id",
  "channel": "whatsapp",
  "contact": {
    "externalId": "5511999999999@c.us",
    "phone": "+5511999999999",
    "displayName": "Cliente"
  },
  "message": {
    "providerMessageId": "provider_id",
    "type": "text",
    "text": "Olá",
    "timestamp": "2026-07-23T18:00:00Z"
  }
}
```

## 4. Regras de idempotência

- inbound por `eventId`;
- mensagem por `providerMessageId`;
- atribuição por chave de operação;
- transferência por chave de operação;
- fechamento por chave de operação.

## 5. Autorização

- leitura conforme departamento e cargo;
- assumir conversa exige cargo operacional autorizado;
- transferir exige responsável atual ou líder;
- prioridade manual exige líder;
- timeline completa exige líder ou superior;
- endpoints internos exigem autenticação máquina a máquina.

## 6. Erros de domínio

- `CONVERSATION_NOT_FOUND`
- `CONVERSATION_NOT_ASSIGNABLE`
- `CONVERSATION_ALREADY_ASSIGNED`
- `QUEUE_NOT_FOUND`
- `QUEUE_INACTIVE`
- `EMPLOYEE_NOT_AUTHORIZED`
- `AI_HANDOFF_LOCKED`
- `INVALID_STATE_TRANSITION`
- `MESSAGE_DUPLICATE`
- `TRANSFER_NOT_ALLOWED`
- `CONVERSATION_ALREADY_CLOSED`

## 7. Eventos de domínio

- ConversationCreated
- CustomerIdentified
- ConversationRouted
- ConversationQueued
- ConversationAssigned
- HumanModeActivated
- MessageReceived
- MessageSent
- DeliveryStatusChanged
- ConversationTransferred
- ConversationClosed

## 8. Transações

Assign, transfer e close devem ser atômicos.

## 9. Logs

Todo endpoint deve registrar `requestId`, ator, conversa, ação, duração e resultado.
