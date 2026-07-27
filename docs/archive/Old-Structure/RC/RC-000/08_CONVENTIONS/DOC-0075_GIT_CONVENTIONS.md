# CONVENÇÕES DE GIT

**Documento ID:** DOC-0075
**Nome:** GIT_CONVENTIONS
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as convenções para uso do Git no projeto KLAWS CRM.

---

## MENSAGENS DE COMMIT

### Formato
```
tipo(escopo): descrição
```

### Tipos
| Tipo | Uso |
|------|-----|
| feat | Nova funcionalidade |
| fix | Correção de bug |
| refactor | Refatoração sem mudança funcional |
| perf | Melhoria de performance |
| docs | Documentação |
| test | Testes |
| build | Build, dependências |
| chore | Manutenção, tarefas rotineiras |

### Escopos
| Escopo | Uso |
|--------|-----|
| rbac | Permissões e roles |
| auth | Autenticação |
| api | API Routes |
| database | Migrações, banco |
| n8n | Workflows |
| gdrive | Google Drive / Storage |
| calendar | Calendário |
| infra | Infraestrutura Docker |
| docs | Documentação |
| ocr | OCR Service |
| waha | WhatsApp |

### Exemplos
```
feat(rbac): seed role_permissions com 48 mapeamentos
fix(n8n): reativar workflow Agente_Agendamento
docs(architecture): adicionar diagrama de containers
perf(api): reduzir latência Supabase com caching
```

---

## BRANCHES

| Branch | Uso |
|--------|-----|
| `main` | Produção |
| `develop` | Desenvolvimento |
| `feature/{descricao}` | Nova funcionalidade |
| `fix/{descricao}` | Correção |
| `docs/{descricao}` | Documentação |

---

## .GITIGNORE

| Item | Incluído? |
|------|-----------|
| node_modules/ | ✅ |
| .next/ | ✅ |
| *.env.local | ✅ |
| .env | ✅ |
| *.log | ✅ |
| n8n data (DB, storage) | ✅ |
| WAHA sessions/media | ✅ |
| infrastructure/.env | ✅ |
| backup files | ✅ |

---

## REFERÊNCIAS

- `.gitignore` na raiz do projeto
- DOC-0050_CODE_REVIEW.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
