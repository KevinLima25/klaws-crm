# POLÍTICA DE VERSIONAMENTO

**Documento ID:** DOC-0161
**Nome:** VERSIONING_POLICY
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir a política de versionamento para todos os artefatos do KLAWS CRM.

---

## SEMANTIC VERSIONING

### Sistema (KLAWS CRM)
```
MAJOR.MINOR.PATCH
```
**Versão atual:** 1.0.0

| Incremento | Quando | Exemplo |
|-----------|--------|---------|
| MAJOR | Mudança arquitetural ou quebra de API | 1.0.0 → 2.0.0 |
| MINOR | Novas funcionalidades sem quebra | 1.0.0 → 1.1.0 |
| PATCH | Correções de bugs/segurança | 1.0.0 → 1.0.1 |

### Documentação (RC Framework)
```
MAJOR.MINOR.REVISION
```

| Incremento | Quando |
|-----------|--------|
| MAJOR | Mudança estrutural do framework |
| MINOR | Novos documentos ou seções |
| REVISION | Correções em documentos existentes |

### Banco de Dados (Migrations)
```
NNNN_descricao.sql
```
Onde NNNN é um número sequencial de 4 dígitos (0001, 0002, ...).

### Releases (RC)
```
RC-NNN
```
Onde NNN é o número sequencial da fase (000 a 005).

---

## VERSIONAMENTO POR ARTEFATO

| Artefato | Esquema | Onde |
|----------|---------|------|
| Sistema | MAJOR.MINOR.PATCH | package.json |
| Documentação | MAJOR.MINOR.REVISION | Cabeçalho do documento |
| Migrações | NNNN_sequencial | Nome do arquivo SQL |
| Releases | RC-NNN | Diretório RC |
| APIs | /api/v{N}/ | Prefixo da URL |
| Workflows n8n | WFCRM{NNN}{nome}{NN} | ID do workflow |

---

## HISTÓRICO DE VERSÕES DO SISTEMA

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Release Candidate (fase RC-003 bloqueada) |

---

## REGRAS

| # | Regra |
|---|-------|
| VER-001 | MAJOR zero (0.x) indica desenvolvimento inicial |
| VER-002 | Toda release deve ter changelog |
| VER-003 | Breaking changes exigem MAJOR increment |
| VER-004 | Correções de segurança têm prioridade no versionamento |
| VER-005 | Versão deve ser atualizada em package.json e documentação |

---

## REFERÊNCIAS

- DOC-0003_VERSION_POLICY.md
- DOC-0017_RELEASE_POLICY.md

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
