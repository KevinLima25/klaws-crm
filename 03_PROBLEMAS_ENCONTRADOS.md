# 03_PROBLEMAS_ENCONTRADOS.md — CRM Chat (Simplified Webhook)

---

## 🔴 CRÍTICOS (Bloqueiam Produção Segura)

### P01 — Webhook Público Sem Autenticação
**Localização**: Nó `CRM Webhook v2` (webhook)  
**Evidência**: `responseMode: "lastNode"`, `path: "crm-chat"`, sem `options.webhookSecret` ou header validation  
**Impacto**: Qualquer um com acesso à porta 5678 pode injetar mensagens, gastar tokens Gemini, criar eventos no Google Calendar, ou fazer DoS  
**CVE Relacionado**: N/A — configuração insegura

---

### P02 — Fire-and-Esqueça para Agente Comprovante (Resultado Perdido)
**Localização**: Nó `Enviar para Agente Comprovante` (code → `httpRequest` POST `localhost:5678/webhook/comprovante`)  
**Evidência**: Código não aguarda resposta (`await this.helpers.httpRequest` mas não conecta output a nó downstream)  
**Impacto**: Usuário envia comprovante → recebe resposta genérica da IA (ou fallback) → **nunca vê o resultado do OCR** (valor, data, categoria)  
**Fluxo Quebrado**:  
```
Usuário → CRM Chat → HTTP POST → Agente Comprovante → (processa OCR + IA) → RESPOSTA PERDIDA
                                                              ↓
                                              Não volta para CRM Chat → Não volta para Frontend
```

---

### P03 — Duas Credenciais Gemini Para Mesmo Modelo
**Localização**: Nó `Google Gemini Chat Model` (credential `SHCrSearl3r2JwZp`) vs Agente_Agendamento (`5bzsBUQhnllc8BMq`)  
**Evidência**: `AUDITORIA_TECNICA_RESULTADOS.json` linha 132/140  
**Impacto**: 
- Custo duplo de gestão de chaves
- Rotação requer atualização em 2 lugares
- Dificulta auditoria de uso/quotas
- Possível divergência de versões de modelo

---

### P04 — Workflow Não Exportado / Versionado
**Localização**: Banco SQLite apenas (`workflow_entity.id = 'WFCRM001chat01'`)  
**Evidência**: `AUDITORIA_TECNICA_RESULTADOS.json` linha 48: `"versao_repositorio": "NAO exportado — apenas o WFCRM001comp01_ai.json existe no repo"`  
**Impacto**: 
- Disaster recovery impossível (restore manual via SQLite)
- Sem code review de mudanças
- Sem histórico de diffs
- CI/CD não valida

---

## 🟠 ALTOS (Risco Operacional Significativo)

### P05 — Roteamento de Mídia Confia em Campo Cliente (`_file_type`)
**Localização**: Nós `Router: Imagem?`, `Router: PDF?`, `Router: Audio?`, `Router: Video?`  
**Evidência**: Condições usam `{{ $json.body._file_type || $json.body.file_type || "text" }}`  
**Impacto**: 
- Frontend malicioso/bugado envia `_file_type: "image"` com PDF → roteia para OCR_PENDING (Imagem) → erro downstream
- WAHA pode enviar MIME real diferente do `_file_type` assumido
- **Não há validação de MIME real do binário** (`$binary[0].mimeType`)

---

### P06 — Planilhas (.xls/.xlsx/.csv) Não Têm Roteamento
**Localização**: Após `Router: Video?` → `DADOS` → `AI Agent`  
**Evidência**: Frontend `validateFile` bloqueia, mas n8n não valida  
**Impacto**: 
- Se bypass frontend (API direta, WAHA, curl) → planilha vai para IA texto
- IA tenta "agendar" com base em CSV → alucinação / erro
- OCR não processa (sem nó dedicado)

---

### P07 — `Detectar Comprovante` Não Lê `file_base64` JSON
**Localização**: Nó `Detectar Comprovante` (code)  
**Evidência**: Código só inspeciona `$binary` e `$json.body._file_name` — ignora `body.file_base64`, `body.file_name`, `body.file_type`  
**Impacto**: 
- Payloads JSON puros (sem multipart) com base64 → `eh_comprovante: false` → não encaminha para Agente Comprovante
- Frontend v2 pode enviar base64 direto

---

### P08 — Timeout de Execução Não Configurado
**Localização**: Webhook `CRM Webhook v2` + AI Agent + Google Calendar tools  
**Evidência**: `responseMode: "lastNode"`, sem `options.timeout` no webhook; AI Agent `continueOnFail: true`  
**Impacto**: 
- Gemini travado (rate limit, rede) → execução pendura indefinidamente
- Google Calendar OAuth expirado → tool call hang
- Frontend espera até timeout do load balancer / nginx (60-120s) → 504

---

