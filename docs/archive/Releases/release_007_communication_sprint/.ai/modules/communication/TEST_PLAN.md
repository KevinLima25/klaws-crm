# COMMUNICATION — TEST PLAN

## 1. Unitários

- transições de estado;
- cálculo de posição;
- autorização por cargo;
- validação de CPF;
- validação de matrícula;
- bloqueio da IA;
- regras de transferência;
- regras de encerramento.

## 2. Integração

- criação de conversa;
- idempotência inbound;
- fila;
- assignment transacional;
- transfer;
- close;
- envio;
- status de entrega;
- anexos;
- RLS.

## 3. E2E

### Cenário 1 — Fluxo feliz

1. cliente envia mensagem;
2. IA solicita identificação;
3. cliente informa matrícula;
4. IA pergunta setor;
5. conversa entra em fila;
6. posição é informada;
7. funcionário assume;
8. IA para;
9. funcionário responde;
10. conversa é encerrada.

### Cenário 2 — Duplicidade

Webhook repetido não cria mensagem duplicada.

### Cenário 3 — Corrida de assignment

Dois funcionários tentam assumir. Apenas um vence.

### Cenário 4 — Transferência

Conversa sai da fila atual e entra na nova sem duplicidade.

### Cenário 5 — Falha WAHA

Mensagem falha, retry ocorre e status final é persistido.

### Cenário 6 — Segurança

Funcionário sem cargo não acessa conversa ou timeline completa.

## 4. Critério de aprovação

- 100% dos cenários críticos passam;
- nenhuma resposta de IA após handoff;
- nenhuma conversa ativa em duas filas;
- nenhuma atribuição ativa duplicada;
- nenhuma mensagem duplicada.
