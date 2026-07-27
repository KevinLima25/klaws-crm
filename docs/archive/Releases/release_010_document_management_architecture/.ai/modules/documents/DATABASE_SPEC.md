# DOCUMENTS — DATABASE SPEC

## Tabelas propostas

### document_folders
- `id uuid pk`
- `parent_folder_id uuid nullable`
- `name text`
- `folder_type text`
- `drive_folder_id text`
- `is_system boolean`
- `is_active boolean`
- timestamps

### documents
- `id uuid pk`
- `folder_id uuid nullable`
- `document_type text`
- `title text`
- `status text`
- `classification text`
- `current_version_number integer`
- `source_system text`
- `created_by_employee_id uuid nullable`
- `archived_at timestamptz nullable`
- `deleted_at timestamptz nullable`
- timestamps

### document_versions
- `id uuid pk`
- `document_id uuid fk`
- `version_number integer`
- `drive_file_id text`
- `file_name text`
- `mime_type text`
- `size_bytes bigint`
- `sha256 text`
- `origin text`
- `reason text nullable`
- `created_by_employee_id uuid nullable`
- timestamps

### document_links
- `id uuid pk`
- `document_id uuid fk`
- `entity_type text`
- `entity_id uuid`
- `link_type text`
- `created_by_employee_id uuid nullable`
- timestamps

### document_tags
- `id uuid pk`
- `code text unique`
- `name text`
- `is_active boolean`

### document_tag_links
- `document_id uuid fk`
- `tag_id uuid fk`
- primary key composta

### document_processing
- `id uuid pk`
- `document_id uuid fk`
- `document_version_id uuid fk`
- `processing_type text`
- `provider text`
- `model text nullable`
- `status text`
- `confidence numeric nullable`
- `input_hash text`
- `output_json jsonb nullable`
- `output_drive_file_id text nullable`
- `cost_amount numeric nullable`
- `duration_ms bigint nullable`
- `review_required boolean`
- `reviewed_by_employee_id uuid nullable`
- `reviewed_at timestamptz nullable`
- timestamps

### document_audit_events
- `id uuid pk`
- `document_id uuid nullable`
- `document_version_id uuid nullable`
- `actor_employee_id uuid nullable`
- `event_type text`
- `payload jsonb`
- `created_at timestamptz`

### document_shares
- `id uuid pk`
- `document_id uuid fk`
- `share_type text`
- `token_hash text nullable`
- `expires_at timestamptz`
- `revoked_at timestamptz nullable`
- `created_by_employee_id uuid`
- timestamps

## Constraints

- versão única por documento;
- `current_version_number` coerente;
- hash obrigatório;
- Drive file id obrigatório em versão ativa;
- vínculo único por contexto;
- share sempre expira;
- documento deletado não pode receber nova versão;
- artefato derivado não substitui original.

## Índices

- hash por versão;
- entity_type + entity_id;
- status;
- folder_id;
- processing status;
- expires_at;
- created_at desc.

## RLS

- leitura conforme cargo e contexto do vínculo;
- upload conforme permissão;
- download conforme permissão;
- auditoria restrita;
- processamento interno por service role;
- nenhuma permissão individual.
