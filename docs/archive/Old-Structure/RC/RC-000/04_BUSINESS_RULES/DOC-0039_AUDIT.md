# REGRAS DE NEGÓCIO — AUDITORIA

**Documento ID:** DOC-0039
**Nome:** AUDIT_BUSINESS_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras de negócio para auditoria e rastreabilidade no KLAWS CRM.

---

## REGRA AUD-001: TABELAS DE AUDITORIA

| Tabela | Eventos Registrados | Módulo |
|--------|-------------------|--------|
| `document_audit_events` | download, create, update, delete, archive, restore, share | Documentos |
| `employee_audit_events` | create, update, disable, session_revoke, permission_change | Funcionários |
| `communication_events` | message_sent, conversation_assigned, transferred, closed | Comunicação |
| `appointment_events` | created, cancelled, status_change | Agendamento |
| `customer_status_history` | customer status changes | Clientes |
| `conciliacao_logs` | reconciliation execution steps | Conciliação |

---

## REGRA AUD-002: ESTRUTURA PADRÃO

Toda tabela de auditoria possui:
- `id` (UUID, PK) — Identificador único
- `event_type` (TEXT, NOT NULL) — Tipo do evento
- `payload` (JSONB, DEFAULT '{}') — Dados adicionais
- `created_at` (TIMESTAMPTZ, DEFAULT now()) — Timestamp imutável

---

## REGRA AUD-003: IMUTABILIDADE

| Regra | Descrição |
|-------|-----------|
| Append-only | Registros de auditoria nunca são alterados ou deletados |
| Sem UPDATE | Nenhuma tabela de auditoria possui política de UPDATE |
| Sem DELETE | Nenhuma tabela de auditoria possui política de DELETE |
| Timestamp | created_at é gerado pelo banco (NOW()), não pelo cliente |

---

## REGRA AUD-004: ACESSO A AUDITORIA

| Regra | Descrição |
|-------|-----------|
| Visualização | Apenas cargos autorizados: GERENTE, ASSISTENTE FINANCEIRO, LIDER DE VENDAS, LIDER DE COBRANCA |
| Inserção | Usuário autenticado (registra o próprio evento) |
| RLS | Policies específicas para cada tabela de auditoria |

---

## REGRA AUD-005: EVENTOS POR MÓDULO

### Documentos
| event_type | Descrição |
|------------|-----------|
| document.download | Download de versão de documento |
| document.create | Criação de documento |
| document.update | Atualização de metadados |
| document.delete | Exclusão (soft delete) |
| document.archive | Arquivamento |
| document.restore | Restauração |
| document.share | Compartilhamento |

### Funcionários
| event_type | Descrição |
|------------|-----------|
| employee.create | Criação de funcionário |
| employee.update | Atualização de dados |
| employee.disable | Desativação de acesso |
| session.revoke | Revogação de sessão |
| permission.change | Alteração de permissão |

### Comunicação
| event_type | Descrição |
|------------|-----------|
| message.sent | Mensagem enviada |
| conversation.assigned | Conversa atribuída |
| conversation.transferred | Conversa transferida |
| conversation.closed | Conversa fechada |

---

## REFERÊNCIAS

- ARCHITECTURE_BASELINE.md (Seção 17)
- MIGRATION: 00010 a 00014 (criam tabelas de auditoria)
- DOMAIN: `src/modules/*/domain/rules.ts`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
