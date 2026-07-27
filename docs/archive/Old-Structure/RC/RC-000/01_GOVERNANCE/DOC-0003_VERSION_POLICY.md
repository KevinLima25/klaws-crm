# POLÍTICA DE VERSIONAMENTO

**Documento ID:** DOC-0003
**Nome:** VERSION_POLICY
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras de versionamento para todos os artefatos do projeto KLAWS CRM, incluindo documentação, código, banco de dados e releases.

---

## VERSIONAMENTO DE DOCUMENTOS

### Formato
```
MAJOR.MINOR.REVISION
```

### Regras de Incremento

| Componente | Quando Incrementar | Exemplo |
|-----------|-------------------|---------|
| MAJOR | Mudança estrutural ou quebra de compatibilidade | 1.0.0 → 2.0.0 |
| MINOR | Adição de novos documentos ou seções | 1.0.0 → 1.1.0 |
| REVISION | Correções, ajustes, melhorias sem mudança de escopo | 1.0.0 → 1.0.1 |

### Estado Inicial
- Todo documento novo inicia em 1.0.0 com status DRAFT.
- Documentos migrados (aprovados anteriormente) mantêm sua versão e recebem status APPROVED.

---

## VERSIONAMENTO DO SISTEMA (KLAWS CRM)

### Formato
```
MAJOR.MINOR.PATCH
```

### Versão Atual
**KLAWS CRM v1.0.0** — Release Candidate

### Regras de Incremento

| Componente | Quando Incrementar |
|-----------|-------------------|
| MAJOR | Mudança arquitetural significativa ou quebra de API |
| MINOR | Novas funcionalidades sem quebra de compatibilidade |
| PATCH | Correções de bugs, segurança, performance |

---

## VERSIONAMENTO DE MIGRAÇÕES (BANCO DE DADOS)

### Formato
```
NNNN_description.sql
```

Onde `NNNN` é um número sequencial de 4 dígitos (0001, 0002, ...).

### Regras
- Migrações são imutáveis após aplicadas em qualquer ambiente.
- Correções devem ser feitas em novas migrações, nunca editando migrações existentes.
- O número sequencial deve ser único e nunca reutilizado.

### Migrações Aplicadas
| # | Arquivo | Tabelas Criadas |
|---|---------|-----------------|
| 0001 | 00001_initial.sql | profiles, chat_messages |
| 0002 | 00002_add_cargo_to_profiles.sql | Alter profiles |
| 0003 | 00003_add_comprovantes_agentes_config.sql | comprovantes, message_buffer, agentes_config |
| 0004 | 00004_create_importacoes.sql | importacoes |
| 0005 | 00005_add_observacao_to_importacoes.sql | Alter importacoes |
| 0006 | 00006_create_conciliacoes.sql | conciliacoes |
| 0007 | 00007_create_conciliacao_logs.sql | conciliacao_logs |
| 0008 | 00008_conciliacao_archecture_refactor.sql | Schema refactor |
| 0009 | 00009_create_rpc_get_conciliacao_status_counts.sql | Function |
| 0010 | 00010_communication_core.sql | 7 enums, 9 tables |
| 0011 | 00011_customer_core.sql | 12 tables |
| 0012 | 00012_employee_core.sql | 14 tables |
| 0013 | 00013_documents_core.sql | 9 tables |
| 0014 | 00014_scheduling_core.sql | 4 tables |
| 0015 | 00015_reconciliation_core.sql | 4 tables |
| 0016 | 00016_analytics_core.sql | 3 tables |
| 0017 | 00017_seed_role_permissions.sql | Seed data (48 records) |

---

## VERSIONAMENTO DE RELEASES (RC)

### Formato
```
RC-NNN
```

Onde `NNN` é o número sequencial da fase (000, 001, 002, ...).

### Fases
| Fase | Status |
|------|--------|
| RC-000 | ✅ Concluído |
| RC-001 | ✅ Concluído (GO) |
| RC-002 | ✅ Concluído (GO para RC-003) |
| RC-003 | ⏸️ Bloqueado (Go Live REPROVADO) |
| RC-004 | ⏳ Pendente |
| RC-005 | ⏳ Pendente |

---

## REFERÊNCIAS

- DOC-0001: Governance Charter
- DOC-0004: Change Control
- RC-000/10_DATABASE: Database documentation

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
