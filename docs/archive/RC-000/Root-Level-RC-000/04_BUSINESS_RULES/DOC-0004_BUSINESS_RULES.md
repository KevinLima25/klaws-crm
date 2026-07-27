# BUSINESS RULES
**Documento:** DOC-0004
**Versão:** 1.0.0
**Status:** APPROVED
---

## 1. CUSTOMER LIFECYCLE

### 1.1 Estados do Cliente

O ciclo de vida do cliente é governado pelo enum `customer_status` na migration 00011:

- **active**: Cliente ativo com matrícula vigente. Pode realizar agendamentos, receber atendimento, anexar documentos.
- **inactive**: Cliente inativo temporariamente. Matrícula pode ter expirado. Não pode realizar agendamentos.
- **blocked**: Cliente bloqueado por motivo administrativo ou inadimplência. Atendimento restrito a cobrança.
- **cancelled**: Cliente cancelado. Matrícula rescindida. Dados mantidos para auditoria.
- **pending_review**: Cliente aguardando revisão manual. Suspeita de fraude ou documento inconsistente.
- **archived**: Cliente arquivado. Dados preservados mas ocultos das interfaces operacionais.

### 1.2 Regras de Transição de Status

Toda transição de estado deve ser registrada na tabela `customer_status_history` com reason, actor_employee_id e source_system. O RPC `change_customer_status()` da migration 00011 executa a transição atomicamente:

1. Um cliente **active** pode transicionar para qualquer outro estado.
2. Um cliente **blocked** só pode transicionar para **pending_review** ou **active** após revisão.
3. Um cliente **archived** não pode ser reativado sem ação administrativa (GERENTE ou ASSISTENTE FINANCEIRO).
4. Um cliente **cancelled** com matrículas ativas não pode ser cancelado. Matrículas devem ser encerradas primeiro.
5. A mudança de status é idempotente: se o novo status for igual ao anterior, o RPC ainda registra o histórico.

### 1.3 Matrículas (Enrollments)

- Um cliente pode ter múltiplas matrículas, mas cada matrícula tem número único (`uq_customer_enrollment_number`).
- O número da matrícula é imutável após criação (trigger `prevent_enrollment_number_update`).
- Matrículas possuem status próprio: active, inactive, cancelled, pending_review, archived.
- Dependentes são vinculados a matrículas, não diretamente a clientes.

### 1.4 Contatos

- Um cliente pode ter múltiplos contatos (phone, whatsapp, email).
- Apenas um contato por tipo pode ser primário (`uq_customer_primary_contact_per_type`).
- Contatos possuem consentimento explícito (`consent_at`) para LGPD.
- Contatos são normalizados (e.g., WhatsApp E.164, email minúsculo).

## 2. APPOINTMENT SCHEDULING RULES

### 2.1 Regras de Agendamento

- Agendamentos são governados pela migration 00014 (scheduling_core).
- Tipos de agendamento têm duração fixa em minutos.
- Regras de disponibilidade por dia da semana (weekday 0-6) com horário de início e fim.
- Limite máximo de agendamentos por dia configurável por regra.
- Conflito de horário: índice único `uq_appointment_slot` impede dois agendamentos no mesmo starts_at com status scheduled ou confirmed.

### 2.2 Estados do Compromisso

- **scheduled**: Agendado, aguardando confirmação.
- **confirmed**: Confirmado pelo sistema ou atendente.
- **in_progress**: Em andamento.
- **completed**: Concluído.
- **cancelled**: Cancelado com motivo obrigatório.
- **no_show**: Cliente não compareceu.

### 2.3 Regras de Cancelamento

- Cancelamento requer `cancellation_reason` obrigatório.
- Compromissos concluídos não podem ser cancelados.
- O google_event_id é opcional (Google Calendar não implementado). Agendamentos são gerenciados via DbCalendarAdapter (tabela appointments).

## 3. DOCUMENT MANAGEMENT RULES

### 3.1 Ciclo de Vida do Documento

- **pending_upload**: Registro criado mas arquivo ainda não enviado.
- **active**: Documento ativo e disponível.
- **processing**: Em processamento (OCR, classificação, etc.).
- **pending_review**: Aguardando revisão manual.
- **rejected**: Rejeitado após revisão.
- **archived**: Arquivado (não deletado).
- **deleted**: Marcado como deletado. Bloqueia novas versões (trigger `prevent_document_deleted_version`).
- **failed**: Processamento falhou.

### 3.2 Versionamento

- Documentos possuem versionamento completo via tabela `document_versions`.
- SHA256 é obrigatório e único por versão.
- Arquivos binários NUNCA são persistidos no banco de dados. Apenas metadados (drive_file_id, sha256, mime_type, size_bytes).
- O storage real é Supabase Storage (não Google Drive, apesar do nome do campo `drive_file_id`).

### 3.3 Processamento

- Tipos de processamento: ocr, classification, field_extraction, validation, summary, type_detection, comprovante_conference, alert_generation.
- OCR é executado pelo microserviço Tesseract (ocr-service).
- Processamento assíncrono com callback em `POST /api/v1/internal/documents/processing/callback`.

