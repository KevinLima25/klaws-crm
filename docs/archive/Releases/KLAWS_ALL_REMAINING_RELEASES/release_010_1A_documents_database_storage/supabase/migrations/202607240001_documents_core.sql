begin;
create extension if not exists pgcrypto;

create table if not exists public.document_folders(
 id uuid primary key default gen_random_uuid(),
 parent_folder_id uuid references public.document_folders(id),
 name text not null, drive_folder_id text, is_system boolean not null default false,
 created_at timestamptz not null default now()
);

create table if not exists public.documents(
 id uuid primary key default gen_random_uuid(),
 folder_id uuid references public.document_folders(id),
 document_type text not null, title text not null,
 status text not null default 'pending_upload',
 current_version_number integer not null default 0,
 created_by_employee_id uuid, archived_at timestamptz, deleted_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.document_versions(
 id uuid primary key default gen_random_uuid(),
 document_id uuid not null references public.documents(id),
 version_number integer not null, drive_file_id text not null,
 file_name text not null, mime_type text not null,
 size_bytes bigint not null check(size_bytes>=0),
 sha256 text not null check(sha256 ~ '^[a-f0-9]{64}$'),
 origin text not null, reason text, created_by_employee_id uuid,
 created_at timestamptz not null default now(),
 unique(document_id,version_number)
);

create index if not exists idx_document_versions_sha on public.document_versions(sha256);

create table if not exists public.document_links(
 id uuid primary key default gen_random_uuid(),
 document_id uuid not null references public.documents(id),
 entity_type text not null, entity_id uuid not null,
 link_type text not null default 'attachment',
 created_by_employee_id uuid, created_at timestamptz not null default now(),
 unique(document_id,entity_type,entity_id,link_type)
);

create table if not exists public.document_processing(
 id uuid primary key default gen_random_uuid(),
 document_id uuid not null references public.documents(id),
 document_version_id uuid not null references public.document_versions(id),
 processing_type text not null, provider text not null, model text,
 status text not null default 'queued', confidence numeric,
 input_hash text not null, output_json jsonb, output_drive_file_id text,
 cost_amount numeric, duration_ms bigint, review_required boolean not null default false,
 reviewed_by_employee_id uuid, reviewed_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.document_audit_events(
 id uuid primary key default gen_random_uuid(),
 document_id uuid references public.documents(id),
 document_version_id uuid references public.document_versions(id),
 actor_employee_id uuid, event_type text not null,
 payload jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);

alter table public.documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.document_links enable row level security;
alter table public.document_processing enable row level security;
alter table public.document_audit_events enable row level security;
commit;
