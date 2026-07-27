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

create table if not exists public.communication_channels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  provider text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

create table if not exists public.communication_conversations (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.communication_contacts(id),
  customer_enrollment_id uuid,
  department_id uuid,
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

create table if not exists public.communication_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.communication_conversations(id) on delete cascade,
  channel_id uuid not null references public.communication_channels(id),
  provider_message_id text,
  idempotency_key text,
  direction communication_message_direction not null,
  sender_type communication_sender_type not null,
  sender_employee_id uuid,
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

create table if not exists public.communication_queues (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null,
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  max_concurrent_per_employee integer not null default 5 check (max_concurrent_per_employee > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

create table if not exists public.communication_assignments (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.communication_conversations(id) on delete cascade,
  employee_id uuid not null,
  assignment_type text not null default 'primary',
  assigned_by_employee_id uuid,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  end_reason text,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_communication_active_assignment
on public.communication_assignments(conversation_id)
where ended_at is null;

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

create index if not exists ix_communication_conversations_status_department
on public.communication_conversations(status, department_id);

create index if not exists ix_communication_conversations_last_message
on public.communication_conversations(last_message_at desc);

create index if not exists ix_communication_messages_conversation_created
on public.communication_messages(conversation_id, created_at);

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

alter table public.communication_channels enable row level security;
alter table public.communication_contacts enable row level security;
alter table public.communication_conversations enable row level security;
alter table public.communication_messages enable row level security;
alter table public.communication_queues enable row level security;
alter table public.communication_queue_entries enable row level security;
alter table public.communication_assignments enable row level security;
alter table public.communication_events enable row level security;

-- As políticas abaixo são intencionalmente bloqueadas por padrão.
-- O implementador deve conectá-las ao modelo oficial de autenticação e cargos
-- já existente no projeto, sem criar exceções individuais.

commit;
