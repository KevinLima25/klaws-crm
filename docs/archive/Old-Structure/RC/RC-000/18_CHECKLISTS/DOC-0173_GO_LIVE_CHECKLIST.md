# CHECKLIST DE GO LIVE

**Documento ID:** DOC-0173
**Nome:** GO_LIVE_CHECKLIST
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Checklist completo para aprovação de Go Live no KLAWS CRM.

## MOMENTO DE UTILIZAÇÃO

Antes de qualquer publicação em produção.

---

## CHECKLIST COMPLETO (36 ITENS)

### Governança e Documentação (7 itens)

| # | Item | Status | Observação |
|---|------|--------|------------|
| GL-01 | Arquitetura aprovada | ✅ | Governance Charter APPROVED |
| GL-02 | Implementação concluída | ❌ | Drive/Calendar pendentes |
| GL-03 | Auditoria aprovada | ⚠️ | 62% — 2 CRITICAL |
| GL-04 | Correções concluídas | ⚠️ | 3/10 itens |
| GL-05 | Homologação aprovada | ✅ | GO para RC-003 |
| GL-06 | Piloto executado | ❌ | Não executado |
| GL-07 | RC-004 documentado | ❌ | Não existe |

### Infraestrutura (6 itens)

| # | Item | Status |
|---|------|--------|
| GL-08 | Ambiente de produção configurado | ❌ |
| GL-09 | Docker compose de produção | ❌ |
| GL-10 | Domínio configurado | ❌ |
| GL-11 | SSL válido | ❌ |
| GL-12 | .env.production configurado | ❌ |
| GL-13 | n8n webhook URL configurado | ⚠️ (ngrok) |

### Banco de Dados (6 itens)

| # | Item | Status |
|---|------|--------|
| GL-14 | Migrações executadas | ✅ |
| GL-15 | Banco íntegro | ✅ |
| GL-16 | RLS validada | ✅ |
| GL-17 | Permissões validadas | ✅ |
| GL-18 | Backup validado | ⚠️ |
| GL-19 | Restore validado | ⚠️ |

### Segurança (4 itens)

| # | Item | Status |
|---|------|--------|
| GL-20 | Service role key rotacionada | ❌ |
| GL-21 | n8n API key rotacionada | ❌ |
| GL-22 | Secrets configurados | ❌ |
| GL-23 | Anon key RLS | ✅ |

### Integrações (5 itens)

| # | Item | Status |
|---|------|--------|
| GL-24 | Google Drive operacional | ❌ CRITICAL |
| GL-25 | Google Calendar operacional | ❌ CRITICAL |
| GL-26 | WAHA conectado | ❌ HIGH |
| GL-27 | n8n webhooks operacionais | ✅ |
| GL-28 | OCR operacional | ✅ |

### Monitoramento (5 itens)

| # | Item | Status |
|---|------|--------|
| GL-29 | Logs ativos | ❌ |
| GL-30 | Monitoramento configurado | ❌ |
| GL-31 | Alertas configurados | ❌ |
| GL-32 | KPIs definidos | ⚠️ |
| GL-33 | Incident response documentado | ⚠️ |

### Rollback (2 itens)

| # | Item | Status |
|---|------|--------|
| GL-34 | Rollback documentado | ❌ |
| GL-35 | Rollback testado | ❌ |

### Decisão Final

| # | Item | Valor |
|---|------|-------|
| GL-36 | Decisão | ❌ GO LIVE REPROVADO |

---

## CRITÉRIOS

| Decisão | Condição |
|---------|----------|
| ✅ GO LIVE APROVADO | Todos itens obrigatórios OK. Zero BLOCKER. Zero CRITICAL. |
| ❌ GO LIVE REPROVADO | Qualquer BLOCKER ou CRITICAL pendente |

---

## REFERÊNCIAS

- GO_LIVE_REPORT.md
- GO_NOGO_FINAL.md
- DOC-0018_CHECKLISTS.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
