# TEMPLATE DE REGISTRO DE INCIDENTE

**Documento ID:** DOC-0144
**Nome:** INCIDENT_TEMPLATE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Template para registro de incidentes de produção no KLAWS CRM.

## QUANDO UTILIZAR

Ao ocorrer um incidente em ambiente de produção que impacte usuários.

## ESTRUTURA

```markdown
# INCIDENT-NNN: Título do Incidente

## METADADOS

| Campo | Valor |
|-------|-------|
| ID | INCIDENT-NNN |
| Severidade | [CRITICAL | HIGH | MEDIUM | LOW] |
| Status | [OPEN | INVESTIGATING | MITIGATED | RESOLVED | CLOSED] |
| Reportado por | Nome |
| Data | YYYY-MM-DD HH:MM |
| Duração | X horas Y minutos |

---

## DESCRIÇÃO

[Descrição do incidente]

## IMPACTO

- [ ] Indisponibilidade total
- [ ] Indisponibilidade parcial
- [ ] Degradação de performance
- [ ] Perda de dados
- Usuários afetados: [número]
- Serviços afetados: [lista]

## CRONOLOGIA

| Horário | Evento |
|---------|--------|
| HH:MM | Detecção |
| HH:MM | Investigação iniciada |
| HH:MM | Causa identificada |
| HH:MM | Mitigação aplicada |
| HH:MM | Resolução confirmada |

## CAUSA RAIZ

[Descrição da causa]

## AÇÕES EXECUTADAS

1. [Ação 1]
2. [Ação 2]

## RESULTADO

[Sistema retornou ao normal]

## AÇÕES PREVENTIVAS

1. [Ação para evitar recorrência]

---

## REFERÊNCIAS

- ...

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | YYYY-MM-DD | Criação |

---

*Fim do registro.*
```

---

## REFERÊNCIAS

- RC-003/INCIDENT_RESPONSE.md
- DOC-0017_RELEASE_POLICY.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do template |

---

*Fim do documento.*
