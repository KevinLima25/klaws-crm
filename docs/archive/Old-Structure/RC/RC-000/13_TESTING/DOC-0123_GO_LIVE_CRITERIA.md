# CRITÉRIOS DE GO LIVE

**Documento ID:** DOC-0209
**Nome:** GO_LIVE_CRITERIA
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os critérios de aceite para aprovação de Go Live no KLAWS CRM.

---

## CRITÉRIOS DE ACEITE GERAIS

| # | Critério | Tipo | Status Atual |
|---|----------|------|-------------|
| GL-01 | Zero BLOCKER | Obrigatório | ✅ Atendido |
| GL-02 | Zero CRITICAL | Obrigatório | ❌ 2 abertos |
| GL-03 | 100% testes obrigatórios aprovados | Obrigatório | ⚠️ 96.4% |
| GL-04 | Piloto aprovado | Obrigatório | ❌ Não executado |
| GL-05 | Documentação completa | Obrigatório | ✅ RC-000 gerado |
| GL-06 | Backup validado | Obrigatório | ⚠️ Scripts existem |
| GL-07 | Rollback documentado | Obrigatório | ❌ Placeholder |
| GL-08 | Monitoramento configurado | Obrigatório | ❌ |
| GL-09 | SSL configurado | Obrigatório | ❌ |
| GL-10 | Secrets rotacionados | Obrigatório | ❌ |
| GL-11 | Infraestrutura de produção | Obrigatório | ❌ |
| GL-12 | Migrações aplicadas | Obrigatório | ✅ 17 |
| GL-13 | RLS validado | Obrigatório | ✅ |
| GL-14 | Permissões validadas | Obrigatório | ✅ |
| GL-15 | n8n workflows ativos | Obrigatório | ✅ |

---

## CHECKLIST DE PRODUÇÃO (36 ITENS)

| Categoria | Itens | Aprovados |
|-----------|-------|-----------|
| Governança e Documentação | 7 | 2 |
| Infraestrutura | 6 | 0 |
| Banco de Dados | 6 | 4 |
| Segurança | 4 | 1 |
| Integrações | 5 | 3 |
| Monitoramento | 5 | 0 |
| Rollback | 2 | 0 |
| **Total** | **36** | **12 (33%)** |

---

## DECISÃO ATUAL

### ❌ GO LIVE REPROVADO (2026-07-24)

**Motivos do bloqueio:**
1. Google Drive não implementado (CRITICAL)
2. Google Calendar não implementado (CRITICAL)
3. WAHA não conectado (HIGH)
4. Piloto não executado
5. Infraestrutura de produção inexistente

---

## PRÉ-REQUISITOS PARA NOVO GO LIVE

| Ordem | Item | Responsável |
|-------|------|-------------|
| 1 | Implementar DrivePort concreto | Implementador |
| 2 | Implementar CalendarPort concreto | Implementador |
| 3 | Conectar WAHA (QR code) | Operações |
| 4 | Executar piloto RC-003 | Homologador |
| 5 | Configurar SSL + domínio | Infraestrutura |
| 6 | Configurar monitoramento | Infraestrutura |
| 7 | Rotacionar chaves | Segurança |
| 8 | Documentar rollback | Infraestrutura |
| 9 | Configurar docker-compose prod | Infraestrutura |
| 10 | Executar testes completos | Homologador |

---

## REFERÊNCIAS

- GO_LIVE_REPORT.md — Relatório de Go Live
- GO_NOGO_FINAL.md — Decisão final
- HOMOLOGACAO_FINAL.md — Homologação

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*

