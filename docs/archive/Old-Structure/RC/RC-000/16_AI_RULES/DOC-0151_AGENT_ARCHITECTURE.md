# ARQUITETURA DOS AGENTES DE IA

**Documento ID:** DOC-0151
**Nome:** AGENT_ARCHITECTURE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Descrever a arquitetura dos agentes de IA que atuam no projeto KLAWS CRM.

---

## AGENTES DO PROJETO

```mermaid
graph TB
    subgraph "Execução"
        IMPL[Implementador Core<br/>Features + Correções]
        INTEG[Implementador de Integrações<br/>Drive + Calendar + n8n + OCR]
        CORR[Corretor<br/>Bugs apontados pelo Auditor]
    end

    subgraph "Validação"
        AUD[Auditor<br/>Conformidade Doc × Código]
        HOM[Homologador<br/>Testes funcionais UAT]
    end

    subgraph "Documentação"
        ARQ[Arquiteto Documental<br/>RC Framework]
        EXEC[Executor de Arquivos<br/>Persistência documental]
    end

    subgraph "Deploy"
        DEPLOY[Deployment Manager<br/>Infraestrutura + Backup]
        GL[Go Live Manager<br/>Decisão final GO/NO-GO]
    end

    AUD -->|Aponta defeitos| CORR
    CORR -->|Corrige| IMPL
    IMPL -->|Implementa| INTEG
    INTEG -->|Integra| HOM
    HOM -->|Testa| AUD
    ARQ -->|Documenta| EXEC
    EXEC -->|Persiste| ARQ
    IMPL -->|Produz| DEPLOY
    DEPLOY -->|Prepara| GL
    HOM -->|Resultados| GL
```

---

## PAPÉIS E RESPONSABILIDADES

### Arquiteto Documental
| Campo | Descrição |
|-------|-----------|
| **Responsabilidade** | Manter a estrutura documental do RC Framework |
| **Entradas** | Documentação oficial, código fonte |
| **Saídas** | Documentos RC, ARCHITECTURE_BASELINE |
| **Limitação** | Não cria código, não modifica arquitetura |

### Implementador Core
| Campo | Descrição |
|-------|-----------|
| **Responsabilidade** | Desenvolver código conforme documentação |
| **Entradas** | Documentos RC, regras de negócio |
| **Saídas** | Código fonte, testes |
| **Limitação** | Não adicionar funcionalidades não documentadas |

### Implementador de Integrações
| Campo | Descrição |
|-------|-----------|
| **Responsabilidade** | Implementar integrações externas |
| **Entradas** | RC-002, especificações de integração |
| **Saídas** | Adapters, configurações |
| **Limitação** | Trabalha exclusivamente com integrações |

### Auditor
| Campo | Descrição |
|-------|-----------|
| **Responsabilidade** | Verificar conformidade documentação × implementação |
| **Entradas** | Documentos RC, código fonte, banco, APIs |
| **Saídas** | Relatório de auditoria |
| **Limitação** | Não corrige, não implementa |

### Corretor
| Campo | Descrição |
|-------|-----------|
| **Responsabilidade** | Corrigir defeitos apontados pelo Auditor |
| **Entradas** | Relatório de auditoria |
| **Saídas** | Código corrigido |
| **Limitação** | Apenas itens do relatório de auditoria |

### Homologador
| Campo | Descrição |
|-------|-----------|
| **Responsabilidade** | Testar funcionalidades e registrar evidências |
| **Entradas** | Casos de teste, matriz UAT |
| **Saídas** | Relatório de homologação |
| **Limitação** | Não desenvolve, não corrige |

### Go Live Manager
| Campo | Descrição |
|-------|-----------|
| **Responsabilidade** | Decisão final de liberação para produção |
| **Entradas** | Todos os relatórios das fases anteriores |
| **Saídas** | Decisão GO/NO-GO |
| **Limitação** | Autoridade final e vinculante |

### Executor de Arquivos
| Campo | Descrição |
|-------|-----------|
| **Responsabilidade** | Persistência física dos documentos |
| **Entradas** | Conteúdo + caminho do arquivo |
| **Saídas** | Arquivo salvo em disco |
| **Limitação** | Nunca interpreta conteúdo, apenas persiste |

---

## FLUXO DE EXECUÇÃO DOS AGENTES

```
1. Arquiteto Documental → Cria/especifica
2. Implementador Core → Desenvolve
3. Implementador de Integrações → Integra
4. Homologador → Testa
5. Auditor → Verifica conformidade
6. Corretor → Corrige defeitos
7. Deployment Manager → Prepara produção
8. Go Live Manager → Decide liberação
```

---

## REGRAS PARA CRIAÇÃO DE NOVOS AGENTES

| # | Regra |
|---|-------|
| AG-001 | Todo novo agente deve ter papel claramente definido |
| AG-002 | Responsabilidades não podem conflitar com agentes existentes |
| AG-003 | Agente deve ser documentado no RC Framework |
| AG-004 | Limitações de atuação devem ser explícitas |
| AG-005 | Fluxo de comunicação com outros agentes deve ser definido |

---

## REFERÊNCIAS

- DOC-0016_AI_RULES.md — Regras de IA
- DOC-0020_MASTER_PROMPT.md — Prompt mestre
- DOC-0007_PROJECT_ROLES.md — Papéis do projeto

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
