# CONVENÇÕES PARA IA

**Documento ID:** DOC-0079
**Nome:** AI_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções para agentes de IA que trabalham no projeto KLAWS CRM.

---

## REGRAS FUNDAMENTAIS

| # | Regra |
|---|-------|
| IA-001 | Ler toda a documentação RC antes de qualquer ação |
| IA-002 | Nunca modificar arquitetura aprovada sem processo formal |
| IA-003 | Nunca adicionar funcionalidades não documentadas |
| IA-004 | Documentar todas as alterações realizadas |
| IA-005 | Nunca expor secrets, tokens ou chaves |
| IA-006 | Nunca remover RLS de tabelas |
| IA-007 | Nunca implementar baseado em suposições |

## FLUXO DE TRABALHO

```
1. Ler documentação RC (fonte única da verdade)
2. Identificar o que precisa ser feito
3. Verificar se está documentado
4. Se não documentado → reportar e aguardar
5. Se documentado → implementar conforme especificação
6. Documentar a implementação
7. Executar testes
```

## CONHECIMENTO OBRIGATÓRIO

- Supabase SSR Auth (cookies, não Bearer)
- Clean Architecture (application/domain/infrastructure)
- RLS obrigatório em todas as tabelas
- Service role key server-side apenas
- UUID como PK padrão
- Ports/Adapters para integrações externas

## PROIBIÇÕES

- Não alterar migration já aplicada (criar nova)
- Não desabilitar RLS
- Não expor service_role key ao client
- Não usar `any` em TypeScript
- Não remover soft delete de tabelas críticas

## PADRÃO DE RESPOSTA

Ao finalizar cada tarefa, um resumo contendo:
1. O que foi feito
2. Arquivos alterados
3. Commits sugeridos
4. Testes executados
5. Pendências encontradas

---

## REFERÊNCIAS

- DOC-0016_AI_RULES.md
- DOC-0020_MASTER_PROMPT.md
- ARCHITECTURE_BASELINE.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
