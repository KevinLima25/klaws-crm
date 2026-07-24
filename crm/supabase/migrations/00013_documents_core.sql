begin;

create extension if not exists pgcrypto;

do $$ begin
  create type document_status as enum (
    'pending_upload','active','processing','pending_review','rejected','archived','deleted','failed'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type document_processing_status as enum (
    'queued','running','completed','failed','skipped'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type document_processing_type as enum (
    'ocr','classification','field_extraction','validation','summary','type_detection','comprovante_conference','alert_generation'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type document_link_type as enum (
    'attachment','cover','proof','contract','report','temporary','artifact'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type document_share_type as enum (
    'public_link','internal_link','temporary_download'
  );
exception when duplicate_object then null;
end $$;

create table if not exists public.document_folders (
  id uuid primary key default gen_random_uuid(),
  parent_folder_id uuid references public.document_folders(id),
  name text not null,
  folder_type text not null default 'generic',
  drive_folder_id text,
  is_system boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  folder_id uuid references public.document_folders(id),
  document_type text not null,
  title text not null,
  status document_status not null default 'pending_upload',
  classification text,
  current_version_number integer not null default 0,
  source_system text not null default 'klaws',
  created_by_employee_id uuid,
  archived_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_documents_status on public.documents(status);
create index if not exists idx_documents_folder on public.documents(folder_id);
create index if not exists idx_documents_created_desc on public.documents(created_at desc);

create table if not exists public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id),
  version_number integer not null,
  drive_file_id text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check(size_bytes>=0),
  sha256 text not null check(sha256 ~ '^[a-f0-9]{64}$'),
  origin text not null,
  reason text,
  created_by_employee_id uuid,
  created_at timestamptz not null default now(),
  unique(document_id, version_number)
);

create index if not exists idx_document_versions_sha on public.document_versions(sha256);
create index if not exists idx_document_versions_doc on public.document_versions(document_id, version_number desc);

create table if not exists public.document_links (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id),
  entity_type text not null,
  entity_id uuid not null,
  link_type text not null default 'attachment',
  created_by_employee_id uuid,
  created_at timestamptz not null default now(),
  unique(document_id, entity_type, entity_id, link_type)
);

create index if not exists idx_document_links_entity on public.document_links(entity_type, entity_id);

create table if not exists public.document_tags (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.document_tag_links (
  document_id uuid not null references public.documents(id),
  tag_id uuid not null references public.document_tags(id),
  created_at timestamptz not null default now(),
  primary key (document_id, tag_id)
);

create table if not exists public.document_processing (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id),
  document_version_id uuid not null references public.document_versions(id),
  processing_type text not null,
  provider text not null,
  model text,
  status document_processing_status not null default 'queued',
  confidence numeric,
  input_hash text not null,
  output_json jsonb,
  output_drive_file_id text,
  cost_amount numeric,
  duration_ms bigint,
  review_required boolean not null default false,
  reviewed_by_employee_id uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_document_processing_status on public.document_processing(status);
create index if not exists idx_document_processing_doc on public.document_processing(document_id);

create table if not exists public.document_audit_events (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references public.documents(id),
  document_version_id uuid references public.document_versions(id),
  actor_employee_id uuid,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_document_audit_doc on public.document_audit_events(document_id);
create index if not exists idx_document_audit_created on public.document_audit_events(created_at desc);

create table if not exists public.document_shares (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id),
  share_type text not null,
  token_hash text,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_by_employee_id uuid not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_document_shares_expires on public.document_shares(expires_at);

create or replace function public.prevent_document_deleted_version()
returns trigger language plpgsql as $$
begin
  if (select status from public.documents where id = new.document_id) = 'deleted' then
    raise exception 'DOCUMENT_ALREADY_DELETED';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_document_deleted_version on public.document_versions;
create trigger trg_prevent_document_deleted_version
before insert on public.document_versions
for each row execute function public.prevent_document_deleted_version();

alter table public.document_folders enable row level security;
alter table public.documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.document_links enable row level security;
alter table public.document_tags enable row level security;
alter table public.document_tag_links enable row level security;
alter table public.document_processing enable row level security;
alter table public.document_audit_events enable row level security;
alter table public.document_shares enable row level security;

create policy "document_folders_select" on public.document_folders for select
  using (auth.role() = 'authenticated');

create policy "document_folders_manage" on public.document_folders for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "document_folders_manage" on public.document_folders for update
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "documents_select" on public.documents for select
  using (auth.role() = 'authenticated');

create policy "documents_insert" on public.documents for insert
  with check (auth.role() = 'authenticated');

create policy "documents_update" on public.documents for update
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO','LIDER VENDAS','LIDER COBRANCA']));

create policy "documents_delete" on public.documents for delete
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "document_versions_select" on public.document_versions for select
  using (auth.role() = 'authenticated');

create policy "document_versions_insert" on public.document_versions for insert
  with check (auth.role() = 'authenticated');

create policy "document_links_select" on public.document_links for select
  using (auth.role() = 'authenticated');

create policy "document_links_insert" on public.document_links for insert
  with check (auth.role() = 'authenticated');

create policy "document_links_delete" on public.document_links for delete
  using (auth.role() = 'authenticated');

create policy "document_tags_select" on public.document_tags for select
  using (auth.role() = 'authenticated');

create policy "document_tags_manage" on public.document_tags for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "document_tag_links_select" on public.document_tag_links for select
  using (auth.role() = 'authenticated');

create policy "document_tag_links_manage" on public.document_tag_links for insert
  with check (auth.role() = 'authenticated');

create policy "document_tag_links_manage" on public.document_tag_links for delete
  using (auth.role() = 'authenticated');

create policy "document_processing_select" on public.document_processing for select
  using (auth.role() = 'authenticated');

create policy "document_processing_insert" on public.document_processing for insert
  with check (auth.role() = 'authenticated');

create policy "document_processing_update" on public.document_processing for update
  using (auth.role() = 'authenticated');

create policy "document_audit_events_select" on public.document_audit_events for select
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "document_audit_events_insert" on public.document_audit_events for insert
  with check (auth.role() = 'authenticated');

create policy "document_shares_select" on public.document_shares for select
  using (auth.role() = 'authenticated');

create policy "document_shares_insert" on public.document_shares for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "document_shares_update" on public.document_shares for update
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

commit;
