# COMMUNICATION — FRONTEND SPEC

## 1. Rotas

```text
/communication
/communication/queues/[queueId]
/communication/conversations/[conversationId]
```

## 2. Layout

```mermaid
flowchart LR
    S[Sidebar de filas] --> L[Lista de conversas]
    L --> C[Painel da conversa]
    C --> D[Dados do cliente]
    C --> M[Mensagens]
    C --> A[Ações]
```

## 3. Componentes

- CommunicationShell
- QueueSidebar
- QueueBadge
- ConversationList
- ConversationListItem
- ConversationHeader
- CustomerIdentityCard
- MessageTimeline
- MessageBubble
- MessageComposer
- AttachmentButton
- AssignmentBanner
- QueuePositionIndicator
- TransferDialog
- CloseConversationDialog
- DeliveryStatusIcon
- RealtimeConnectionIndicator

## 4. Estados visuais

- carregando;
- fila vazia;
- conversa não selecionada;
- aguardando cliente;
- aguardando interno;
- atribuída;
- encerrada;
- falha de conexão;
- falha de envio;
- reconnecting.

## 5. Permissões visuais

- atendente: filas e conversas autorizadas;
- líder: prioridade, transferência ampliada e timeline completa;
- super admin: visão técnica;
- nunca criar exceções individuais.

## 6. Realtime

Atualizar:

- novas mensagens;
- novas conversas;
- posição;
- atribuição;
- transferência;
- encerramento;
- entrega.

## 7. Regra de handoff

Ao receber `conversation.assigned`:

- remover qualquer UI de IA;
- habilitar composer humano;
- exibir responsável;
- atualizar modo para humano;
- bloquear ações incompatíveis.

## 8. Acessibilidade

- navegação por teclado;
- foco previsível;
- labels;
- atalhos não exclusivos;
- status anunciados;
- contraste;
- mensagens não dependem apenas de cor.

## 9. E2E

- cliente entra em fila;
- atendente assume;
- IA para;
- mensagem humana é enviada;
- transferência funciona;
- encerramento funciona.
