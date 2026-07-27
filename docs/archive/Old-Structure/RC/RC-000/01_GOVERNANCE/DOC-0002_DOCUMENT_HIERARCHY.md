# HIERARQUIA DOCUMENTAL

**Documento ID:** DOC-0002
**Nome:** DOCUMENT_HIERARCHY
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Estabelecer a hierarquia e precedência entre os documentos oficiais do projeto KLAWS CRM, garantindo que não existam ambiguidades ou conflitos entre documentos de diferentes níveis.

---

## NÍVEIS HIERÁRQUICOS

### Nível 1 — Governança (Prioridade Máxima)
Documentos que definem as regras fundamentais do projeto. Nenhum documento de nível inferior pode contradizer a governança.

| Documento | ID | Conteúdo |
|-----------|-----|----------|
| Governance Charter | DOC-0001 | Princípios, regras, processo de alteração |
| Document Hierarchy | DOC-0002 | Este documento |
| Version Policy | DOC-0003 | Regras de versionamento |
| Change Control | DOC-0004 | Processo de mudança |
| Document Status | DOC-0005 | Ciclo de vida dos documentos |
| Approval Process | DOC-0006 | Fluxo de aprovação |
| Roles & Responsibilities | DOC-0007 | Papéis do projeto |
| RC Lifecycle | DOC-0009 | Ciclo de vida dos RCs |
| Project Scope | DOC-0010 | Escopo do projeto |

### Nível 2 — Arquitetura
Documentos que definem a arquitetura técnica do sistema. Subordinados à governança.

| Documento | Conteúdo |
|-----------|----------|
| ARCHITECTURE_BASELINE.md | Baseline arquitetural completo |
| Decisões (06_DECISIONS/) | Decisões arquiteturais registradas |

### Nível 3 — Regras de Negócio e Técnicas
Documentos que detalham regras específicas. Subordinados à arquitetura.

| Diretório | Conteúdo |
|-----------|----------|
| 04_BUSINESS_RULES | Regras de negócio |
| 05_TECHNICAL_RULES | Regras técnicas |
| 08_CONVENTIONS | Convenções do projeto |
| 09_CODING_STANDARD | Padrões de código |

### Nível 4 — Especificações Detalhadas
Documentos com detalhamento técnico. Subordinados às regras.

| Diretório | Conteúdo |
|-----------|----------|
| 10_DATABASE | Esquema do banco de dados |
| 11_APIS | Especificação das APIs |
| 12_SECURITY | Políticas de segurança |
| 13_TESTING | Estratégia de testes |

### Nível 5 — Execução e Registro
Documentos operacionais e históricos. Subordinados a todos os níveis acima.

| Diretório | Conteúdo |
|-----------|----------|
| 14_EXECUTION | Planos de execução |
| 15_TEMPLATES | Templates |
| 17_RELEASE_POLICY | Política de release |
| 18_CHECKLISTS | Checklists |
| 20_MASTER_PROMPT | Prompt mestre |

---

## REGRAS DE PRECEDÊNCIA

1. Um documento de nível superior sempre prevalece sobre um de nível inferior.
2. Dentro do mesmo nível, documentos mais específicos prevalecem sobre os mais genéricos.
3. Documentos com status SUPERSEDED perdem validade integralmente.
4. Documentos com status DRAFT não possuem força normativa.
5. Em caso de conflito entre documentos do mesmo nível, a decisão mais recente (por data de aprovação) prevalece.

---

## EXCEÇÕES

1. Documentos marcados como "EMERGENCY" podem temporariamente sobrepor a hierarquia, mas devem ser formalizados em até 48 horas.
2. Decisões arquiteturais registradas (06_DECISIONS/) podem criar precedentes que alteram a interpretação de documentos existentes sem necessidade de reescrita completa.

---

## REFERÊNCIAS

- DOC-0001: Governance Charter
- DOC-0003: Version Policy
- DOC-0004: Change Control
- DOC-0005: Document Status

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
