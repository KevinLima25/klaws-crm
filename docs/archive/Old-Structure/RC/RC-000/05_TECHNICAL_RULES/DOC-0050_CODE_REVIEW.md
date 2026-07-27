# REGRAS TÉCNICAS — REVISÃO DE CÓDIGO

**Documento ID:** DOC-0050
**Nome:** CODE_REVIEW
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir os padrões e critérios para revisão de código no KLAWS CRM.

---

## CHECKLIST DE REVISÃO

### Estrutura e Arquitetura
- [ ] Segue Clean Architecture (application/domain/infrastructure/api)
- [ ] Não viola ARCHITECTURE_BASELINE.md
- [ ] Segue estrutura de diretórios padrão
- [ ] Não adiciona dependências não aprovadas

### Código TypeScript
- [ ] Strict mode respeitado (sem `any`)
- [ ] Tipos exportados quando necessário
- [ ] Path alias `@/` usado corretamente
- [ ] Async/await sobre .then()

### Banco de Dados
- [ ] Migration numerada sequencialmente
- [ ] RLS habilitado na nova tabela
- [ ] Policies criadas (select, insert, update conforme necessário)
- [ ] UUID como PK
- [ ] Timestamps (created_at, updated_at)

### API
- [ ] Prefixo /api/v1/ para novos endpoints
- [ ] Respostas seguem padrão { data } ou { code, message }
- [ ] Autenticação via createClient() SSR
- [ ] Tratamento de erros implementado

### Segurança
- [ ] Nenhum secret hardcoded
- [ ] Validação de entrada (Zod ou manual)
- [ ] RLS policy apropriada para a operação
- [ ] Autorização verificada (extractDocumentActorContext)

### Testes
- [ ] Testes unitários para novas regras de negócio
- [ ] Testes de regressão para correções
- [ ] Scripts de homologação atualizados

### Documentação
- [ ] Documentos RC atualizados
- [ ] Changelog atualizado
- [ ] Commit message no formato padrão

---

## CRITÉRIOS DE APROVAÇÃO

| Critério | Bloqueante? |
|----------|-------------|
| Compila sem erros (tsc --noEmit) | ✅ Sim |
| Lint aprovado (eslint) | ✅ Sim |
| Testes relacionados passam | ✅ Sim |
| Documentação atualizada | ✅ Sim |
| Sem violação de arquitetura | ✅ Sim |
| Sem exposição de secrets | ✅ Sim |
| RLS implementado | ✅ Sim |
| Código legível e comentado | ⚠️ Recomendado |

---

## FLUXO DE REVISÃO

```
1. Autor cria branch feature/fix
2. Autor implementa + testes + documentação
3. Autor abre Pull Request
4. Revisor aplica checklist (DOC-0050)
5. Se aprovado → merge
6. Se rejeitado → correções e novo review
```

---

## PADRÃO DE COMMITS

```
tipo(escopo): descrição

Tipos: feat, fix, refactor, perf, docs, test, build, chore
Escopo: rbac, auth, api, database, n8n, gdrive, calendar, infra, docs

Exemplos:
feat(rbac): seed role_permissions com 48 mapeamentos
fix(n8n): reativar workflow Agente_Agendamento
docs(architecture): adicionar diagrama de containers
```

---

## REFERÊNCIAS

- DOC-0004_CHANGE_CONTROL.md — Processo de mudança
- ARCHITECTURE_BASELINE.md — Arquitetura de referência

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
