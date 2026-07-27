# REGRAS DE NEGÓCIO — TIMELINE E DOCUMENTOS

**Documento ID:** DOC-0040
**Nome:** TIMELINE_BUSINESS_RULES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Definir as regras de negócio para timelines, documentos e comunicação no KLAWS CRM.

---

## REGRA TIM-001: TIMELINE DE CLIENTE

| Campo | Descrição |
|-------|-----------|
| **Endpoint** | `GET /api/v1/customers/[id]/timeline` |
| **Conteúdo** | Eventos do cliente ordenados cronologicamente |
| **Exemplos** | Mudanças de status, criação de contatos, documentos anexados |

---

## REGRA TIM-002: TIMELINE DE DOCUMENTO

| Campo | Descrição |
|-------|-----------|
| **Endpoint** | `GET /api/v1/documents/[id]/timeline` |
| **Fonte** | `document_audit_events` |
| **Conteúdo** | Versões, processamentos, compartilhamentos |

---

## REGRA DOC-001: CICLO DE VIDA DO DOCUMENTO

```
pending_upload → active ↔ processing → pending_review → active
                                                       → rejected
                  active → archived
                  active → deleted
```

| Transição | Regra |
|-----------|-------|
| pending_upload → active | Upload do arquivo concluído |
| active → processing | Processamento (OCR, classificação) iniciado |
| processing → pending_review | Processamento concluído, aguardando revisão |
| pending_review → active | Revisão aprovada |
| pending_review → rejected | Revisão rejeitada |
| active → archived | Arquivamento manual |
| active → deleted | Exclusão (soft delete com deleted_at) |

---

## REGRA DOC-002: VERSIONAMENTO

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `document_versions` |
| **Regras** | 1. Version_number é sequencial por documento<br/>2. SHA-256 é obrigatório e validado (formato: [a-f0-9]{64})<br/>3. drive_file_id é o path no Supabase Storage<br/>4. Uma versão não pode ser adicionada a documento deletado (trigger) |
| **Unique** | (document_id, version_number) |

---

## REGRA DOC-003: UPLOAD

| Campo | Descrição |
|-------|-----------|
| **API** | `POST /api/v1/documents/[id]/versions` |
| **Body** | driveFileId (obrigatório), fileName, mimeType, sizeBytes, sha256 |
| **Regra** | O upload do arquivo para o Storage deve ocorrer ANTES da chamada à API |
| **Tamanho** | limitado pelo Express body-parser (50MB) |

---

## REGRA DOC-004: DOWNLOAD

| Campo | Descrição |
|-------|-----------|
| **API** | `GET /api/v1/documents/[id]/versions/[versionId]/download` |
| **Fluxo** | 1. Autenticação via cookie SSR<br/>2. Busca versão (drive_file_id)<br/>3. Download do Storage<br/>4. Retorna arquivo com headers Content-Type, Content-Disposition |
| **Auditoria** | Evento document.download registrado |

---

## REGRA DOC-005: PROCESSAMENTO

| Campo | Descrição |
|-------|-----------|
| **Tabela** | `document_processing` |
| **Tipos** | ocr, classification, field_extraction, validation, summary, type_detection, comprovante_conference, alert_generation |
| **Callback** | Processamento externo (n8n) pode chamar `POST /api/v1/internal/documents/processing/callback` |

---

## REGRA COM-001: ESTADOS DA CONVERSA

```
new → identifying → routing → queued → assigned → in_service
                                                    ↓
                                          waiting_customer ↔ waiting_internal
                                                    ↓
                                              transferred → assigned
                                              closed
```

---

## REGRA COM-002: ATRIBUIÇÃO DE CONVERSA

| Campo | Descrição |
|-------|-----------|
| **Função** | `communication_assign_conversation()` (RPC — idempotente via event_key) |
| **Regras** | 1. Uma conversa tem no máximo 1 assignment ativo<br/>2. Atribuição pode ser transferida<br/>3. Queues controlam a ordem de atendimento |

---

## REGRA COM-003: MENSAGENS

| Campo | Descrição |
|-------|-----------|
| **Tipos** | text, image, document, audio, video, location, system, template |
| **Direção** | inbound, outbound |
| **Sender** | customer, ai, employee, system |
| **Idempotência** | provider_message_id (unique por channel) + idempotency_key |

---

## REFERÊNCIAS

- MIGRATION: 00010 (comunicação), 00013 (documentos)
- MÓDULOS: src/modules/documents/, src/modules/communication/
- API: src/app/api/v1/documents/, src/app/api/v1/communication/

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
