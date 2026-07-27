# BANCO DE DADOS — POLÍTICAS RLS

**Documento ID:** DOC-0100
**Nome:** RLS_POLICIES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as políticas de Row Level Security (RLS) do KLAWS CRM.

---

## PRINCÍPIOS

1. Toda tabela (59/59) possui RLS habilitado
2. Políticas seguem o padrão `"{tabela}_{operacao}" `
3. Nenhuma política de DELETE em tabelas de auditoria
4. Nenhuma política de UPDATE em tabelas de histórico

---

## PADRÕES DE POLÍTICAS

### Padrão 1: Acesso autenticado geral
```sql
using (auth.role() = 'authenticated')
```
Aplica-se a: customers, employees, appointments, documents, communication (operacionais)

### Padrão 2: Acesso por cargo
```sql
using (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']))
```
Aplica-se a: conciliacoes, audit_events, configurações, tabelas administrativas

### Padrão 3: Proprietário
```sql
using (auth.uid() = user_id)
```
Aplica-se a: chat_messages, comprovantes (usuário vê próprios)

### Padrão 4: Misto (proprietário + cargo)
```sql
using (
  auth.uid() = user_id
  or public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])
)
```
Aplica-se a: importacoes, comprovantes

---

## TABELAS DE AUDITORIA

Todas as tabelas de auditoria têm políticas RESTRITIVAS de SELECT:
- `document_audit_events`: GERENTE/ASSISTENTE FINANCEIRO
- `employee_audit_events`: GERENTE/ASSISTENTE FINANCEIRO
- `communication_events`: GERENTE/LIDER DE VENDAS/LIDER DE COBRANCA/ASSISTENTE FINANCEIRO
- `customer_status_history`: GERENTE/LIDER DE VENDAS/LIDER DE COBRANCA/ASSISTENTE FINANCEIRO
- `appointment_events`: GERENTE/ASSISTENTE FINANCEIRO
- `conciliacao_logs`: ASSISTENTE FINANCEIRO/GERENTE

---

## MATRIZ DE POLÍTICAS

| Módulo | Tabela | SELECT | INSERT | UPDATE | DELETE |
|--------|--------|--------|--------|--------|--------|
| Core | profiles | Proprietário | Proprietário | Proprietário | — |
| Core | chat_messages | Proprietário | Proprietário | — | — |
| Customer | customers | auth | auth | auth | — |
| Customer | addresses | auth | auth | auth | — |
| Customer | contacts | auth | auth | auth | — |
| Customer | enrollments | auth | auth | auth | — |
| Customer | status_history | cargo | auth | — | — |
| Employee | employees | auth | cargo | cargo | — |
| Employee | assignments | auth | cargo | cargo | — |
| Employee | auth_links | auth+cargo | cargo | cargo | — |
| Employee | sessions | auth+cargo | — | cargo | — |
| Employee | audit | cargo | auth | — | — |
| Documents | documents | auth | auth | cargo | cargo |
| Documents | versions | auth | auth | — | — |
| Documents | audit | cargo | auth | — | — |
| Scheduling | appointments | auth | auth | auth | — |
| Reconciliation | conciliacoes | cargo | cargo | cargo | — |
| Communication | conversations | auth | auth | auth | — |
| Communication | messages | auth | auth | — | — |

auth = auth.role() = 'authenticated'
cargo = communication_has_cargo(['GERENTE','ASSISTENTE FINANCEIRO',...])
Proprietário = auth.uid() = user_id

---

## FUNÇÃO DE VERIFICAÇÃO DE CARGO

```sql
create or replace function public.communication_has_cargo(
  target_cargos text[]
) returns boolean
  language sql
  stable
as $$
  select exists (
    select 1 from public.funcionarios f
    where f.email = auth.email()
    and f.cargo = any(target_cargos)
  );
$$;
```

---

## REFERÊNCIAS

- DOC-0091 a DOC-0099 — Tabelas por módulo
- Migrations 00001-00016

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
