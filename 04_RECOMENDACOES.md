# 04_RECOMENDACOES.md — CRM Chat (Simplified Webhook)

---

## 🎯 PRIORIDADE 0 — BLOQUEIROS DE PRODUÇÃO (Fazer **AGORA**)

### R01 — Autenticar Webhook `/crm-chat`
**Problema**: P01 — Endpoint público sem auth
**Ação**:
1. Adicionar header `X-Webhook-Secret` validado no nó `Salvar no Buffer` (code node inicial)
2. Secret compartilhado via n8n Credentials (tipo `Header Auth`) ou variável de ambiente
3. Frontend (React) e WAHA Webhook devem enviar o header
4. Rejeitar com HTTP 401 se inválido/ausente — **antes** de qualquer processamento

```javascript
// No nó "Salvar no Buffer" (primeiro code node após webhook)
const secret = $env.CRM_WEBHOOK_SECRET || "changeme";
const provided = $request.headers["x-webhook-secret"] || $request.headers["x-webhook-secret"];
if (provided !== secret) {
  throw new Error("UNAUTHORIZED"); // n8n retorna 401/500 — adicionar Respond to Webhook para 401 limpo
}
return $input.all();
```

### R02 — Corrigir Fluxo Assíncrono de Comprovante
**Problema**: P02 — Fire-and-forget para `/webhook/comprovante` não retorna resultado ao usuário
**Opção A (Recomendada) — Síncrono com `Execute Workflow`**:
1. Substituir `Enviar para Agente Comprovante` (HTTP Request) por nó **Execute Workflow**
2. Target: `WFCRM001comp01` (Agente Comprovante)
3. Mode: `Wait for Completion`
4. Output do Execute Workflow → conectar a `Format Response` (ou novo Set) para devolver `ocr_texto`, `category`, `confidence`

**Opção B — Polling / WebSocket**:
1. Webhook inicia OCR → retorna `task_id` + `status: "processing"`
2. Frontend faz polling em `/api/ocr/status/:task_id` (novo endpoint no CRM backend)
3. Backend consulta Supabase `chat_messages.ocr_status` / tabela de jobs

**Opção C — Callback (Webhook de Resposta)**:
1. Agente Comprovante, ao terminar, chama `POST /webhook/crm-chat/callback` com `user_id` + resultado
2. CRM Chat precisa de nó `Webhook` extra para receber callback e empurrar para frontend via SSE/WebSocket
4. **Mais complexo** — requer infra de push no frontend

### R03 — Exportar Workflow para Repositório
**Problema**: P04 — Só existe no SQLite
**Ação**:
1. n8n UI → Workflows → CRM Chat (Simplified Webhook) → Export → `WFCRM001chat01.json`
2. Commit em `n8n/workflows/communication/`
3. Adicionar ao `.gitignore` apenas credenciais (IDs), não o JSON
4. Configurar CI para validar JSON (schema n8n) em PR

### R04 — Unificar Credencial Gemini
**Problema**: P03 — Duas chaves API para mesmo modelo
**Ação**:
1. Escolher uma credencial canônica (ex: `5bzsBUQhnllc8BMq` usada no Agente_Agendamento)
2. Atualizar nó `Google Gemini Chat Model` no CRM Chat para usar a mesma
3. Remover credencial órfã `SHCrSearl3r2JwZp` se não usada em mais nada
4. Documentar no `SESSÃO_ESTADO.md` e `CREDENTIALS_INVENTORY.md`

---

## 🎯 PRIORIDADE 1 — ALTA (Próxima Sprint)

### R05 — Validar MIME Type Real do Binário no Roteamento
**Problema**: P05 — Roteamento confia em `_file_type` do cliente
**Ação**: No nó `Salvar no Buffer` ou `Detectar Comprovante`, extrair MIME real:
```javascript
const binKeys = Object.keys($binary || {});
let realMime = null;
let realName = null;
if (binKeys.length > 0) {
  const bin = $binary[binKeys[0]];
  realMime = bin.mimeType;
  realName = bin.fileName;
}
// Usar realMime/realName para decisões downstream (Set nodes ou IF conditions)
```

