# KNOWN ISSUES
**Documento:** DOC-0007
**Versão:** 1.0.0
**Status:** APPROVED
---

## ISSUES REGISTRADAS

### IS-001: WAHA SCAN_QR_CODE (HIGH)
**Tipo:** Bug
**Severidade:** HIGH
**Status:** OPEN
**RC:** RC-003 (Bloqueio de Pilot)

**Descrição:** A sessão do WhatsApp no container WAHA não foi autenticada. O QR code de autenticação não foi escaneado. Sem esta etapa, mensagens WhatsApp não são recebidas pelo sistema.

**Impacto:** Fluxo completo de WhatsApp bloqueado. O Master Router n8n não recebe mensagens do WAHA webhook. O sistema funciona apenas com chat web.

**Causa Raiz:** Processo manual não executado. O QR code precisa ser escaneado via WAHA Dashboard (http://localhost:3000) com as credenciais configuradas.

**Solução:** Acessar WAHA Dashboard, navegar até a sessão, escanear QR code com WhatsApp Web. Configuração única, persistente via volume `./waha/sessions/`.

**Workaround:** Nenhum. Sem autenticação WAHA, não há recebimento de mensagens WhatsApp.

---

### IS-002: Google Drive Integration Not Implemented (CRITICAL)
**Tipo:** Funcionalidade Ausente
**Severidade:** CRITICAL
**Status:** OPEN
**RC:** RC-002 (Não Aprovado)

**Descrição:** A interface `CustomerDocumentStorage` existe, mas a implementação `GoogleDriveCustomerDocumentStorage` em `src/modules/customer/infrastructure/google-drive-storage.ts` lança `NOT_IMPLEMENTED`. Documentos não são armazenados no Google Drive.

**Impacto:** Funcionalidade de storage de documentos depende exclusivamente do Supabase Storage. A nomenclatura `drive_file_id` é enganosa (refere-se a IDs do Supabase Storage, não Google Drive). Se houver requisito contratual de usar Google Drive, o sistema não atende.

**Causa Raiz:** Google Drive API requer OAuth 2.0 com redirect URI registrada no Google Cloud Console. Configuração não realizada.

**Solução:** Implementar Google Drive API ou oficializar Supabase Storage como solução definitiva, renomeando campos e removendo a classe `GoogleDriveCustomerDocumentStorage`.

**Workaround:** Atual: Supabase Storage. Sem impacto funcional imediato.

---

### IS-003: Google Calendar Integration Not Implemented (CRITICAL)
**Tipo:** Funcionalidade Ausente
**Severidade:** CRITICAL
**Status:** OPEN
**RC:** RC-002 (Não Aprovado)

**Descrição:** CalendarPort não implementado. A tabela `appointments` (migration 00014) substitui o Google Calendar. Google Calendar OAuth não configurado.

**Impacto:** Sem sincronização com Google Calendar. Agendamentos gerenciados apenas no banco de dados local. O `google_event_id` na tabela `appointments` é sempre null.

**Causa Raiz:** Google Calendar OAuth redirect URI não registrada no Google Cloud Console.

**Solução:** Implementar DbCalendarAdapter como solução canônica ou configurar Google Calendar OAuth e implementar CalendarPort.

**Workaround:** Atual: DbCalendarAdapter com tabela `appointments`. Funcional.

---

### IS-004: ngrok Webhook URL (MEDIUM)
**Tipo:** Configuração
**Severidade:** MEDIUM
**Status:** OPEN
**RC:** RC-003

**Descrição:** `N8N_WEBHOOK_URL` configurada com túnel ngrok (`https://thread-urologist-catching.ngrok-free.dev/`). A URL é temporária e pode expirar.

**Impacto:** Webhooks externos (WAHA) dependem de ngrok. Se o túnel cair ou a URL mudar, o recebimento de mensagens WhatsApp para de funcionar.

**Causa Raiz:** Ambiente de desenvolvimento local sem IP público ou domínio fixo.

**Solução:** Substituir ngrok por domínio real com SSL, ou configurar Cloudflare Tunnel, ou expor serviço atrás de reverse proxy com IP fixo.

**Workaround:** Reiniciar ngrok e atualizar N8N_WEBHOOK_URL no docker-compose.

---

### IS-005: CRM Runs in Dev Mode (HIGH)
**Tipo:** Configuração
**Severidade:** HIGH
**Status:** OPEN
**RC:** RC-003

**Descrição:** O container CRM executa `npm run dev` em produção, não `npm start` (production build).

**Impacto:** Performance degradada. Sem otimizações de produção (minificação, tree shaking, code splitting completo). Maior uso de memória e CPU. Hot reload ativo mesmo em ambiente conteinerizado.

**Causa Raiz:** Dockerfile ou entrypoint não configurado para production build. Container usa `next dev` para desenvolvimento interativo.

**Solução:** Dockerfile com `next build` e `next start` em produção. Usar `npm run dev` apenas em desenvolvimento.

**Workaround:** Nenhum. O CRM sempre roda em dev mode no container.

---

### IS-006: No Reverse Proxy (HIGH)
**Tipo:** Infraestrutura
**Severidade:** HIGH
**Status:** OPEN
**RC:** RC-003

**Descrição:** Todos os serviços (crm:3001, n8n:5678, ocr-service:3002, waha:3000) expõem portas diretamente no host. Não há reverse proxy (nginx, traefik) configurado.

**Impacto:** Sem terminacao SSL, sem roteamento por domínio, sem balanceamento de carga. Múltiplas portas abertas. Configuração de CORS mais complexa.

**Causa Raiz:** Não planejado para as sprints iniciais. Infraestrutura priorizou funcionalidade sobre segurança de rede.

**Solução:** Adicionar nginx ou traefik como reverse proxy com roteamento por subdomínio (crm.klaws.local, n8n.klaws.local, etc.) e SSL.

**Workaround:** Nenhum.

---

### IS-007: No Monitoring (HIGH)
**Tipo:** Infraestrutura
**Severidade:** HIGH
**Status:** OPEN
**RC:** RC-003

**Descrição:** Não há sistema de monitoramento (Prometheus, Grafana, Sentry, Datadog). Healthchecks básicos existem nos containers, mas não há alertas ou dashboards.

**Impacto:** Impossibilidade de detectar falhas proativamente. Problemas são descobertos apenas quando usuários reportam. Sem visibilidade de performance, erros, ou uso de recursos.

**Causa Raiz:** Não priorizado no cronograma. Monitoramento é pós-MVP.

**Solução:** Implementar Prometheus + Grafana para métricas de infraestrutura. Adicionar Sentry ou similar para rastreamento de erros no frontend e backend.

**Workaround:** Docker compose logs para debugging manual.

---

### IS-008: n8n HTTP Request Node Bug (MEDIUM)
**Tipo:** Bug de Terceiros
**Severidade:** MEDIUM
**Status:** WORKAROUND
**RC:** RC-002

**Descrição:** O nó HTTP Request (typeVersion 4.2) do n8n apresenta TypeError sistêmico em `HttpRequestV3.node.ts:849` quando `sendBody: true` combinado com POST/PUT.

**Impacto:** Workflows que usam HTTP Request node para POST falham. Workaround com Code node é funcional mas menos manutenível.

**Causa Raiz:** Bug upstream no n8n. Ocorre independentemente de URL ou payload.

**Solução:** Workaround com `this.helpers.httpRequest()` em Code node. Aguardar correção upstream para migrar de volta.

**Workaround:** Implementado: Code node substitui HTTP Request node.

---

### IS-009: n8n Webhook Registration After Restart (MEDIUM)
**Tipo:** Bug
**Severidade:** MEDIUM
**Status:** WORKAROUND
**RC:** RC-003

**Descrição:** n8n 2.30.7 não registra webhooks sem `webhookId` na inicialização. Após restart, o webhook `/webhook/crm-chat` retorna 404.

**Impacto:** Chat web e WhatsApp ficam offline até que o webhook seja reativado manualmente.

**Causa Raiz:** Bug no registro de rotas do Express no n8n.

**Solução:** Script `toggle_webhook.js` que deactivate/activate o workflow via API, forçando o re-registro.

**Workaround:** Executar `node toggle_webhook.js` após cada `docker compose restart n8n`.

---

### IS-010: Secrets Hardcoded in docker-compose.yml (HIGH)
**Tipo:** Segurança
**Severidade:** HIGH
**Status:** PARCIAL
**RC:** RC-003

**Descrição:** Chaves e senhas hardcoded ou referenciadas como variáveis sem proteção no docker-compose.yml. WAHA_API_KEY exposta.

**Impacto:** Se o repositório for comprometido, todas as chaves são expostas.

**Causa Raiz:** Configuração inicial focada em funcionalidade, não em segurança de secrets.

**Solução:** Mover todas as credenciais para Docker Secrets ou arquivo .env não versionado.

**Workaround:** Variáveis referenciadas via `${VARIAVEL}` no docker-compose.yml. Arquivo `.env` existe em `infrastructure/.env` (não versionado).
