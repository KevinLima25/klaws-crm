# CUSTOMER — DATABASE SPEC

## 1. Tabelas propostas

### customers

- `id uuid pk`
- `full_name text`
- `social_name text nullable`
- `cpf text nullable`
- `birth_date date nullable`
- `status text`
- `source_system text`
- timestamps

### customer_enrollments

- `id uuid pk`
- `customer_id uuid fk`
- `enrollment_number text unique`
- `status text`
- `started_at timestamptz`
- `ended_at timestamptz nullable`
- `source_system text`
- `external_id text nullable`
- timestamps

### customer_dependents

- `id uuid pk`
- `customer_enrollment_id uuid fk`
- `full_name text`
- `cpf text nullable`
- `birth_date date nullable`
- `relationship_type text`
- `status text`
- `started_at timestamptz`
- `ended_at timestamptz nullable`
- timestamps

### customer_contacts

- `id uuid pk`
- `customer_id uuid fk`
- `contact_type text`
- `contact_value text`
- `normalized_value text`
- `is_primary boolean`
- `is_verified boolean`
- `source_system text`
- timestamps

### customer_addresses

- `id uuid pk`
- `customer_id uuid fk`
- `address_type text`
- `postal_code text`
- `street text`
- `number text`
- `complement text nullable`
- `district text`
- `city text`
- `state text`
- `country text`
- `is_primary boolean`
- timestamps

### customer_documents

- `id uuid pk`
- `customer_id uuid fk`
- `document_type text`
- `file_name text`
- `mime_type text`
- `size_bytes bigint`
- `sha256 text`
- `drive_file_id text`
- `drive_folder_id text`
- `uploaded_by_employee_id uuid`
- `status text`
- timestamps

### customer_notes

- `id uuid pk`
- `customer_id uuid fk`
- `note_type text`
- `content text`
- `visibility_level text`
- `created_by_employee_id uuid`
- timestamps

### customer_status_history

- `id uuid pk`
- `customer_id uuid fk`
- `previous_status text nullable`
- `new_status text`
- `reason text`
- `changed_by_employee_id uuid nullable`
- `source_system text`
- `created_at timestamptz`

### customer_integration_references

- `id uuid pk`
- `customer_enrollment_id uuid fk`
- `source_system text`
- `external_id text`
- `payload_hash text nullable`
- `last_synced_at timestamptz nullable`
- `last_sync_status text nullable`
- timestamps

## 2. Constraints

- matrícula única e imutável;
- CPF normalizado;
- apenas um contato principal por tipo;
- apenas um endereço principal por tipo;
- dependente ativo não deve ser duplicado logicamente;
- documento exige referência válida no Drive;
- status controlado por enum ou check;
- vínculos históricos não devem ser apagados fisicamente.

## 3. Índices

```sql
create unique index uq_customer_enrollment_number
on customer_enrollments (enrollment_number);

create index ix_customers_cpf
on customers (cpf);

create index ix_customers_name
on customers using gin (to_tsvector('simple', full_name));

create index ix_customer_contacts_normalized
on customer_contacts (normalized_value);

create index ix_customer_dependents_enrollment
on customer_dependents (customer_enrollment_id, status);

create index ix_customer_documents_customer
on customer_documents (customer_id, created_at desc);
```

## 4. Imutabilidade da matrícula

Implementar trigger ou função que:

- bloqueie update do número;
- permita apenas fluxo técnico autorizado;
- gere auditoria;
- nunca reutilize valor anterior.

## 5. RLS

- atendente lê clientes conforme escopo operacional;
- líder acessa histórico completo;
- gestão acessa relatórios autorizados;
- SUPER ADMIN acessa tecnicamente;
- integrações usam service role ou autenticação máquina a máquina;
- nenhuma política individual por usuário.

## 6. Soft delete

Preferir:

- status;
- archived_at;
- ended_at.

Evitar exclusão física de registros de negócio.
