begin;

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

do $$ begin
  create type customer_status as enum (
    'active','inactive','blocked','cancelled','pending_review','archived'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type enrollment_status as enum (
    'active','inactive','cancelled','pending_review','archived'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type dependent_status as enum (
    'active','inactive','removed','pending_review'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type customer_contact_type as enum ('phone','whatsapp','email');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type customer_address_type as enum (
    'residential','billing','correspondence','other'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type customer_document_status as enum (
    'active','rejected','archived','pending_review'
  );
exception when duplicate_object then null;
end $$;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  social_name text,
  cpf text,
  birth_date date,
  status customer_status not null default 'active',
  source_system text not null default 'klaws',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ck_customers_cpf_digits check (cpf is null or cpf ~ '^[0-9]{11}$')
);

create unique index if not exists uq_customers_cpf
on public.customers(cpf)
where cpf is not null and status <> 'archived';

create index if not exists ix_customers_full_name_trgm
on public.customers using gin (full_name gin_trgm_ops);

create table if not exists public.customer_enrollments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  enrollment_number text not null,
  status enrollment_status not null default 'active',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  source_system text not null,
  external_id text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_customer_enrollment_number
on public.customer_enrollments(enrollment_number);

create table if not exists public.customer_dependents (
  id uuid primary key default gen_random_uuid(),
  customer_enrollment_id uuid not null references public.customer_enrollments(id),
  full_name text not null,
  cpf text,
  birth_date date,
  relationship_type text not null,
  status dependent_status not null default 'active',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  source_system text not null default 'klaws',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_customer_dependents_active_logical
on public.customer_dependents (
  customer_enrollment_id,
  lower(full_name),
  coalesce(cpf, ''),
  coalesce(birth_date, date '1900-01-01')
)
where status = 'active';

create table if not exists public.customer_contacts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  contact_type customer_contact_type not null,
  contact_value text not null,
  normalized_value text not null,
  is_primary boolean not null default false,
  is_verified boolean not null default false,
  consent_at timestamptz,
  source_system text not null default 'klaws',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_customer_contacts_active
on public.customer_contacts(customer_id, contact_type, normalized_value)
where archived_at is null;

create unique index if not exists uq_customer_primary_contact_per_type
on public.customer_contacts(customer_id, contact_type)
where is_primary = true and archived_at is null;

create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  address_type customer_address_type not null,
  postal_code text not null,
  street text not null,
  number text not null,
  complement text,
  district text not null,
  city text not null,
  state text not null,
  country text not null default 'BR',
  is_primary boolean not null default false,
  valid_from timestamptz not null default now(),
  valid_until timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_customer_primary_address_per_type
on public.customer_addresses(customer_id, address_type)
where is_primary = true and archived_at is null;

create table if not exists public.customer_documents (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  document_type text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  sha256 text not null,
  drive_file_id text not null,
  drive_folder_id text not null,
  uploaded_by_employee_id uuid references auth.users(id) on delete set null,
  status customer_document_status not null default 'active',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_customer_document_hash
on public.customer_documents(customer_id, sha256)
where archived_at is null;

create table if not exists public.customer_notes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  note_type text not null,
  content text not null,
  visibility_level text not null default 'operational',
  created_by_employee_id uuid references auth.users(id) on delete set null,
  archived_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.customer_status_history (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  previous_status customer_status,
  new_status customer_status not null,
  reason text not null,
  changed_by_employee_id uuid references auth.users(id) on delete set null,
  source_system text not null default 'klaws',
  created_at timestamptz not null default now()
);

create table if not exists public.customer_integration_references (
  id uuid primary key default gen_random_uuid(),
  customer_enrollment_id uuid not null references public.customer_enrollments(id),
  source_system text not null,
  external_id text not null,
  payload_hash text,
  last_synced_at timestamptz,
  last_sync_status text,
  last_sync_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(source_system, external_id)
);

create or replace function public.prevent_enrollment_number_update()
returns trigger language plpgsql as $$
begin
  if new.enrollment_number is distinct from old.enrollment_number then
    raise exception 'ENROLLMENT_IMMUTABLE';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_enrollment_number_update
on public.customer_enrollments;

create trigger trg_prevent_enrollment_number_update
before update on public.customer_enrollments
for each row execute function public.prevent_enrollment_number_update();

alter table public.customers enable row level security;
alter table public.customer_enrollments enable row level security;
alter table public.customer_dependents enable row level security;
alter table public.customer_contacts enable row level security;
alter table public.customer_addresses enable row level security;
alter table public.customer_documents enable row level security;
alter table public.customer_notes enable row level security;
alter table public.customer_status_history enable row level security;
alter table public.customer_integration_references enable row level security;

-- RPC: change customer status atomically with history
create or replace function public.change_customer_status(
  p_customer_id uuid,
  p_new_status customer_status,
  p_reason text,
  p_actor_employee_id uuid,
  p_source_system text default 'klaws'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_previous_status customer_status;
begin
  select status into v_previous_status
  from public.customers
  where id = p_customer_id
  for update;

  if not found then
    raise exception 'CUSTOMER_NOT_FOUND';
  end if;

  insert into public.customer_status_history(
    customer_id, previous_status, new_status, reason,
    changed_by_employee_id, source_system
  ) values (
    p_customer_id, v_previous_status, p_new_status, p_reason,
    p_actor_employee_id, p_source_system
  );

  update public.customers
  set status = p_new_status, updated_at = now()
  where id = p_customer_id;
end;
$$;

-- RLS policies

create policy "customers_select" on public.customers for select
  using (auth.role() = 'authenticated');

create policy "customers_insert" on public.customers for insert
  with check (auth.role() = 'authenticated');

create policy "customers_update" on public.customers for update
  using (auth.role() = 'authenticated');

create policy "customer_enrollments_select" on public.customer_enrollments for select
  using (auth.role() = 'authenticated');

create policy "customer_enrollments_insert" on public.customer_enrollments for insert
  with check (auth.role() = 'authenticated');

create policy "customer_enrollments_update" on public.customer_enrollments for update
  using (auth.role() = 'authenticated');

create policy "customer_dependents_select" on public.customer_dependents for select
  using (auth.role() = 'authenticated');

create policy "customer_dependents_insert" on public.customer_dependents for insert
  with check (auth.role() = 'authenticated');

create policy "customer_dependents_update" on public.customer_dependents for update
  using (auth.role() = 'authenticated');

create policy "customer_contacts_select" on public.customer_contacts for select
  using (auth.role() = 'authenticated');

create policy "customer_contacts_insert" on public.customer_contacts for insert
  with check (auth.role() = 'authenticated');

create policy "customer_contacts_update" on public.customer_contacts for update
  using (auth.role() = 'authenticated');

create policy "customer_addresses_select" on public.customer_addresses for select
  using (auth.role() = 'authenticated');

create policy "customer_addresses_insert" on public.customer_addresses for insert
  with check (auth.role() = 'authenticated');

create policy "customer_addresses_update" on public.customer_addresses for update
  using (auth.role() = 'authenticated');

create policy "customer_documents_select" on public.customer_documents for select
  using (auth.role() = 'authenticated');

create policy "customer_documents_insert" on public.customer_documents for insert
  with check (auth.role() = 'authenticated');

create policy "customer_documents_update" on public.customer_documents for update
  using (auth.role() = 'authenticated');

create policy "customer_notes_select" on public.customer_notes for select
  using (auth.role() = 'authenticated');

create policy "customer_notes_insert" on public.customer_notes for insert
  with check (auth.role() = 'authenticated');

create policy "customer_status_history_select" on public.customer_status_history for select
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','LIDER DE VENDAS','LIDER DE COBRANCA','ASSISTENTE FINANCEIRO']));

create policy "customer_status_history_insert" on public.customer_status_history for insert
  with check (auth.role() = 'authenticated');

create policy "customer_integration_references_select" on public.customer_integration_references for select
  using (auth.role() = 'authenticated');

create policy "customer_integration_references_insert" on public.customer_integration_references for insert
  with check (auth.role() = 'authenticated');

commit;
