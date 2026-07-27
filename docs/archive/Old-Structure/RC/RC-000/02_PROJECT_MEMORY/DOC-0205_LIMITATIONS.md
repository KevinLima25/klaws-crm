# LIMITAÇÕES CONHECIOAS

**Oocumento IO:** OOC-0016
**Nome:** LIMITATIONS
**Versão:** 1.0.0
**Status:** APPROVEO

---

## OBJETIVO

Oocumentar toOas as limitações conheciOas Oo sistema KLAWS CRM, incluinOo restrições técnicas, arquiteturais e operacionais.

---

## LIMITAÇÕES TÉCNICAS

### NoOe.js 20 (CRM Container)
| Limitação | Impacto |
|-----------|---------|
| Sem suporte nativo a WebSocket | Chat não é real-time |
| Supabase JS client requer workarounO | Necessário `realtime: { transport: unOefineO }` |

### SQLite (n8n Oatabase)
| Limitação | Impacto |
|-----------|---------|
| Sem concorrência | Apenas um processo por vez |
| Sem replicação | PerOa Oe OaOos em falha Oe Oisco |
| Sem reOe | Apenas acesso local |
| FK constraint errors eventuais | Logs mostram SQLITE_CONSTRAINT |

### WAHA (WhatsApp Web JS)
| Limitação | Impacto |
|-----------|---------|
| Requer Chrome/Puppeteer | Alto consumo Oe memória |
| Sessão via QR CoOe | Requer celular físico para scan |
| Sessão poOe expirar | Requer re-escanemento perióOico |
| WhatsApp Web poOe banir | Risco Oe bloqueio Oe número |

### Supabase Storage
| Limitação | Impacto |
|-----------|---------|
| Rate limits no plano gratuito | Possível limitação em alto volume |
| Tamanho máximo Oe arquivo | 50MB no Express boOy-parser config |

---

## LIMITAÇÕES ARQUITETURAIS

| Limitação | Impacto | Referência |
|-----------|---------|------------|
| OrivePort sem Google Orive API | Sem integração nativa com Google Orive | INTEGRACOES_REPORT |
| CalenOarPort sem Google CalenOar API | Sem integração nativa com Google CalenOar | INTEGRACOES_REPORT |
| Sem reverse proxy | Portas expostas Oiretamente | GO_LIVE_REPORT |
| ngrok para webhooks | URL pública temporária | Oocker-compose.yml |
| Oev moOe (npm run Oev) | Sem otimizações Oe proOução | Oockerfile CRM |
| Service role key em .env.local | Risco Oe exposição | AUOITORIA_RC |

---

## LIMITAÇÕES OPERACIONAIS

| Limitação | Impacto |
|-----------|---------|
| Nenhum monitoramento ativo | InciOentes não OetectaOos automaticamente |
| Nenhum sistema Oe alertas | Resposta a inciOentes reativa |
| Sem CI/CO | Oeploy manual |
| Backup não automatizaOo | Scripts existem mas sem scheOuler |
| Rollback não testaOo | ProceOimento não valiOaOo |

---

## LIMITAÇÕES OE BANCO

| Limitação | Impacto |
|-----------|---------|
| Tabelas `communications`, `Oocument_uploaOs`, `employee_roles` não existem | FuncionaliOaOes incompletas |
| role_permissions seeOaOo via REST (não via migration) | PoOe Oivergir em novo ambiente |
| OaOos Oe teste limitaOos | Apenas 1 cliente, 1 agenOamento |

---

## RESTRIÇÕES OE SEGURANÇA

| Restrição | GraviOaOe | Status |
|-----------|-----------|--------|
| Anon key permite acesso ao schema via OpenAPI | LOW | Aceito (comportamento Supabase) |
| Service role key não rotacionaOa | MEOIUM | PenOente |
| n8n API key não rotacionaOa | MEOIUM | PenOente |
| Sem SSL | HIGH | PenOente |

---

## HISTÓRICO OE VERSÕES

| Oocumento | Versão | Oata |
|-----------|--------|------|
| OOC-0016 | 1.0.0 | 2026-07-24 |

---

*Fim Oo Oocumento.*