### 3.4 Compartilhamento

- Tipos de compartilhamento: public_link, internal_link, temporary_download.
- Compartilhamentos expiram obrigatoriamente (`expires_at`).
- Podem ser revogados antecipadamente.

## 4. RECONCILIATION RULES

### 4.1 Motor de Conciliação

O motor de conciliação (Sprint 2.3, motor_version 2.3.0) é determinístico com 8 regras:

1. **CONCILIADO_EXATO**: Valor e data idênticos entre comprovante e transação bancária.
2. **CONCILIADO_DOCUMENTO**: Correspondência por documento (OCR do comprovante).
3. **DIVERGENCIA_VALOR**: Valor difere dentro da tolerância configurada.
4. **DIVERGENCIA_DATA**: Data difere dentro da tolerância configurada.
5. **DIVERGENCIA_VALOR_DATA**: Valor e data diferem.
6. **AMBIGUO_MULTIPLOS_CANDIDATOS**: Múltiplas transações candidatas encontradas.
7. **DUPLICADO**: Comprovante já conciliado anteriormente.
8. **PENDENTE_SEM_CORRESPONDENCIA**: Nenhuma correspondência encontrada.

### 4.2 Regras de Idempotência

- Cada execução de conciliação possui `idempotencia_key` única.
- O índice único `idx_conciliacoes_idempotencia` impede duplicação.
- Lotes de execução são rastreados por UUID (`lote_execucao`).

### 4.3 Fontes de Dados

- Importações de arquivos (planilhas, extratos) via `importacoes`.
- Comprovantes processados por OCR via `comprovantes`.
- Transações bancárias via `bank_transactions`.
- Comprovantes de pagamento via `payment_receipts`.

## 5. COMMUNICATION STATE MACHINE

### 5.1 Estados da Conversa

A máquina de estados está implementada em `src/modules/communication/domain/state-machine.ts`:

```
new -> identifying -> routing -> queued -> assigned -> in_service <-> waiting_customer
                                                                    <-> waiting_internal
                                                                    -> transferred -> queued
                                                                    -> closed (terminal)
     -> cancelled (terminal)
```

Transições permitidas por estado:
- **new**: identifying, cancelled
- **identifying**: routing, cancelled
- **routing**: queued, cancelled
- **queued**: assigned, cancelled
- **assigned**: in_service, transferred, closed, cancelled
- **in_service**: waiting_customer, waiting_internal, transferred, closed
- **waiting_customer**: in_service, transferred, closed
- **waiting_internal**: in_service, transferred, closed
- **transferred**: queued
- **closed**: (terminal)
- **cancelled**: (terminal)

### 5.2 Modos de Conversa

- **ai_triage**: IA faz triagem inicial (identificação e roteamento).
- **queued**: Em fila aguardando atendente.
- **human**: Atendimento humano ativo. IA não responde (assertAiMayRespond bloqueia).
- **closed**: Conversa encerrada.

### 5.3 Regras de Atribuição

- Conversa pode ser atribuída a um funcionário via RPC `communication_assign_conversation`.
- Atribuição é idempotente (baseada em event_key).
- Uma conversa não pode ser atribuída se já tem atribuição ativa (CONVERSATION_ALREADY_ASSIGNED).
- Atribuição usa lock pessimista (SELECT FOR UPDATE).

### 5.4 Filas

- Departaamentos predefinidos: Vendas, Cobrança, Financeiro, Suporte.
- Filas: vendas_geral, cobranca_geral, financeiro_geral.
- Máximo de conversas simultâneas por atendente configurável.
- Posição na fila calculada pela RPC `communication_queue_position`.

## 6. RBAC AUTHORIZATION RULES

### 6.1 Roles (11)

- gerente, conciliador, assessor_parcerias, assistente_financeiro, lider_vendas, lider_cobranca
- coordenador_vendas, auxiliar_cobranca, pos_vendas, assessor_expansao, super_admin

### 6.2 Permissions (16)

- employee.read, employee.create, employee.update, employee.assign
- employee.auth.link, employee.auth.disable, security.session.revoke, security.audit.view
- communication.conversation.assign, communication.conversation.transfer, communication.conversation.close
- communication.queue.manage, customer.read, customer.create, customer.update, customer.documents.attach

### 6.3 Regras de Autorização

- Funcionários com cargo GERENTE ou ASSISTENTE FINANCEIRO têm acesso administrativo a todas as tabelas.
- LIDER DE VENDAS e LIDER DE COBRANCA têm acesso a documentos e operações do seu departamento.
- Todos os funcionários autenticados podem ler dados de clientes, conversas e agendamentos.
- Ações críticas (criar funcionário, alterar roles, gerenciar filas) são restritas a GERENTE e ASSISTENTE FINANCEIRO.
- Sessões e auditoria são visíveis apenas para o próprio funcionário ou admins.
- A RPC `communication_has_cargo` é a função central de verificação de autorização no banco.
- Regras de RLS são aplicadas em todas as 59 tabelas, combinando `auth.role() = 'authenticated'` com verificação de cargo.
