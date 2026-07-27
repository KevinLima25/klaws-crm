# TEMPLATE DE COMMIT

**Documento ID:** DOC-0145
**Nome:** COMMIT_TEMPLATE
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Template para mensagens de commit no KLAWS CRM.

## QUANDO UTILIZAR

Todo commit realizado no repositório do projeto.

## ESTRUTURA

```markdown
tipo(escopo): descrição

[corpo opcional com detalhes]

[rodapé opcional: refs, breaking changes]
```

## TIPOS

| Tipo | Uso |
|------|-----|
| feat | Nova funcionalidade |
| fix | Correção de bug |
| refactor | Refatoração sem mudança funcional |
| perf | Melhoria de performance |
| docs | Documentação |
| test | Testes |
| build | Build, dependências |
| chore | Manutenção |

## ESCOPOS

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

## EXEMPLOS

### Exemplo 1: Nova funcionalidade
```
feat(rbac): seed role_permissions com 48 mapeamentos

- super_admin: todas as 16 permissions
- gerente: 8 permissions
- demais roles: específicas por função
```

### Exemplo 2: Correção
```
fix(n8n): reativar workflow Agente_Agendamento

Workflow estava inactive (active=0) no banco SQLite.
Reativado via UPDATE direto.
```

### Exemplo 3: Documentação
```
docs(architecture): adicionar diagrama de containers

Mermaid diagram mostrando 4 serviços na rede klaws_infra.
```

## REGRAS

| # | Regra |
|---|-------|
| 1 | Primeira linha com no máximo 72 caracteres |
| 2 | Tipo em minúsculo |
| 3 | Escopo em minúsculo |
| 4 | Descrição em português |
| 5 | Corpo opcional separado por linha em branco |
| 6 | Um commit = uma alteração lógica |

---

## REFERÊNCIAS

- DOC-0075_GIT_CONVENTIONS.md
- DOC-0090_PR_STANDARD.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do template |

---

*Fim do documento.*
