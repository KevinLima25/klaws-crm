# CHECKLIST DE MANUTENÇÃO

**Documento ID:** DOC-0174
**Nome:** MAINTENANCE_CHECKLIST
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Checklists para manutenção preventiva e operacional do KLAWS CRM.

---

## CHECKLIST DIÁRIO

| # | Item | Responsável |
|---|------|-------------|
| 1 | Verificar health dos 4 containers | DevOps |
| 2 | Verificar logs de erro no CRM | DevOps |
| 3 | Verificar execuções com falha no n8n | DevOps |

## CHECKLIST SEMANAL

| # | Item | Responsável |
|---|------|-------------|
| 1 | Verificar espaço em disco dos volumes Docker | DevOps |
| 2 | Verificar sessão WAHA (conectada?) | Operações |
| 3 | Revisar logs de auditoria | Segurança |
| 4 | Verificar filas de comunicação | Suporte |

## CHECKLIST MENSAL

| # | Item | Responsável |
|---|------|-------------|
| 1 | Executar backup completo (backup_all.ps1) | DevOps |
| 2 | Validar restore a partir do backup | DevOps |
| 3 | Revisar performance Supabase (lentidão?) | Arquiteto |
| 4 | Verificar versões das imagens Docker | DevOps |
| 5 | Atualizar n8n (se disponível) | DevOps |

## CHECKLIST PRÉ-BACKUP

| # | Item |
|---|------|
| 1 | Notificar usuários sobre janela de backup |
| 2 | Verificar espaço em disco para o backup |
| 3 | Executar scripts/backup_database.ps1 |
| 4 | Executar scripts/backup_n8n_data.ps1 |
| 5 | Copiar infrastructure/.env e crm/.env.local |
| 6 | Verificar integridade do backup |
| 7 | Registrar data e tamanho do backup |

## CHECKLIST PÓS-RESTORE

| # | Item |
|---|------|
| 1 | Verificar health dos 4 containers |
| 2 | Testar login com usuário de teste |
| 3 | Verificar dados restaurados (SELECT count) |
| 4 | Testar webhook n8n (GET /webhook/test-simple) |
| 5 | Verificar OCR (GET /health) |
| 6 | Verificar WAHA (GET /health) |
| 7 | Registrar restore concluído |

## CHECKLIST DE MONITORAMENTO PÓS-RELEASE

| # | Item | Período |
|---|------|---------|
| 1 | Verificar logs de erro | 1h após release |
| 2 | Verificar performance (latência) | 1h após release |
| 3 | Verificar integrações (n8n, WAHA, OCR) | 2h após release |
| 4 | Verificar filas de comunicação | 4h após release |
| 5 | Coletar métricas de uso | 24h após release |

---

## REFERÊNCIAS

- scripts/backup_all.ps1
- scripts/restore_database.ps1
- docker-compose.yml

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