### P09 — Self-Call Usa `localhost:5678` (Quebra em Cluster/K8s)
**Localização**: Nó `Enviar para Agente Comprovante` → `url: "http://localhost:5678/webhook/comprovante"`  
**Evidência**: Código hardcoded  
**Impacto**: 
- Em Docker Compose: funciona (network host / host.docker.internal)
- Em Kubernetes: **falha** — `localhost` é o pod do n8n, não o service
- Em n8n Cloud / multi-pod: race condition / porta errada

---

### P10 — `Detectar Comprovante` Não Extrai MIME Real do Binário Para Decisão
**Localização**: Mesmo nó P07  
**Evidência**: Usa `file_type` vindo do body (cliente) — não `$binary[0].mimeType`  
**Impacto**: Mesmo vetor de P05 — decisão de "é comprovante?" baseada em input não confiável

---

### P11 — Mensagens "PENDING" Hardcoded em PT-BR
**Localização**: Nós `OCR_PENDING (Imagem)`, `OCR_PENDING (PDF)`, `AUDIO_PENDING`, `VIDEO_PENDING`  
**Evidência**: Strings literais nos `assignments.value`  
**Impacto**: 
- Impossível i18n futuro
- Mudança de copy requer deploy n8n (não config)
- Inconsistente com fallback do `Format Response` (que menciona "limite de requisições da IA")

---

### P12 — Memória Compartilhada Por `user_id` (Contexto Vaza Entre Abas)
**Localização**: Nó `Simple Memory` → `sessionKey: "={{ $json.ID }}"` (onde `ID = $json.body.user_id`)  
**Evidência**: `sessionKey` igual para todas as conversas do mesmo usuário  
**Impacto**: 
- Usuário abre 2 abas (agendamento + comprovante) → histórico misturado
- IA "lembra" comprovante ao agendar → alucinação de contexto

---

### P13 — Prompt do AI Agent Tem 200+ Linhas Hardcoded no Workflow
**Localização**: Nó `AI Agent` → parâmetro `text` (system prompt)  
**Evidência**: JSON do workflow contém prompt completo inline  
**Impacto**: 
- Diff de PR ilegível (prompt muda → arquivo inteiro muda)
- Não versionável separadamente
- Não testável unitariamente
- Deploy n8n para mudar regra de negócio (almoço, limite diário, horários)

---

### P14 — Google Calendar ID Hardcoded Em 3 Nós
**Localização**: `VERIFICAR AGENDA`, `Criar Evento`, `Delete an event` → `calendar.value = "bcf86a98555aca85102397efdec3a8ee706c125c80979ddaab384b6488847029@group.calendar.google.com"`  
**Impacto**: 
- Mudança de calendar (novo setor, migração) = editar 3 nós + deploy
- Ambientes dev/staging/prod usam mesmo calendar → poluição

---

### P15 — `continueOnFail: true` no AI Agent Mascara Erros
**Localização**: Nó `AI Agent` → `"continueOnFail": true`  
**Evidência**: JSON linha `"continueOnFail": true`  
**Impacto**: 
- Falha de tool (Calendar OAuth expirado) → Agent continua → resposta genérica/fallback
- Sem alerta, sem log estruturado de erro
- Métricas de sucesso falsas (execução "sucesso" mas usuário recebe lixo)

---

## 🟡 MÉDIOS (Dívida Técnica / Qualidade)

### P16 — `responseMode=lastNode` Retorna HTML em Erro
**Localização**: Webhook config  
**Impacto**: Frontend recebe `<html>Error</html>` em vez de JSON `{error: "...", code: "..."}` → quebra parsing, UX ruim

---

### P17 — Nomes de Nós Misturam PT-BR e EN Inconsistentemente
**Exemplos**: 
- `Salvar no Buffer` (PT) | `Detectar Comprovante` (PT) | `Router: Imagem?` (EN) | `AI Agent` (EN) | `Simple Memory` (EN) | `Format Response` (EN) | `VERIFICAR AGENDA` (PT) | `Criar Evento` (PT) | `Delete an event in Google Calendar` (EN)
**Impacto**: 
- Busca no editor n8n falha
- Documentação inconsistente
- Onboarding confuso

---

### P18 — `Format Response` Retorna Apenas `text` (Sem Metadados)
**Localização**: Nó `Format Response`  
**Evidência**: `assignments: [{ name: "text", value: "={{ $json.output || $json.text || fallback }}"}]`  
**Impacto**: 
- Frontend não sabe se resposta veio de IA, fallback, OCR, Calendar
- Não pode renderizar chips "Agendamento confirmado", "Comprovante processado", "Erro de OCR"
- Analytics cego

---

### P19 — Fallback de IA Menciona "Limite de Requisições" Mas Não Verifica Rate Limit Real
**Localização**: `Format Response` → fallback string  
**Evidência**: `"No momento o assistente esta temporariamente indisponivel devido ao limite de requisicoes da IA."`  
**Impacto**: 
- Mensagem enganosa se erro for OAuth Calendar, timeout, bug de prompt
- Usuário acha que é quota Gemini quando pode ser bug

