# CHECKLISTS
**Documento:** DOC-0018
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. OBJETIVO

Consolidar todas as checklists operacionais do KLAWS CRM para garantir consistência e rastreabilidade nos processos de deploy, segurança, integração, banco de dados e Go Live.

## 2. PRE-DEPLOYMENT CHECKLIST

A ser executada antes de qualquer deploy em ambiente de homologação ou produção.

### 2.1 Código
- [ ] Branch target atualizada com main/master
- [ ] Código compila sem erros (`npm run build` ou `tsc --noEmit`)
- [ ] Lint passa (`npm run lint`)
- [ ] Nenhum arquivo .env.local ou infrastructure/.env no commit
- [ ] Changelog atualizado com as mudanças
- [ ] Commits seguem o template DOC-0015

### 2.2 Banco de Dados
- [ ] Migrações aplicadas no banco alvo
- [ ] Seed executado se necessário
- [ ] PostgREST schema recarregado
- [ ] Tabelas acessíveis via REST

### 2.3 Infraestrutura
- [ ] Docker compose build sem erros
- [ ] Containers healthy (healthcheck passando)
- [ ] Rede `klaws_inbra` bridge ativa
- [ ] Portas expostas corretas (3001, 5678, 3002, 3000)

### 2.4 Testes
- [ ] Testes unitários passam (`npm test`)
- [ ] Testes de homologação executados (28 testes)
- [ ] Nenhum FAIL ou BLOCKER não documentado

## 3. SECURITY CHECKLIST

### 3.1 Secrets e Credenciais
- [ ] Nenhum secret commitado no repositório
- [ ] .env.local no .gitignore (verificado)
- [ ] infrastructure/.env no .gitignore (verificado)
- [ ] Service role key usada apenas server-side
- [ ] Service role key rotacionada (se deploy produção)
- [ ] n8n API key rotacionada (se deploy produção)
- [ ] WAHA_API_KEY rotacionada (se deploy produção)

### 3.2 Autenticação e Autorização
- [ ] RLS ativo em todas as tabelas públicas
- [ ] Policies RLS testadas (anon vê array vazio)
- [ ] role_permissions mapeados corretamente (48 registros)
- [ ] Sessões expiram corretamente
- [ ] Refresh token funcional

### 3.3 Headers de Segurança
- [ ] Content-Security-Policy configurado
- [ ] X-Frame-Options: DENY
- [ ] X-Content-Type-Options: nosniff
- [ ] Strict-Transport-Security configurado (se SSL)
- [ ] Referrer-Policy configurado

### 3.4 Infraestrutura
- [ ] SSL/TLS configurado (produção)
- [ ] Firewall configurado
- [ ] Portas de debug fechadas
- [ ] Logs de acesso ativos

## 4. INTEGRATION VALIDATION CHECKLIST

### 4.1 Supabase
- [ ] PostgREST responde (porta 5432 ou HTTPS)
- [ ] CRUD funcional para todas as tabelas
- [ ] RLS filtrando corretamente
- [ ] Performance adequada (<100ms por query)

### 4.2 n8n
- [ ] Container healthy (healthz endpoint)
- [ ] Webhook `/webhook/test-simple` responde HTTP 200
- [ ] Webhook `/webhook/crm-chat` responde HTTP 200
- [ ] Webhook `/webhook/comprovante` responde HTTP 200
- [ ] Workflows ativos (mínimo 7)
- [ ] Webhooks registrados após restart

### 4.3 OCR Service
- [ ] Container healthy (/health)
- [ ] POST /ocr com imagem retorna HTTP 200
- [ ] POST /ocr sem imagem retorna HTTP 400
- [ ] Engine Tesseract funcional (output texto)

### 4.4 WAHA (WhatsApp API)
- [ ] Container healthy
- [ ] GET /health retorna HTTP 200
- [ ] API sessions funcional
- [ ] Sessão WhatsApp conectada (não SCAN_QR_CODE)

### 4.5 DrivePort (Documentos)
- [ ] Upload de arquivo funcional (POST /api/v1/documents)
- [ ] Download de arquivo funcional (GET /api/v1/documents/{id}/versions/{vid}/download)
- [ ] Delete de arquivo funcional
- [ ] Compartilhamento funcional (POST /api/v1/documents/{id}/shares)

### 4.6 CalendarPort (Agenda)
- [ ] Criação de evento funcional
- [ ] Leitura de eventos funcional
- [ ] Cancelamento de eventos funcional

## 5. DATABASE MIGRATION CHECKLIST

### 5.1 Pré-Migration
- [ ] Backup do banco atual realizado
- [ ] Nome do arquivo segue padrão NNNN_description.sql
- [ ] Migration é idempotente (`if not exists`, `on conflict do nothing`)
- [ ] RLS habilitado para novas tabelas
- [ ] Policies RLS definidas na migration

### 5.2 Durante Migration
- [ ] Executar dentro de transação (`begin; ... end;`)
- [ ] Verificar erros no log
- [ ] Recarregar schema PostgREST

### 5.3 Pós-Migration
- [ ] Tabelas criadas acessíveis via REST
- [ ] Dados seedados corretos (se aplicável)
- [ ] RLS policies aplicadas
- [ ] Performance não degradada
- [ ] Rollback possível (script de reversão disponível)

