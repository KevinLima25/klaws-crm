# REGRAS DE NEGÓCIO — VISÃO GERAL

**Documento ID:** DOC-0031
**Nome:** BUSINESS_RULES_OVERVIEW
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Consolidar todas as regras de negócio do KLAWS CRM, organizadas por módulo, servindo como referência única para implementação e validação.

---

## MAPA DE REGRAS

| Módulo | Documento | Regras |
|--------|-----------|--------|
| Usuários e Autenticação | DOC-0032 | Login, logout, criação, senha, sessão |
| Clientes | DOC-0033 | Cadastro, contato, endereço, status, matrícula, dependente |
| Funcionários e Cargos | DOC-0034 | Cadastro, cargo, vínculo, sessão, auditoria |
| Permissões e RBAC | DOC-0035 | Roles, permissions, role_permissions, RLS |
| Atendimento e Comunicação | DOC-0036 | Mensagens, filas, atribuição, transferência, estados |
| Documentos | DOC-0037 | Upload, versionamento, processamento, compartilhamento |
| Agendamento | DOC-0038 | Tipos, disponibilidade, ciclo de vida, regras de horário |
| Conciliação Financeira | DOC-0039 | Importação, scoring, matches, divergências, revisão |
| OCR | DOC-0040 | Extração, formatos, validação, conferência |
| Auditoria | DOC-0040 | Eventos auditáveis, imutabilidade, consulta |

---

## PRINCÍPIOS DAS REGRAS DE NEGÓCIO

1. **Imutabilidade do histórico** — Registros de auditoria são append-only
2. **Rastreabilidade** — Toda operação crítica deve ter autor e timestamp
3. **Idempotência** — Operações de conciliação e mensagens devem ser idempotentes
4. **Soft delete** — Nenhum registro crítico é fisicamente deletado
5. **Versionamento** — Documentos possuem versões imutáveis
6. **RBAC** — Toda ação deve ser autorizada por role + permission

---

## REFERÊNCIAS CRUZADAS

- ARCHITECTURE_BASELINE.md — Fundamento arquitetural
- DOC-0032 a DOC-0040 — Regras detalhadas por módulo
- Código fonte: src/modules/*/domain/rules.ts

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
