# BANCO DE DADOS — DOCUMENTOS

**Documento ID:** DOC-0096
**Nome:** DOCUMENTS_TABLES
**Versão:** 1.0.0
**Status:** APPROVED

---

## OBJETIVO

Documentar as tabelas do módulo de documentos (migration 00013).

---

## ENUMS (5)

| Enum | Valores |
|------|---------|
| document_status | pending_upload, active, processing, pending_review, rejected, archived, deleted, failed |
| document_processing_status | queued, running, completed, failed, skipped |
| document_processing_type | ocr, classification, field_extraction, validation, summary, type_detection, comprovante_conference, alert_generation |
| document_link_type | attachment, cover, proof, contract, report, temporary, artifact |
| document_share_type | public_link, internal_link, temporary_download |

---

## TABELAS (9)

### documents
Tabela principal.

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK |
| folder_id | UUID | FK → document_folders |
| document_type | TEXT | NOT NULL |
| title | TEXT | NOT NULL |
| status | document_status | DEFAULT 'pending_upload' |
| current_version_number | INTEGER | DEFAULT 0 |
| classification | TEXT | |
| source_system | TEXT | DEFAULT 'klaws' |
| archived_at | TIMESTAMPTZ | |
| deleted_at | TIMESTAMPTZ | |

### document_versions
Versões dos documentos.

| Coluna | Tipo | Restrições |
|--------|------|------------|
| id | UUID | PK |
| document_id | UUID | FK → documents |
| version_number | INTEGER | NOT NULL |
| drive_file_id | TEXT | NOT NULL (path no Storage) |
| file_name | TEXT | NOT NULL |
| mime_type | TEXT | NOT NULL |
| size_bytes | BIGINT | CHECK (>= 0) |
| sha256 | TEXT | NOT NULL, CHECK (~ '^[a-f0-9]{64}$') |
| origin | TEXT | NOT NULL |

**Unique:** (document_id, version_number)

### document_folders
Pastas (auto-referencial).

### document_tags / document_tag_links
Tags (N:N com documentos).

### document_links
Vínculos com entidades (customer, enrollment, etc.).

### document_shares
Compartilhamentos temporários.

### document_processing
Processamentos (OCR, classificação, extração).

### document_audit_events
Auditoria.

---

## TRIGGERS

- `trg_prevent_document_deleted_version` — BEFORE INSERT, impede adicionar versão a documento deletado.

---

## POLICIES RLS

- SELECT: authenticated role
- INSERT: authenticated role
- UPDATE/DELETE: authenticated AND cargo IN ('GERENTE','ASSISTENTE FINANCEIRO','LIDER VENDAS','LIDER COBRANCA')

---

## FLUXOS

### Upload
```
1. Arquivo enviado ao Storage (externo)
2. POST /api/v1/documents/{id}/versions com drive_file_id
3. INSERT em document_versions
4. UPDATE documents.current_version_number
```

### Download
```
1. GET /api/v1/documents/{id}/versions/{vid}/download
2. SELECT version (drive_file_id)
3. SupabaseStorageDrive.download(fileId)
4. Response com arquivo
```

---

## REFERÊNCIAS

- Migration: `00013_documents_core.sql`
- Módulo: `src/modules/documents/`

---

## HISTÓRICO

| Versão | Data | Descrição |
|--------|------|-----------|
| 1.0.0 | 2026-07-24 | Criação do documento |

---

*Fim do documento.*
