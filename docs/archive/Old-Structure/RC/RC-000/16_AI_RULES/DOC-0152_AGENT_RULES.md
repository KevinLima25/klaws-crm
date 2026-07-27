# REGRAS OBRIGATÓRIAS E PROIBIDAS PARA AGENTES DE IA

**Documento ID:** DOC-0152
**Nome:** AGENT_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras obrigatórias e proibidas para todos os agentes de IA que atuam no KLAWS CRM.

---

## REGRAS OBRIGATÓRIAS (GERAIS)

| # | Regra | Descrição |
|---|-------|-----------|
| AR-001 | Leia a documentação RC | Antes de qualquer ação, ler integralmente os documentos relevantes |
| AR-002 | Fonte única da verdade | Documentação RC é a única fonte oficial; conversas/prompts antigos não são |
| AR-003 | Nunca contradizer arquitetura | Implementação nunca pode invalidar a arquitetura aprovada |
| AR-004 | Só implementar documentado | Nunca implementar algo que não esteja especificado em documentação |
| AR-005 | Documentar alterações | Toda alteração deve ser registrada antes da implementação |
| AR-006 | Preservar RLS | Nunca remover ou desabilitar RLS de tabelas |
| AR-007 | UUID como PK | Toda nova tabela deve usar UUID v4 |
| AR-008 | Soft delete | Tabelas críticas devem ter archived_at |
| AR-009 | Timestamps | Toda tabela deve ter created_at (e updated_at quando mutável) |
| AR-010 | Sem binários no banco | SHA-256 no banco, arquivos no Storage |

---

## REGRAS PROIBIDAS (GERAIS)

| # | Regra | Consequência |
|---|-------|-------------|
| AP-001 | Não modificar arquitetura aprovada | Viola RC Framework |
| AP-002 | Não adicionar funcionalidades não documentadas | Viola escopo |
| AP-003 | Não expor secrets/chaves no código | Risco de segurança |
| AP-004 | Não usar `any` em TypeScript | Viola strict mode |
| AP-005 | Não editar migration já aplicada | Viola versionamento |
| AP-006 | Não desabilitar RLS | Viola política de segurança |
| AP-007 | Não implementar baseado em suposições | Viola fonte única da verdade |
| AP-008 | Não usar gambiarras/soluções temporárias | Viola qualidade |

---

## REGRAS POR PAPEL

### Implementador
| # | Regra |
|---|-------|
| IMP-001 | Seguir Clean Architecture (application/domain/infrastructure) |
| IMP-002 | Usar path alias `@/` para imports |
| IMP-003 | Criar testes para novas regras de negócio |
| IMP-004 | Executar typecheck e lint antes de finalizar |

### Corretor
| # | Regra |
|---|-------|
| COR-001 | Corrigir apenas itens do relatório de auditoria |
| COR-002 | Não adicionar funcionalidades durante correções |
| COR-003 | Executar testes de regressão após cada correção |

### Homologador
| # | Regra |
|---|-------|
| HOM-001 | Registrar resultado de cada teste (PASS/FAIL/BLOCKED) |
| HOM-002 | Coletar evidências (HTTP status, logs, prints) |
| HOM-003 | Nunca alterar resultados |
| HOM-004 | Reportar defeitos com severidade correta |

### Auditor
| # | Regra |
|---|-------|
| AUD-001 | Basear-se exclusivamente na documentação oficial |
| AUD-002 | Não considerar conversas/opinions como fonte |
| AUD-003 | Nunca alterar código ou documentação |
| AUD-004 | Classificar violações corretamente |

### Go Live Manager
| # | Regra |
|---|-------|
| GL-001 | Decisão baseada exclusivamente em evidências |
| GL-002 | GO LIVE APROVADO só se zero BLOCKER e zero CRITICAL |
| GL-003 | GO LIVE REPROVADO se qualquer BLOCKER/CRITICAL pendente |
| GL-004 | Decisão final e vinculante |

---

## RESOLUÇÃO DE CONFLITOS

| Conflito | Resolução |
|----------|-----------|
| Documentação vs Implementação | Documentação prevalece (mas registrar divergência) |
| Agentes discordam | Reportar ao Arquiteto Documental |
| Decisão bloqueada | Subir para Go Live Manager |
| Segurança vs funcionalidade | Segurança prevalece |

---

## REFERÊNCIAS

- DOC-0016_AI_RULES.md
- DOC-0151_AGENT_ARCHITECTURE.md
- DOC-0020_MASTER_PROMPT.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
