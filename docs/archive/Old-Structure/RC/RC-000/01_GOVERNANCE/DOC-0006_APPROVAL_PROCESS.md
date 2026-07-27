# FLUXO DE APROVAÇÃO

**Documento ID:** DOC-0006
**Nome:** APPROVAL_PROCESS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir o fluxo de aprovação para documentos, decisões arquiteturais, implementações e releases do projeto KLAWS CRM.

---

## FLUXO DE APROVAÇÃO DE DOCUMENTOS

```
Autor cria documento (DRAFT)
         │
         ▼
Revisor técnico avalia (REVIEW)
         │
    ┌────┴────┐
    ▼         ▼
 APROVADO   REJEITADO
    │         │
    ▼         ▼
 APPROVED   DRAFT (correções)
    │
    ▼
 Publicado oficialmente
```

### Responsabilidades

| Papel | Responsabilidade |
|-------|-----------------|
| **Autor** | Escreve o documento em DRAFT, submete para REVIEW |
| **Revisor Técnico** | Avalia conteúdo técnico, precisão, conformidade |
| **Revisor de Governança** | Avalia conformidade com regras do RC Framework |
| **Aprovador Final** | Emite a aprovação formal (APPROVED) |

---

## FLUXO DE APROVAÇÃO DE RELEASE (GO/NO-GO)

```
RC Executado
    │
    ▼
Documentação atualizada
    │
    ▼
Auditoria (62% conformidade mínima)
    │
    ▼
Correções (quando aplicável)
    │
    ▼
Homologação (UAT) — 100% testes obrigatórios
    │
    ▼
Piloto (RC-003) — Sem incidentes críticos
    │
    ▼
Go Live Assessment
    │
    ├── BLOCKER? → REPROVADO
    ├── CRITICAL? → REPROVADO
    └── OK → GO LIVE APROVADO
         │
         ▼
    Certificado de Liberação emitido
```

### Critérios de Aprovação por Fase

| Fase | Critérios Mínimos | Aprovadores |
|------|-------------------|-------------|
| RC-000 | Architecture Baseline aprovado | Arquiteto |
| RC-001 | 5/5 UAT cases aprovados | Homologador |
| RC-002 | 6/6 integrações testadas | Homologador |
| RC-003 | Piloto executado sem incidentes críticos | Homologador + stakeholders |
| RC-004 | Checklist de produção completo. Sem BLOCKER/CRITICAL. | GO/NO-GO Authority |

---

## FLUXO DE APROVAÇÃO DE EMERGÊNCIA

Para correções críticas de segurança ou produção:

```
Incidente detectado
    │
    ▼
Correção implementada (sem aprovação prévia)
    │
    ▼
Documentação da correção (até 24h)
    │
    ▼
Revisão retrospectiva (até 48h)
    │
    ├── Aprovada → Correção mantida
    └── Rejeitada → Rollback + documentação do ocorrido
```

---

## PRAZOS

| Tipo | Prazo Máximo para Aprovação |
|------|---------------------------|
| Documento DRAFT → REVIEW | 5 dias úteis |
| REVIEW → APPROVED | 3 dias úteis |
| Emergency Fix → Documentação | 24 horas |
| GO/NO-GO decisão | 1 dia útil após conclusão do assessment |

---

## REFERÊNCIAS

- DOC-0001: Governance Charter
- DOC-0004: Change Control
- DOC-0005: Document Status
- DOC-0007: Project Roles
- DOC-0017: Release Policy

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