---

### P20 — Ausência de `Respond to Webhook` Nos Caminhos de Erro dos IFs
**Localização**: `OCR_PENDING (Imagem)`, `OCR_PENDING (PDF)`, `AUDIO_PENDING`, `VIDEO_PENDING` — todos terminam em `Set` sem resposta webhook explícita  
**Impacto**: 
- `responseMode=lastNode` pega o `Set` → retorna `{text: "Recebi sua imagem..."}` — **OK visualmente**
- Mas se houver erro ANTES (ex: `Detectar Comprovante` lança exceção) → n8n retorna HTML de erro

---

### P21 — `GEMINI_API_KEY` Injetada Via Docker Compose (Requer Restart Para Rotacionar)
**Localização**: Credential `googlePalmApi` → usa env var do container  
**Evidência**: `AUDITORIA_TECNICA_RESULTADOS.json` linha 41: `"env_utilizadas": ["GEMINI_API_KEY (docker-compose)"]`  
**Impacto**: 
- Rotação de chave = `docker-compose down/up` → downtime
- n8n Credentials API permite update sem restart — não aproveitado

---

## 🟢 BAIXOS (Melhorias / Padronização)

### P22 — Nó `Salvar no Buffer` Não Faz Nada Útil (Pass-through)
**Evidência**: Código retorna `$input.all()` sem transformação; variáveis extraídas não usadas downstream  
**Impacto**: Nó inútil — polui fluxo visual

---

### P23 — `DADOS` (Set) Duplica `ID` e `NAME` Com Mesmo Valor
**Evidência**: `ID = $json.body.user_id`, `NAME = $json.body.user_id`  
**Impacto**: Confusão semântica — `NAME` deveria ser nome real (do contato/perfil)

---

### P24 — Conexão `Simple Memory` → `AI Agent` Via `ai_memory` Não Visível No Grafo Principal
**Evidência**: Conexão aparece apenas em `connections.Simple Memory.ai_memory`  
**Impacto**: Debug visual difícil — não vê que Agent tem memória anexada

---

### P25 — Falta Validação de `user_id` Obrigatório No Webhook
**Evidência**: Nenhum nó valida presença de `body.user_id` antes de usar em `DADOS`, `Simple Memory`, `Enviar para Agente Comprovante`  
**Impacto**: Payload sem `user_id` → `ID: undefined` → memória chave `undefined` → vazamento cross-user

---

## 📋 RESUMO POR CATEGORIA

| Severidade | Quantidade | Exemplos |
|------------|------------|----------|
| 🔴 Crítico | 4 | Sem auth, resultado perdido, credencial duplicada, sem versionamento |
| 🟠 Alto | 6 | Roteamento client-trusted, planilhas, base64, timeout, localhost, MIME |
| 🟡 Médio | 7 | HTML errors, nomes, resposta pobre, fallback mentiroso, webhook errors, key rotation, |
| 🟢 Baixo | 5 | Nó inútil, duplicação, memória invisível, validação missing |

---

## 🔗 RASTREABILIDADE PARA RECOMENDAÇÕES

| Problema | Recomendação(s) |
|----------|-----------------|
| P01 | R01 (auth), R08 (timeout), R16 (error response) |
| P02 | R02 (Opção A/B/C) |
| P03 | R04 (unificar credencial) |
| P04 | R03 (exportar) |
| P05 | R05 (validar MIME real) |
| P06 | R06 (router planilha) |
| P07 | R09 (ler base64) |
| P08 | R08 (timeout), R10 (error handling) |
| P09 | R07 (DNS interno) |
| P10 | R05 (mesma correção) |
| P11 | R15 (config externalizada) |
| P12 | R13 (sessionKey composto) |
| P13 | R11 (prompt externalizado) |
| P14 | R12 (env var calendar) |
| P15 | R10 (continueOnFail false + observabilidade) |
| P16 | R08 (responseNode), R16 (Respond to Webhook) |
| P17 | R18 (padronizar PT-BR) |
| P18 | R14 (enriquecer resposta) |
| P19 | R10 (error classification), R14 (metadata) |
| P20 | R16 (Respond to Webhook explícito) |
| P21 | R17 (Credential API rotation) |
| P22 | Remover nó |
| P23 | Corrigir `NAME` para vir do perfil |
| P24 | Documentar / usar `ai_memory` visual |
| P25 | R01 (validar input cedo) |

---

## 🛑 CRITÉRIO DE PARADA DA AUDITORIA

> **Auditoria do CRM Chat (Simplified Webhook) CONCLUÍDA.**
> 
> Não abrir outros workflows. Aguardar autorização humana para Fase 2 (próximo workflow alvo).