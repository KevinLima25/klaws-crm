# Release 007.1 — Communication Implementation Guide

```yaml
release: 007.1
module: communication
type: implementation-pack
depends_on: release-007
status: ready_for_implementation
implementation_order:
  - database
  - backend
  - n8n
  - frontend
  - tests
```

## 1. Objetivo

Implementar a primeira vertical slice funcional do KLAWS CRM: o módulo de Comunicação.

Este pacote deve ser usado junto aos documentos do Release 007. Nenhuma decisão deste pacote substitui a arquitetura oficial. Em caso de conflito, interromper a implementação e reportar o conflito.

## 2. Estratégia de integração

1. Integrar este pacote na raiz do projeto.
2. Revisar conflitos de caminhos com a estrutura real.
3. Adaptar apenas imports e aliases já existentes.
4. Não alterar regras de domínio.
5. Implementar em cinco commits independentes:
   - banco;
   - backend;
   - n8n;
   - frontend;
   - testes e validação.
6. Executar validação após cada etapa.

## 3. Ordem obrigatória

### Etapa 1 — Banco

Aplicar a migration:

```text
supabase/migrations/202607230001_communication_core.sql
```

Validar:

- tabelas;
- constraints;
- índices;
- funções;
- RLS;
- grants;
- concorrência do assignment;
- idempotência das mensagens.

### Etapa 2 — Backend

Implementar:

- tipos;
- schemas;
- máquina de estados;
- casos de uso;
- repository Supabase;
- endpoints;
- eventos;
- logs;
- idempotência.

### Etapa 3 — n8n

Importar e completar os workflows-base:

- inbound WhatsApp;
- AI triage;
- outbound message;
- delivery status;
- attachment ingestion.

### Etapa 4 — Frontend

Implementar:

- página principal;
- filas;
- lista de conversas;
- painel de mensagens;
- composer;
- assumir;
- transferir;
- encerrar;
- realtime.

### Etapa 5 — Testes

Executar:

- unitários;
- integração;
- E2E;
- segurança;
- concorrência;
- idempotência.

## 4. Regras inegociáveis

- A IA atua somente na triagem.
- A IA não executa ações operacionais.
- O handoff humano altera `mode` para `human`.
- Nenhuma automação de IA pode responder quando `mode=human`.
- Uma conversa pode ter somente uma entrada ativa em fila.
- Uma conversa pode ter somente uma atribuição ativa.
- Arquivos pesados permanecem no Google Drive.
- Permissões permanecem exclusivamente por cargo.
- A timeline completa exige líder ou superior.
- Matrícula permanece o identificador operacional central e imutável.

## 5. Variáveis de ambiente previstas

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
WAHA_BASE_URL=
WAHA_API_KEY=
N8N_COMMUNICATION_SECRET=
GOOGLE_DRIVE_COMMUNICATION_FOLDER_ID=
OPENAI_API_KEY=
```

## 6. Critérios de parada

O DeepSeek deve interromper e reportar quando:

- a estrutura real do projeto impedir integração segura;
- houver tabela existente incompatível;
- houver convenção de autenticação não documentada;
- houver conflito entre Release 007 e arquitetura anterior;
- um endpoint depender de módulo inexistente;
- qualquer regra exigir suposição arquitetural.

## 7. Definition of Done

- migration aplicada com sucesso;
- backend compilando;
- endpoints protegidos;
- workflows importáveis;
- frontend funcional;
- realtime funcionando;
- nenhum envio duplicado;
- nenhum assignment duplicado;
- IA bloqueada após handoff;
- testes críticos verdes;
- documentação de status atualizada.
