begin;

create extension if not exists pgcrypto;

do $$ begin
  create type communication_conversation_status as enum (
    'new','identifying','routing','queued','assigned','in_service',
    'waiting_customer','waiting_internal','transferred','closed','cancelled'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type communication_conversation_mode as enum (
    'ai_triage','queued','human','closed'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type communication_message_direction as enum ('inbound','outbound');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type communication_sender_type as enum ('customer','ai','employee','system');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type communication_message_type as enum (
    'text','image','document','audio','video','location','system','template'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type communication_delivery_status as enum (
    'pending','sent','delivered','read','failed'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type communication_queue_entry_status as enum (
    'waiting','called','assigned','transferred','cancelled','completed'
  );
exception when duplicate_object then null;
end $$;

-- Helper function for RLS: checks if the authenticated user has one of the given cargos
create or replace function public.communication_has_cargo(target_cargos text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.funcionarios
    where email = auth.email()
    and cargo = any(target_cargos)
  );
$$;

-- Departments
create table if not exists public.communication_departments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Channels (WhatsApp, etc.)
create table if not exists public.communication_channels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  provider text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Contacts (external phone numbers linked to channels)
create table if not exists public.communication_contacts (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.communication_channels(id),
  external_contact_id text not null,
  phone_e164 text,
  display_name text,
  customer_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(channel_id, external_contact_id)
);

-- Conversations
create table if not exists public.communication_conversations (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.communication_contacts(id),
  customer_enrollment_id uuid,
  department_id uuid references public.communication_departments(id),
  status communication_conversation_status not null default 'new',
  mode communication_conversation_mode not null default 'ai_triage',
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  last_message_at timestamptz not null default now(),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (status = 'closed' and mode = 'closed' and closed_at is not null)
    or status <> 'closed'
  )
);

-- Messages
create table if not exists public.communication_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.communication_conversations(id) on delete cascade,
  channel_id uuid not null references public.communication_channels(id),
  provider_message_id text,
  idempotency_key text,
  direction communication_message_direction not null,
  sender_type communication_sender_type not null,
  sender_employee_id uuid references auth.users(id) on delete set null,
  message_type communication_message_type not null,
  body_text text,
  document_id uuid,
  delivery_status communication_delivery_status not null default 'pending',
  provider_payload jsonb,
  sent_at timestamptz,
  received_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_communication_provider_message
on public.communication_messages(channel_id, provider_message_id)
where provider_message_id is not null;

create unique index if not exists uq_communication_message_idempotency
on public.communication_messages(idempotency_key)
where idempotency_key is not null;

-- Queues
create table if not exists public.communication_queues (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.communication_departments(id),
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  max_concurrent_per_employee integer not null default 5 check (max_concurrent_per_employee > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Queue entries
create table if not exists public.communication_queue_entries (
  id uuid primary key default gen_random_uuid(),
  queue_id uuid not null references public.communication_queues(id),
  conversation_id uuid not null references public.communication_conversations(id) on delete cascade,
  priority integer not null default 0,
  status communication_queue_entry_status not null default 'waiting',
  entered_at timestamptz not null default now(),
  called_at timestamptz,
  assigned_at timestamptz,
  left_at timestamptz,
  transfer_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_communication_active_queue_entry
on public.communication_queue_entries(conversation_id)
where status in ('waiting','called');

create index if not exists ix_communication_queue_waiting
on public.communication_queue_entries(queue_id, priority desc, entered_at)
where status = 'waiting';

-- Assignments
create table if not exists public.communication_assignments (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.communication_conversations(id) on delete cascade,
  employee_id uuid not null references auth.users(id),
  assignment_type text not null default 'primary',
  assigned_by_employee_id uuid references auth.users(id),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  end_reason text,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_communication_active_assignment
on public.communication_assignments(conversation_id)
where ended_at is null;

-- Events / Audit log
create table if not exists public.communication_events (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  event_type text not null,
  conversation_id uuid references public.communication_conversations(id) on delete cascade,
  actor_type text not null,
  actor_id uuid,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists ix_communication_conversations_status_department
on public.communication_conversations(status, department_id);

create index if not exists ix_communication_conversations_last_message
on public.communication_conversations(last_message_at desc);

create index if not exists ix_communication_messages_conversation_created
on public.communication_messages(conversation_id, created_at);

-- Functions

create or replace function public.communication_queue_position(p_conversation_id uuid)
returns integer
language sql
stable
as $$
  with current_entry as (
    select queue_id, priority, entered_at
    from public.communication_queue_entries
    where conversation_id = p_conversation_id
      and status = 'waiting'
    limit 1
  )
  select count(*)::integer + 1
  from public.communication_queue_entries q
  join current_entry c on c.queue_id = q.queue_id
  where q.status = 'waiting'
    and (
      q.priority > c.priority
      or (q.priority = c.priority and q.entered_at < c.entered_at)
    );
$$;

create or replace function public.communication_assign_conversation(
  p_conversation_id uuid,
  p_employee_id uuid,
  p_assigned_by_employee_id uuid,
  p_event_key text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_assignment_id uuid;
begin
  if exists (
    select 1 from public.communication_events where event_key = p_event_key
  ) then
    select id into v_assignment_id
    from public.communication_assignments
    where conversation_id = p_conversation_id and ended_at is null
    limit 1;
    return v_assignment_id;
  end if;

  perform 1
  from public.communication_conversations
  where id = p_conversation_id
  for update;

  if exists (
    select 1 from public.communication_assignments
    where conversation_id = p_conversation_id and ended_at is null
  ) then
    raise exception 'CONVERSATION_ALREADY_ASSIGNED';
  end if;

  update public.communication_queue_entries
  set status = 'assigned', assigned_at = now(), left_at = now(), updated_at = now()
  where conversation_id = p_conversation_id
    and status in ('waiting','called');

  insert into public.communication_assignments(
    conversation_id, employee_id, assigned_by_employee_id
  )
  values (
    p_conversation_id, p_employee_id, p_assigned_by_employee_id
  )
  returning id into v_assignment_id;

  update public.communication_conversations
  set status = 'assigned',
      mode = 'human',
      version = version + 1,
      updated_at = now()
  where id = p_conversation_id;

  insert into public.communication_events(
    event_key, event_type, conversation_id, actor_type, actor_id, payload
  )
  values (
    p_event_key, 'conversation.assigned', p_conversation_id,
    'employee', p_employee_id, jsonb_build_object('assignmentId', v_assignment_id)
  );

  return v_assignment_id;
end;
$$;

-- RLS

alter table public.communication_departments enable row level security;
alter table public.communication_channels enable row level security;
alter table public.communication_contacts enable row level security;
alter table public.communication_conversations enable row level security;
alter table public.communication_messages enable row level security;
alter table public.communication_queues enable row level security;
alter table public.communication_queue_entries enable row level security;
alter table public.communication_assignments enable row level security;
alter table public.communication_events enable row level security;

-- Departments: all authenticated can read; admin cargos can manage
create policy "communication_departments_select"
  on public.communication_departments for select
  using (auth.role() = 'authenticated');

create policy "communication_departments_manage"
  on public.communication_departments for insert
  with check (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "communication_departments_manage"
  on public.communication_departments for update
  using (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "communication_departments_manage"
  on public.communication_departments for delete
  using (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

-- Channels: all authenticated can read; admin cargos can manage
create policy "communication_channels_select"
  on public.communication_channels for select
  using (auth.role() = 'authenticated');

create policy "communication_channels_insert"
  on public.communication_channels for insert
  with check (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "communication_channels_update"
  on public.communication_channels for update
  using (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "communication_channels_delete"
  on public.communication_channels for delete
  using (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

-- Contacts: all authenticated can read and insert (system operations through API)
create policy "communication_contacts_select"
  on public.communication_contacts for select
  using (auth.role() = 'authenticated');

create policy "communication_contacts_insert"
  on public.communication_contacts for insert
  with check (auth.role() = 'authenticated');

create policy "communication_contacts_update"
  on public.communication_contacts for update
  using (auth.role() = 'authenticated');

-- Conversations: all authenticated can read and update (scoped by application layer)
create policy "communication_conversations_select"
  on public.communication_conversations for select
  using (auth.role() = 'authenticated');

create policy "communication_conversations_insert"
  on public.communication_conversations for insert
  with check (auth.role() = 'authenticated');

create policy "communication_conversations_update"
  on public.communication_conversations for update
  using (auth.role() = 'authenticated');

-- Messages: all authenticated can read and insert (when mode=human, enforced by application)
create policy "communication_messages_select"
  on public.communication_messages for select
  using (auth.role() = 'authenticated');

create policy "communication_messages_insert"
  on public.communication_messages for insert
  with check (auth.role() = 'authenticated');

-- Queues: all authenticated can read; leaders/admin can manage
create policy "communication_queues_select"
  on public.communication_queues for select
  using (auth.role() = 'authenticated');

create policy "communication_queues_manage"
  on public.communication_queues for insert
  with check (public.communication_has_cargo(array['GERENTE','LIDER DE VENDAS','LIDER DE COBRANCA','ASSISTENTE FINANCEIRO']));

create policy "communication_queues_manage"
  on public.communication_queues for update
  using (public.communication_has_cargo(array['GERENTE','LIDER DE VENDAS','LIDER DE COBRANCA','ASSISTENTE FINANCEIRO']));

create policy "communication_queues_manage"
  on public.communication_queues for delete
  using (public.communication_has_cargo(array['GERENTE','LIDER DE VENDAS','LIDER DE COBRANCA','ASSISTENTE FINANCEIRO']));

-- Queue entries: all authenticated can read; mutations via RPC functions
create policy "communication_queue_entries_select"
  on public.communication_queue_entries for select
  using (auth.role() = 'authenticated');

create policy "communication_queue_entries_insert"
  on public.communication_queue_entries for insert
  with check (auth.role() = 'authenticated');

create policy "communication_queue_entries_update"
  on public.communication_queue_entries for update
  using (auth.role() = 'authenticated');

-- Assignments: all authenticated can read; mutations via RPC
create policy "communication_assignments_select"
  on public.communication_assignments for select
  using (auth.role() = 'authenticated');

create policy "communication_assignments_insert"
  on public.communication_assignments for insert
  with check (auth.role() = 'authenticated');

create policy "communication_assignments_update"
  on public.communication_assignments for update
  using (auth.role() = 'authenticated');

-- Events: all authenticated can insert; leaders/admin can view full events
create policy "communication_events_select"
  on public.communication_events for select
  using (
    auth.role() = 'authenticated'
    and (
      public.communication_has_cargo(array['GERENTE','LIDER DE VENDAS','LIDER DE COBRANCA','ASSISTENTE FINANCEIRO'])
      or actor_id = auth.uid()
    )
  );

create policy "communication_events_insert"
  on public.communication_events for insert
  with check (auth.role() = 'authenticated');

-- Seed data

insert into public.communication_departments (code, name, description) values
  ('vendas', 'Vendas', 'Departamento de Vendas e Expansão'),
  ('cobranca', 'Cobrança', 'Departamento de Cobrança e Adimplência'),
  ('financeiro', 'Financeiro', 'Departamento Financeiro e Conciliação'),
  ('suporte', 'Suporte', 'Suporte e Pós-Vendas')
on conflict (code) do nothing;

insert into public.communication_channels (code, name, provider, is_active) values
  ('whatsapp_oficial', 'WhatsApp Oficial', 'waha', true)
on conflict (code) do nothing;

insert into public.communication_queues (department_id, code, name) 
select d.id, 'vendas_geral', 'Vendas — Geral'
from public.communication_departments d where d.code = 'vendas'
and not exists (select 1 from public.communication_queues where code = 'vendas_geral');

insert into public.communication_queues (department_id, code, name)
select d.id, 'cobranca_geral', 'Cobrança — Geral'
from public.communication_departments d where d.code = 'cobranca'
and not exists (select 1 from public.communication_queues where code = 'cobranca_geral');

insert into public.communication_queues (department_id, code, name)
select d.id, 'financeiro_geral', 'Financeiro — Geral'
from public.communication_departments d where d.code = 'financeiro'
and not exists (select 1 from public.communication_queues where code = 'financeiro_geral');

commit;
