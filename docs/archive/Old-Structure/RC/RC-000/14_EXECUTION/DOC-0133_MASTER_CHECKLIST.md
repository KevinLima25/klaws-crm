# CHECKLIST MESTRE DE EXECUÇÃO

**Documento ID:** DOC-0133
**Nome:** MASTER_CHECKLIST
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Consolidar o checklist mestre de execução do KLAWS CRM, cobrindo todas as fases do projeto.

---

## SETUP DO AMBIENTE

| # | Item | Responsável | Status |
|---|------|-------------|--------|
| 1 | Docker Desktop instalado | DevOps | ✅ |
| 2 | Repositório clonado | DevOps | ✅ |
| 3 | .env.local configurado | DevOps | ✅ |
| 4 | infrastructure/.env configurado | DevOps | ✅ |
| 5 | docker compose up -d | DevOps | ✅ |
| 6 | CRM health (HTTP 200) | DevOps | ✅ |
| 7 | n8n health (HTTP 200) | DevOps | ✅ |
| 8 | OCR health (HTTP 200) | DevOps | ✅ |
| 9 | WAHA health (HTTP 200) | DevOps | ✅ |

## MIGRAÇÕES

| # | Migration | Status |
|---|-----------|--------|
| 1 | 00001_initial.sql | ✅ |
| 2 | 00002_add_cargo_to_profiles.sql | ✅ |
| 3 | 00003_add_comprovantes_agentes_config.sql | ✅ |
| 4 | 00004_create_importacoes.sql | ✅ |
| 5 | 00005_add_observacao_to_importacoes.sql | ✅ |
| 6 | 00006_create_conciliacoes.sql | ✅ |
| 7 | 00007_create_conciliacao_logs.sql | ✅ |
| 8 | 00008_conciliacao_archecture_refactor.sql | ✅ |
| 9 | 00009_create_rpc_get_conciliacao_status_counts.sql | ✅ |
| 10 | 00010_communication_core.sql | ✅ |
| 11 | 00011_customer_core.sql | ✅ |
| 12 | 00012_employee_core.sql | ✅ |
| 13 | 00013_documents_core.sql | ✅ |
| 14 | 00014_scheduling_core.sql | ✅ |
| 15 | 00015_reconciliation_core.sql | ✅ |
| 16 | 00016_analytics_core.sql | ✅ |
| 17 | 00017_seed_role_permissions.sql | ✅ |

## RC-000 (GOVERNANÇA)

| # | Item | Status |
|---|------|--------|
| 1 | INDEX.md | ✅ |
| 2 | Governance Charter | ✅ |
| 3 | Architecture Baseline | ✅ |
| 4 | Business Rules (10 docs) | ✅ |
| 5 | Technical Rules (10 docs) | ✅ |
| 6 | Decisions/ADRs (10 docs) | ✅ |
| 7 | Known Issues (15) | ✅ |
| 8 | Conventions (10 docs) | ✅ |
| 9 | Coding Standards (10 docs) | ✅ |
| 10 | Database (10 docs) | ✅ |

## RC-001 (UAT)

| # | Caso | Resultado |
|---|------|-----------|
| 1 | UAT-001: Login | ✅ Aprovado |
| 2 | UAT-002: Agenda | ✅ Aprovado |
| 3 | UAT-003: OCR | ✅ Aprovado |
| 4 | UAT-004: Financeiro | ✅ Aprovado |
| 5 | UAT-005: RBAC | ✅ Aprovado |

## RC-002 (INTEGRAÇÕES)

| # | Integração | Resultado |
|---|-----------|-----------|
| 1 | Supabase CRUD/RLS | ✅ |
| 2 | Google Drive | ⚠️ Parcial |
| 3 | Google Calendar | ⚠️ Parcial |
| 4 | n8n Webhooks | ✅ |
| 5 | WAHA | ⚠️ Parcial |
| 6 | OCR | ✅ |

## CORREÇÕES

| # | Item | Status |
|---|------|--------|
| 1 | role_permissions seed (48) | ✅ |
| 2 | Agente_Agendamento ativo | ✅ |
| 3 | SupabaseStorageDrive | ✅ |
| 4 | DbCalendarAdapter | ✅ |
| 5 | Download endpoint corrigido | ✅ |
| 6 | WAHA QR code | ❌ Pendente |
| 7 | Rotação service_role key | ❌ Pendente |
| 8 | Rotação n8n API key | ❌ Pendente |

## GO LIVE

| # | Categoria | Aprovados |
|---|-----------|-----------|
| 1 | Governança | 2/7 |
| 2 | Infraestrutura | 0/6 |
| 3 | Banco de Dados | 4/6 |
| 4 | Segurança | 1/4 |
| 5 | Integrações | 3/5 |
| 6 | Monitoramento | 0/5 |
| 7 | Rollback | 0/2 |
| **Total** | | **12/36 (33%)** |

---

## REFERÊNCIAS

- DOC-0014_EXECUTION.md
- GO_LIVE_REPORT.md
- HOMOLOGACAO_FINAL.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