### R06 — Adicionar Roteamento para Planilhas
**Problema**: P06 — `.xls/.xlsx/.csv` caem no texto
**Ação**:
1. Adicionar nó `Router: Planilha?` após `Router: Video?`
2. Condição: MIME `application/vnd.ms-excel`, `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, `text/csv` OU extensão `.xls/.xlsx/.csv`
3. True → `SPREADSHEET_PENDING` (Set node) ou futuro `Enviar para Agente Planilha`
4. False → `DADOS` (texto)

### R07 — Substituir `localhost:5678` por DNS Interno / Service Name
**Problema**: P09 — Self-call quebra em K8s/cluster
**Ação**:
```javascript
// Em "Enviar para Agente Comprovante"
const n8nHost = $env.N8N_INTERNAL_HOST || "n8n"; // Docker Compose service name
const url = `http://${n8nHost}:5678/webhook/comprovante`;
```
- Definir `N8N_INTERNAL_HOST=n8n` no `docker-compose.yml` (service name)
- Em K8s: `n8n.namespace.svc.cluster.local`

### R08 — Adicionar Timeout Global no Webhook
**Problema**: P08 — Execução pode travar indefinidamente
**Ação**:
- n8n não tem `responseTimeout` nativo no webhook node
- **Workaround**: Wrapper HTTP no frontend (timeout 30s) + `respondToWebhook` em caminho de erro
- **Melhor**: Migrar para `responseMode=responseNode` + nó `Respond to Webhook` com `options.timeout` (n8n 1.0+)

### R09 — Tratar `file_base64` no `Detectar Comprovante`
**Problema**: P10 — JSON base64 sem filename/MIME não detecta
**Ação**: No code node `Detectar Comprovante`:
```javascript
// Se não há binary mas há body.file_base64
if (!binKeys.length && body.file_base64) {
  file_name = body.file_name || body._file_name || "arquivo";
  file_type = body.file_type || body._file_type || "application/octet-stream";
  // inferir MIME da extensão se não veio
}
```

### R10 — Remover `continueOnFail: true` do AI Agent / Adicionar Observabilidade
**Problema**: P15 — Falhas silenciosas
**Ação**:
1. `continueOnFail: false` (padrão)
2. Adicionar nó `Error Trigger` workflow separado → alerta (Slack/email/Logtail)
3. Ou: `continueOnFail: true` + nó `Set` logo após AI Agent capturando `$execution.error` → log estruturado + resposta amigável

---

## 🎯 PRIORIDADE 2 — MÉDIA (Backlog Planejado)

### R11 — Externalizar Prompt do AI Agent para Arquivo/Config
**Problema**: P13 — Prompt de 200 linhas hardcoded no workflow
**Ação**:
1. Criar `prompts/agente_agendamento_v1.md` no repositório
2. Carregar via nó `Read Binary File` (se self-hosted) ou variável de ambiente `$env.AGENT_PROMPT`
3. Ou: mover regras para **Function Tool** (TypeScript) que o Agent chama — versionável, testável

### R12 — Parametrizar Google Calendar ID
**Problema**: P14 — Calendar ID hardcoded
**Ação**:
- Usar `$env.GOOGLE_CALENDAR_ID` nos 3 Calendar Tool nodes
- Definir por ambiente no docker-compose / K8s ConfigMap

### R13 — Isolar Memória por Sessão (Não Só user_id)
**Problema**: P12 — `sessionKey = $json.ID` mistura conversas
**Ação**:
- `sessionKey = {{ $json.ID + "-" + $json.conversationId || "default" }}`
- Frontend deve gerar `conversationId` (UUID) por aba/sessão e enviar no webhook

### R14 — Enriquecer Resposta do `Format Response`
**Problema**: P19 — Só retorna `text`
**Ação**: Set node retornar:
```json
{
  "text": "...",
  "category": "agendamento|consulta|comprovante|erro|fallback",
  "confidence": 0.95,
  "tools_used": ["VERIFICAR AGENDA", "Criar Evento"],
  "calendar_event_id": "evt_abc123",
  "ocr_status": "success|pending|failed",
  "ocr_text": "...",
  "metadata": {}
}
```

### R15 — Internacionalizar / Configurar Mensagens "PENDING"
**Problema**: P11 — Strings hardcoded em PT-BR
**Ação**:
- Mover para `$env.PENDING_MESSAGES_JSON` ou arquivo de config
- Ex: `{"image": "Recebemos sua imagem. OCR em breve.", "pdf": "..."}`

### R16 — Adicionar `Respond to Webhook` Explícito para Erros
**Problema**: P20 — Erros retornam HTML do n8n
**Ação**:
- Conectar `Error Trigger` workflow OU adicionar `Respond to Webhook` nos caminhos de falha dos IFs críticos
- Body: `{ "error": "VALIDATION_ERROR", "message": "Arquivo inválido", "code": "INVALID_FILE_TYPE" }`

### R17 — Migrar `GEMINI_API_KEY` para n8n Credential Rotation
**Problema**: P21 — Restart necessário para trocar chave
**Ação**:
- n8n 1.0+ suporta atualização de credenciais via API sem restart
- Documentar procedimento de rotação no `RUNBOOK.md`

---

## 🎯 PRIORIDADE 3 — BAIXA / REFINAMENTO

### R18 — Padronizar Nomenclatura de Nós (PT-BR ou EN)
**Problema**: P18 — Mistura inconsistente
**Recomendação**: **Português** (time fala PT) — ex: `Salvar no Buffer`, `Detectar Comprovante`, `Roteador: Imagem?`, `Formatar Resposta`

### R19 — Documentar Contrato de Entrada/Saída (OpenAPI/JSON Schema)
**Ação**: Criar `docs/api/crm-chat-webhook.md` com:
- `POST /webhook/crm-chat` — request/response schemas
- Códigos de erro, timeouts, exemplos

### R20 — Adicionar Testes de Contrato (Contract Tests)
**Ação**: Script pytest/jest que:
1. Sobe n8n test instance (docker-compose.test.yml)
2. Importa workflow JSON
3. Dispara payloads canônicos (texto, imagem, pdf, comprovante, áudio, planilha)
4. Valida schema de resposta + roteamento esperado

### R21 — Avaliar Migração para `responseMode=responseNode`
**Contexto**: n8n 1.0+ recomenda `responseNode` sobre `lastNode`
**Benefícios**: Controle explícito de status code, headers, body; timeout configurável; melhor DX

---

## 📦 RESUMO DE ENTREGÁVEIS POR PRIORIDADE

| Prioridade | Itens | Estimativa | Responsável Sugerido |
|------------|-------|------------|----------------------|
| **P0** | R01, R02, R03, R04 | 1-2 dias | Tech Lead + DevOps |
| **P1** | R05, R06, R07, R08, R09, R10 | 3-5 dias | Backend n8n |
| **P2** | R11, R12, R13, R14, R15, R16, R17 | 1-2 sprints | Backend + Frontend |
| **P3** | R18, R19, R20, R21 | Contínuo | Team |

---

## 🔗 DEPENDÊNCIAS CRUZADAS

| Recomendação | Dependência Externa |
|--------------|---------------------|
| R02 (Opção A) | Workflow `WFCRM001comp01` deve estar **importado e ativo** no mesmo n8n |
| R07 | `docker-compose.yml` ou K8s manifests devem expor service `n8n` |
| R13 | Frontend React precisa enviar `conversationId` no payload |
| R14 | Frontend precisa consumir novos campos da resposta |
| R16 | n8n versão ≥ 1.0 para `Respond to Webhook` robusto |

---

## ✅ CHECKLIST DE VALIDAÇÃO PÓS-IMPLEMENTAÇÃO

- [ ] `curl -X POST /webhook/crm-chat -H "X-Webhook-Secret: xxx" -d '{}'` → 200/401 correto
- [ ] Envio comprovante (PDF) → resposta contém `ocr_text`, `category: "comprovante_pix"`
- [ ] `git ls-files n8n/workflows/` contém `WFCRM001chat01.json`
- [ ] `grep -r "SHCrSearl3r2JwZp" n8n/` → 0 ocorrências
- [ ] Envio `.xlsx` → roteia para `SPREADSHEET_PENDING` (não para IA texto)
- [ ] `docker exec n8n curl http://n8n:5678/webhook/comprovante` → 200 (self-call interno)
- [ ] Webhook com payload inválido → JSON `{error: "...", code: "..."}` (não HTML)
- [ ] Duas abas do mesmo usuário → contextos de memória isolados
- [ ] Troca `GEMINI_API_KEY` via n8n Credentials API → sem restart