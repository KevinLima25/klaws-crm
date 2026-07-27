# COMMUNICATION — N8N SPEC

## 1. Workflows

### WF-COM-001 — Inbound WhatsApp

Responsabilidade:

- receber webhook WAHA;
- validar payload;
- normalizar evento;
- chamar backend;
- responder rapidamente;
- registrar erro.

### WF-COM-002 — AI Triage

Responsabilidade:

- executar somente nos modos `ai_triage` e `queued`;
- solicitar CPF ou matrícula;
- solicitar setor;
- enviar posição;
- nunca consultar sistema operacional;
- parar quando `mode=human`.

### WF-COM-003 — Outbound Message

Responsabilidade:

- receber comando autenticado do backend;
- enviar via WAHA;
- devolver status;
- aplicar retry;
- atualizar falha.

### WF-COM-004 — Delivery Status

Responsabilidade:

- receber status WAHA;
- normalizar;
- atualizar backend;
- aplicar idempotência.

### WF-COM-005 — Attachment Ingestion

Responsabilidade:

- baixar anexo;
- validar;
- salvar no Google Drive;
- registrar metadados no backend;
- vincular à mensagem.

## 2. Regra de bloqueio da IA

Antes de cada resposta automática:

1. consultar estado atual;
2. confirmar `mode=ai_triage` ou regra explícita de fila;
3. se `mode=human`, encerrar workflow sem enviar mensagem.

## 3. Erros e retries

- retry exponencial;
- limite de tentativas;
- dead-letter lógico;
- alerta em falha definitiva;
- nunca duplicar mensagem;
- idempotência por evento.

## 4. Credenciais

- WAHA via credencial;
- backend interno via segredo;
- Google Drive via service account;
- IA via variável protegida;
- nenhum segredo em node hardcoded.

## 5. Nomeação

```text
KLAWS | COMM | 001 | Inbound WhatsApp
KLAWS | COMM | 002 | AI Triage
KLAWS | COMM | 003 | Outbound Message
KLAWS | COMM | 004 | Delivery Status
KLAWS | COMM | 005 | Attachment Ingestion
```
