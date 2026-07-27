# KLAWS CRM
## RELEASE CANDIDATE FRAMEWORK v2.0

**Documento:** DOC-0000
**Nome:** INDEX
**Versão:** 2.0.0
**Status:** APPROVED

---

## OBJETIVO

Este diretório constitui a documentação oficial do Release Candidate do projeto KLAWS CRM.

Todos os documentos desta estrutura são considerados fonte oficial do projeto.

Nenhuma decisão técnica poderá ser tomada ignorando estes documentos.

---

## HIERARQUIA

Este RC possui prioridade sobre:
- anotações temporárias
- conversas
- prompts antigos
- documentação de testes
- comentários de código

Somente documentos marcados como SUPERSEDED poderão substituir um documento existente.

---

## ESTRUTURA

```
RC-000/
├── 00_INDEX/                    # Este documento
├── 01_GOVERNANCE/               # DOC-0001: Governance Charter
├── 02_PROJECT_MEMORY/           # DOC-0002-DOC-0020: Memória do projeto
├── 03_ARCHITECTURE/             # DOC-0200: Architecture Baseline
├── 04_BUSINESS_RULES/           # DOC-0201-DOC-0040: Regras de negócio
├── 05_TECHNICAL_RULES/          # DOC-0041-DOC-0060: Regras técnicas
├── 06_DECISIONS/                # DOC-0061-DOC-0080: Decisões registradas
├── 07_KNOWN_ISSUES/             # DOC-0081-DOC-0100: Problemas conhecidos
├── 08_CONVENTIONS/              # DOC-0200-DOC-0206: Convenções do projeto
├── 09_CODING_STANDARD/          # DOC-0207-DOC-0140: Padrões de código
├── 10_DATABASE/                 # DOC-0141-DOC-0160: Banco de dados
├── 11_APIS/                     # DOC-0161-DOC-0180: APIs
├── 12_SECURITY/                 # DOC-0181-DOC-0200: Segurança
├── 13_TESTING/                  # DOC-0201-DOC-0220: Testes
├── 14_EXECUTION/                # DOC-0221-DOC-0240: Execução
├── 15_TEMPLATES/                # DOC-0241-DOC-0260: Templates
├── 16_AI_RULES/                 # DOC-0261-DOC-0280: Regras de IA
├── 17_RELEASE_POLICY/           # DOC-0281-DOC-0300: Política de release
├── 18_CHECKLISTS/               # DOC-0301-DOC-0320: Checklists
├── 19_GLOSSARY/                 # DOC-0321-DOC-0340: Glossário
└── 20_MASTER_PROMPT/            # DOC-0341-DOC-0360: Prompt mestre
```

---

## DOCUMENTAÇÃO

Cada documento possui:
- ID único
- versão
- responsável
- objetivo
- escopo
- dependências
- referências
- critérios de aceite
- histórico

---

## CONVENÇÕES

ID dos documentos: DOC-{sequencial} (nunca reutilizar IDs).

Versionamento: MAJOR.MINOR.REVISION
- MAJOR: Mudança estrutural
- MINOR: Novos documentos
- REVISION: Correções

---

## STATUS

- DRAFT: Em elaboração
- REVIEW: Em revisão
- APPROVED: Aprovado
- SUPERSEDED: Substituído
- ARCHIVED: Arquivado

---

## PROIBIÇÕES

- alterar arquitetura aprovada
- alterar regras de negócio sem documentação
- remover documentos sem substituição
- ignorar decisões registradas

---

## ORDEM DE LEITURA RECOMENDADA

1. INDEX
2. GOVERNANCE (DOC-0001)
3. ARCHITECTURE BASELINE (DOC-0200)
4. PROJECT MEMORY
5. BUSINESS RULES
6. TECHNICAL RULES
7. DECISIONS
8. KNOWN ISSUES
9. EXECUTION
10. MASTER PROMPT

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 2.0.0 | 2026-07-24 | Criação do RC Framework Oficial |

---

*Fim do documento.*