### 5.4 Migrations Aplicadas (16 + 1 seed)
| Migration | Status |
|-----------|--------|
| 00001_initial.sql | ✅ Aplicada |
| 00002_add_cargo_to_profiles.sql | ✅ Aplicada |
| 00003_add_comprovantes_agentes_config.sql | ✅ Aplicada |
| 00004_create_importacoes.sql | ✅ Aplicada |
| 00005_add_observacao_to_importacoes.sql | ✅ Aplicada |
| 00006_create_conciliacoes.sql | ✅ Aplicada |
| 00007_create_conciliacao_logs.sql | ✅ Aplicada |
| 00008_conciliacao_archecture_refactor.sql | ✅ Aplicada |
| 00009_create_rpc_get_conciliacao_status_counts.sql | ✅ Aplicada |
| 00010_communication_core.sql | ✅ Aplicada |
| 00011_customer_core.sql | ✅ Aplicada |
| 00012_employee_core.sql | ✅ Aplicada |
| 00013_documents_core.sql | ✅ Aplicada |
| 00014_scheduling_core.sql | ✅ Aplicada |
| 00015_reconciliation_core.sql | ✅ Aplicada |
| 00016_analytics_core.sql | ✅ Aplicada |
| 00017_seed_role_permissions.sql | ✅ Aplicada |

## 6. GO LIVE CHECKLIST (25 ITENS)

**Baseado em GO_LIVE_REPORT.md — 12 aprovados, 13 reprovados**

### 6.1 GOVERNANÇA E DOCUMENTAÇÃO
| # | Item | Status |
|---|------|--------|
| 1 | Arquitetura aprovada (Governance Charter v2.0.0) | ✅ APROVADO |
| 2 | Implementação concluída (Drive + Calendar) | ❌ REPROVADO |
| 3 | Auditoria aprovada (62% — 2 CRITICAL) | ⚠️ PARCIAL |
| 4 | Correções concluídas (3/10) | ⚠️ PARCIAL |
| 5 | Homologação aprovada (96.4%) | ✅ APROVADO |
| 6 | Piloto executado | ❌ REPROVADO |
| 7 | RC-004 documentado | ❌ REPROVADO |

### 6.2 INFRAESTRUTURA
| # | Item | Status |
|---|------|--------|
| 8 | Ambiente de produção configurado | ❌ REPROVADO |
| 9 | Docker compose de produção (docker-compose.prod.yml) | ❌ REPROVADO |
| 10 | Domínio configurado | ❌ REPROVADO |
| 11 | SSL válido | ❌ REPROVADO |
| 12 | DNS propagado | ❌ REPROVADO |
| 13 | Variáveis de ambiente (.env.production) | ❌ REPROVADO |
| 14 | Secrets configurados (service_role, n8n, WAHA) | ❌ REPROVADO |

### 6.3 BANCO DE DADOS
| # | Item | Status |
|---|------|--------|
| 15 | Migrações concluídas (16 + 1 seed) | ✅ APROVADO |
| 16 | Banco íntegro (59 tabelas) | ✅ APROVADO |
| 17 | RLS validada | ✅ APROVADO |
| 18 | Permissões validadas (48 role_permissions) | ✅ APROVADO |
| 19 | Backup validado | ⚠️ NÃO TESTADO |
| 20 | Restore validado | ⚠️ NÃO TESTADO |

### 6.4 SEGURANÇA
| # | Item | Status |
|---|------|--------|
| 21 | Service role key rotacionada | ❌ REPROVADO |
| 22 | n8n API key rotacionada | ❌ REPROVADO |
| 23 | Anon key RLS conforme design | ✅ APROVADO |

### 6.5 INTEGRAÇÕES
| # | Item | Status |
|---|------|--------|
| 24 | Google Drive operacional | ❌ REPROVADO (CRITICAL) |
| 25 | Google Calendar operacional | ❌ REPROVADO (CRITICAL) |
| 26 | WAHA operacional | ❌ REPROVADO (HIGH) |
| 27 | n8n webhooks operacionais | ✅ APROVADO |
| 28 | OCR operacional | ✅ APROVADO |

### 6.6 MONITORAMENTO E OBSERVABILIDADE
| # | Item | Status |
|---|------|--------|
| 29 | Logs agregados | ❌ REPROVADO |
| 30 | Monitoramento configurado (Prometheus/Grafana) | ❌ REPROVADO |
| 31 | Alertas configurados | ❌ REPROVADO |
| 32 | KPIs definidos e mensuráveis | ⚠️ Placeholder |
| 33 | Observabilidade ativa | ❌ REPROVADO |

### 6.7 RESILIÊNCIA
| # | Item | Status |
|---|------|--------|
| 34 | Rollback documentado | ❌ REPROVADO |
| 35 | Rollback testado | ❌ REPROVADO |
| 36 | Incident response documentado | ⚠️ Placeholder |

### 6.8 RESUMO
| Indicador | Valor |
|-----------|-------|
| Total de itens | 36 |
| Aprovados | 12 |
| Reprovados | 13 |
| Parciais / Pendentes | 11 |
| **Decisão final** | **GO LIVE REPROVADO** |
