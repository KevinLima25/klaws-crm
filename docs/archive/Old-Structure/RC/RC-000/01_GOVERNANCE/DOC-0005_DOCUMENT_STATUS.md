# POLÍTICA DE STATUS DE DOCUMENTOS

**Documento ID:** DOC-0005
**Nome:** DOCUMENT_STATUS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os estados válidos para documentos oficiais do projeto KLAWS CRM e as regras de transição entre eles.

---

## ESTADOS VÁLIDOS

```
                    ┌──────────┐
                    │  DRAFT   │
                    └────┬─────┘
                         │
                         ▼
                    ┌──────────┐
                    │  REVIEW  │
                    └────┬─────┘
                         │
                    ┌────┴─────┐
                    ▼          ▼
              ┌──────────┐  ┌────────────┐
              │ APPROVED │  │ SUPERSEDED │
              └────┬─────┘  └────────────┘
                   │
                   ▼
              ┌──────────┐
              │ ARCHIVED │
              └──────────┘
```

### DRAFT
Documento em elaboração. Não possui força normativa.
- Transição de entrada: Criação de novo documento
- Transição de saída: Submissão para REVIEW
- Regras: Pode ser alterado livremente pelo autor

### REVIEW
Documento em revisão. Aguardando aprovação.
- Transição de entrada: Draft submetido para revisão
- Transição de saída: APPROVED (aprovado) ou DRAFT (rejeitado)
- Regras: Alterações apenas via feedback de revisão

### APPROVED
Documento oficial aprovado. Possui força normativa plena.
- Transição de entrada: Revisão aprovada
- Transição de saída: SUPERSEDED (quando substituído) ou ARCHIVED (quando obsoleto)
- Regras: Alterações apenas via processo formal de change control (DOC-0004)

### SUPERSEDED
Documento substituído por versão mais recente.
- Transição de entrada: Novo documento aprovado que substitui este
- Transição de saída: ARCHIVED (após período de transição)
- Regras: Mantido como referência histórica. Não deve ser utilizado como fonte primária.

### ARCHIVED
Documento arquivado sem validade operacional.
- Transição de entrada: Superseded envelhecido ou approved obsoleto
- Transição de saída: Nenhuma (terminal)
- Regras: Mantido apenas para auditoria histórica.

---

## REGRAS DE TRANSIÇÃO

1. Um documento não pode pular estados (ex: DRAFT → APPROVED sem REVIEW).
2. Um documento APPROVED só pode ser alterado via SUPERSEDED (nova versão).
3. Documentos ARCHIVED são imutáveis.
4. Emergency fixes podem pular REVIEW, mas devem receber REVIEW em até 48h.

---

## DOCUMENTOS ATUAIS POR STATUS

O RC-000 contém **144 documentos** distribuídos em todas as seções. Todos os documentos do RC-000 estão com status **APPROVED**.

| Seção | Documentos | Status |
|-------|-----------|--------|
| 01_GOVERNANCE | DOC-0001 a DOC-0010 | APPROVED |
| 02_PROJECT_MEMORY | DOC-0020 | APPROVED |
| 03_ARCHITECTURE | ARCHITECTURE_BASELINE, DOC-0209, DOC-0031 | APPROVED |
| 04_BUSINESS_RULES | DOC-0032 a DOC-0036 | APPROVED |
| 05_TECHNICAL_RULES | DOC-0040 a DOC-0043 | APPROVED |
| 06_DECISIONS | DOC-0051 a DOC-0060 | APPROVED |
| 07_TAX | DOC-0070 a DOC-0073 | APPROVED |
| 08_CONVENTIONS | DOC-0080, DOC-0081 | APPROVED |
| 09_CODING_STANDARD | DOC-0090, DOC-0091 | APPROVED |
| 10_DATABASE | DOC-0100, DOC-0200 | APPROVED |
| 11_APIS | DOC-0011, DOC-0200 a DOC-0203 | APPROVED |
| 12_SECURITY | DOC-0012 | APPROVED |
| 13_TESTING | DOC-0013 | APPROVED |
| 14_EXECUTION | DOC-0014 | APPROVED |
| 15_TEMPLATES | DOC-0015 | APPROVED |
| 16_AI_RULES | DOC-0016 | APPROVED |
| 17_RELEASE_POLICY | DOC-0017 | APPROVED |
| 18_CHECKLISTS | DOC-0018 | APPROVED |
| 19_GLOSSARY | DOC-0019 | APPROVED |
| 20_MASTER_PROMPT | DOC-0020 | APPROVED |

**Total: 144 documentos — 100% APPROVED**

---

## REFERÊNCIAS

- DOC-0001: Governance Charter (seção: Status Válidos)
- DOC-0004: Change Control
- DOC-0006: Approval Process

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*



