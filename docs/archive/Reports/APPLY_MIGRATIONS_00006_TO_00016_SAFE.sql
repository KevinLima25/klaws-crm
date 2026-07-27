-- ================================================================
-- APPLY MIGRATIONS 00006 TO 00016
-- Project: wbmljquydsatacqerlzv
-- Generated: 2026-07-24
-- Execute no SQL Editor do Supabase Dashboard
-- Ordem: 00006 → 00007 → 00008 → 00009 → 00010 → 00011 → 00012 → 00013 → 00014 → 00015 → 00016
-- ================================================================

-- ================================================================
-- MIGRATION 00006: create_conciliacoes
-- ================================================================

CREATE TABLE IF NOT EXISTS public.conciliacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  id_importacao_a UUID REFERENCES public.importacoes(id) ON DELETE SET NULL,
  id_importacao_b UUID REFERENCES public.importacoes(id) ON DELETE SET NULL,
  id_comprovante UUID REFERENCES public.comprovantes(id) ON DELETE SET NULL,

  status TEXT NOT NULL CHECK (status IN (
    'CONCILIADO_EXATO',
    'CONCILIADO_DOCUMENTO',
    'PENDENTE_SEM_CORRESPONDENCIA',
    'DIVERGENCIA_VALOR',
    'DIVERGENCIA_DATA',
    'DIVERGENCIA_VALOR_DATA',
    'AMBIGUO_MULTIPLOS_CANDIDATOS',
    'DUPLICADO',
    'DADOS_INSUFICIENTES',
    'PENDENTE_CONFERENCIA'
  )),

  regra_aplicada TEXT NOT NULL,
  campos_comparados JSONB DEFAULT '{}',
  divergencias JSONB DEFAULT '{}',

  valor_origem NUMERIC(14,2),
  valor_destino NUMERIC(14,2),
  diferenca_valor NUMERIC(14,2),
  data_origem DATE,
  data_destino DATE,

  idempotencia_key TEXT NOT NULL,
  lote_execucao UUID,

  conferido BOOLEAN NOT NULL DEFAULT false,
  conferido_por UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  motivo TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_conciliacoes_idempotencia
  ON public.conciliacoes (idempotencia_key);

CREATE INDEX IF NOT EXISTS idx_conciliacoes_id_importacao_a
  ON public.conciliacoes (id_importacao_a);

CREATE INDEX IF NOT EXISTS idx_conciliacoes_id_importacao_b
  ON public.conciliacoes (id_importacao_b);

CREATE INDEX IF NOT EXISTS idx_conciliacoes_id_comprovante
  ON public.conciliacoes (id_comprovante);

CREATE INDEX IF NOT EXISTS idx_conciliacoes_status
  ON public.conciliacoes (status);

CREATE INDEX IF NOT EXISTS idx_conciliacoes_lote
  ON public.conciliacoes (lote_execucao);

CREATE INDEX IF NOT EXISTS idx_conciliacoes_created_at
  ON public.conciliacoes (created_at);

ALTER TABLE public.conciliacoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can view all conciliacoes"
  ON public.conciliacoes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.funcionarios
      WHERE email = auth.email()
      AND cargo IN ('ASSISTENTE FINANCEIRO', 'GERENTE')
    )
  );

CREATE POLICY "Admin can insert conciliacoes"
  ON public.conciliacoes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.funcionarios
      WHERE email = auth.email()
      AND cargo IN ('ASSISTENTE FINANCEIRO', 'GERENTE')
    )
  );

CREATE POLICY "Admin can update conciliacoes"
  ON public.conciliacoes FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.funcionarios
      WHERE email = auth.email()
      AND cargo IN ('ASSISTENTE FINANCEIRO', 'GERENTE')
    )
  );

-- ================================================================
-- MIGRATION 00007: create_conciliacao_logs
-- ================================================================

CREATE TABLE IF NOT EXISTS public.conciliacao_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lote_execucao UUID NOT NULL,
  conciliacao_id UUID REFERENCES public.conciliacoes(id) ON DELETE CASCADE,
  acao TEXT NOT NULL,
  detalhes JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conciliacao_logs_lote
  ON public.conciliacao_logs (lote_execucao);

CREATE INDEX IF NOT EXISTS idx_conciliacao_logs_conciliacao
  ON public.conciliacao_logs (conciliacao_id);

ALTER TABLE public.conciliacao_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can view all logs"
  ON public.conciliacao_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.funcionarios
      WHERE email = auth.email()
      AND cargo IN ('ASSISTENTE FINANCEIRO', 'GERENTE')
    )
  );

CREATE POLICY "Admin can insert logs"
  ON public.conciliacao_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.funcionarios
      WHERE email = auth.email()
      AND cargo IN ('ASSISTENTE FINANCEIRO', 'GERENTE')
    )
  );

-- ================================================================
-- MIGRATION 00008: conciliacao_architecture_refactor
-- ================================================================

ALTER TABLE public.conciliacoes
  ADD COLUMN IF NOT EXISTS motor_version TEXT NOT NULL DEFAULT '2.3.0';

ALTER TABLE public.conciliacoes
  ADD COLUMN IF NOT EXISTS lote_importacao UUID,
  ADD COLUMN IF NOT EXISTS lote_conciliacao UUID,
  ADD COLUMN IF NOT EXISTS lote_ocr UUID,
  ADD COLUMN IF NOT EXISTS lote_whatsapp UUID;

ALTER TABLE public.conciliacoes
  DROP CONSTRAINT IF EXISTS conciliacoes_status_check;

ALTER TABLE public.conciliacoes
  ADD CONSTRAINT conciliacoes_status_check
  CHECK (status IN (
    'CONCILIADO_EXATO',
    'CONCILIADO_DOCUMENTO',
    'AGUARDANDO_DOCUMENTO',
    'PENDENTE_SEM_CORRESPONDENCIA',
    'DIVERGENCIA_VALOR',
    'DIVERGENCIA_DATA',
    'DIVERGENCIA_VALOR_DATA',
    'AMBIGUO_MULTIPLOS_CANDIDATOS',
    'DUPLICADO',
    'DADOS_INSUFICIENTES',
    'PENDENTE_CONFERENCIA'
  ));

CREATE INDEX IF NOT EXISTS idx_conciliacoes_motor_version
  ON public.conciliacoes (motor_version);

ALTER TABLE public.conciliacao_logs
  ADD COLUMN IF NOT EXISTS motor_version TEXT NOT NULL DEFAULT '2.3.0';

CREATE INDEX IF NOT EXISTS idx_conciliacao_logs_motor_version
  ON public.conciliacao_logs (motor_version);

-- ================================================================
-- MIGRATION 00009: create_rpc_get_conciliacao_status_counts
-- ================================================================

CREATE OR REPLACE FUNCTION public.get_conciliacao_status_counts()
RETURNS TABLE(status TEXT, count BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT c.status::TEXT, COUNT(*)::BIGINT
  FROM public.conciliacoes c
  GROUP BY c.status;
END;
$$;

-- ================================================================
-- MIGRATION 00010: communication_core
-- ================================================================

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

create table if not exists public.communication_departments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

alter table public.communication_departments enable row level security;
alter table public.communication_channels enable row level security;
alter table public.communication_contacts enable row level security;
alter table public.communication_conversations enable row level security;
alter table public.communication_messages enable row level security;
alter table public.communication_queues enable row level security;
alter table public.communication_queue_entries enable row level security;
alter table public.communication_assignments enable row level security;
alter table public.communication_events enable row level security;

create policy "communication_departments_select"
  on public.communication_departments for select
  using (auth.role() = 'authenticated');

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='communication_departments' AND policyname='communication_departments_manage_insert') THEN
    EXECUTE $p$ CREATE POLICY "communication_departments_manage_insert" ON public.communication_departments FOR INSERT WITH CHECK (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='communication_departments' AND policyname='communication_departments_manage_update') THEN
    EXECUTE $p$ CREATE POLICY "communication_departments_manage_update" ON public.communication_departments FOR UPDATE USING (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='communication_departments' AND policyname='communication_departments_manage_delete') THEN
    EXECUTE $p$ CREATE POLICY "communication_departments_manage_delete" ON public.communication_departments FOR DELETE USING (public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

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

create policy "communication_contacts_select"
  on public.communication_contacts for select
  using (auth.role() = 'authenticated');

create policy "communication_contacts_insert"
  on public.communication_contacts for insert
  with check (auth.role() = 'authenticated');

create policy "communication_contacts_update"
  on public.communication_contacts for update
  using (auth.role() = 'authenticated');

create policy "communication_conversations_select"
  on public.communication_conversations for select
  using (auth.role() = 'authenticated');

create policy "communication_conversations_insert"
  on public.communication_conversations for insert
  with check (auth.role() = 'authenticated');

create policy "communication_conversations_update"
  on public.communication_conversations for update
  using (auth.role() = 'authenticated');

create policy "communication_messages_select"
  on public.communication_messages for select
  using (auth.role() = 'authenticated');

create policy "communication_messages_insert"
  on public.communication_messages for insert
  with check (auth.role() = 'authenticated');

create policy "communication_queues_select"
  on public.communication_queues for select
  using (auth.role() = 'authenticated');

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='communication_queues' AND policyname='communication_queues_manage_insert') THEN
    EXECUTE $p$ CREATE POLICY "communication_queues_manage_insert" ON public.communication_queues FOR INSERT WITH CHECK (public.communication_has_cargo(array['GERENTE','LIDER DE VENDAS','LIDER DE COBRANCA','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='communication_queues' AND policyname='communication_queues_manage_update') THEN
    EXECUTE $p$ CREATE POLICY "communication_queues_manage_update" ON public.communication_queues FOR UPDATE USING (public.communication_has_cargo(array['GERENTE','LIDER DE VENDAS','LIDER DE COBRANCA','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='communication_queues' AND policyname='communication_queues_manage_delete') THEN
    EXECUTE $p$ CREATE POLICY "communication_queues_manage_delete" ON public.communication_queues FOR DELETE USING (public.communication_has_cargo(array['GERENTE','LIDER DE VENDAS','LIDER DE COBRANCA','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

create policy "communication_queue_entries_select"
  on public.communication_queue_entries for select
  using (auth.role() = 'authenticated');

create policy "communication_queue_entries_insert"
  on public.communication_queue_entries for insert
  with check (auth.role() = 'authenticated');

create policy "communication_queue_entries_update"
  on public.communication_queue_entries for update
  using (auth.role() = 'authenticated');

create policy "communication_assignments_select"
  on public.communication_assignments for select
  using (auth.role() = 'authenticated');

create policy "communication_assignments_insert"
  on public.communication_assignments for insert
  with check (auth.role() = 'authenticated');

create policy "communication_assignments_update"
  on public.communication_assignments for update
  using (auth.role() = 'authenticated');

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

-- ================================================================
-- MIGRATION 00011: customer_core
-- ================================================================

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

-- ================================================================
-- MIGRATION 00012: employee_core
-- ================================================================

create extension if not exists pgcrypto;

do $$ begin
  create type employee_status as enum ('active','inactive','suspended','terminated','archived');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type employee_access_status as enum ('active','disabled','pending','locked');
exception when duplicate_object then null;
end $$;

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  internal_enrollment text not null,
  full_name text not null,
  cpf text,
  corporate_email text not null,
  phone text,
  status employee_status not null default 'active',
  hired_at date,
  terminated_at date,
  source_system text not null default 'klaws',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ck_employee_cpf_digits check (cpf is null or cpf ~ '^[0-9]{11}$')
);

create unique index if not exists uq_employee_internal_enrollment
on public.employees(internal_enrollment);

create unique index if not exists uq_employee_corporate_email
on public.employees(lower(corporate_email));

create table if not exists public.employee_auth_links (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null unique references public.employees(id),
  auth_user_id uuid not null unique,
  access_status employee_access_status not null default 'pending',
  mfa_required boolean not null default false,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  is_active boolean not null default true,
  is_technical boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id),
  permission_id uuid not null references public.permissions(id),
  created_at timestamptz not null default now(),
  primary key (role_id, permission_id)
);

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.employee_assignments (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id),
  role_id uuid not null references public.roles(id),
  department_id uuid not null references public.departments(id),
  unit_id uuid not null references public.units(id),
  supervisor_employee_id uuid references public.employees(id),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  reason text,
  created_by_employee_id uuid references public.employees(id),
  created_at timestamptz not null default now(),
  constraint ck_employee_not_own_supervisor
    check (supervisor_employee_id is null or supervisor_employee_id <> employee_id)
);

create unique index if not exists uq_employee_active_assignment
on public.employee_assignments(employee_id)
where ended_at is null;

create table if not exists public.employee_sessions (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id),
  auth_user_id uuid not null,
  session_key_hash text not null unique,
  device_name text,
  user_agent text,
  ip_address inet,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  revocation_reason text
);

create table if not exists public.employee_audit_events (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid references public.employees(id),
  actor_employee_id uuid references public.employees(id),
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.prevent_employee_enrollment_update()
returns trigger language plpgsql as $$
begin
  if new.internal_enrollment is distinct from old.internal_enrollment then
    raise exception 'INTERNAL_ENROLLMENT_IMMUTABLE';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_employee_enrollment_update on public.employees;
create trigger trg_prevent_employee_enrollment_update
before update on public.employees
for each row execute function public.prevent_employee_enrollment_update();

create or replace function public.disable_employee_access(
  p_employee_id uuid,
  p_reason text,
  p_actor_employee_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.employee_auth_links
  set access_status = 'disabled', updated_at = now()
  where employee_id = p_employee_id;

  update public.employee_sessions
  set revoked_at = now(), revocation_reason = p_reason
  where employee_id = p_employee_id and revoked_at is null;

  insert into public.employee_audit_events (
    employee_id, actor_employee_id, event_type, payload
  ) values (
    p_employee_id, p_actor_employee_id, 'employee.access.disabled',
    jsonb_build_object('reason', p_reason)
  );
end;
$$;

alter table public.employees enable row level security;
alter table public.employee_auth_links enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.departments enable row level security;
alter table public.units enable row level security;
alter table public.employee_assignments enable row level security;
alter table public.employee_sessions enable row level security;
alter table public.employee_audit_events enable row level security;

create policy "employees_select" on public.employees for select
  using (auth.role() = 'authenticated');

create policy "employees_insert" on public.employees for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "employees_update" on public.employees for update
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "employee_auth_links_select" on public.employee_auth_links for select
  using (auth.role() = 'authenticated' and (auth.uid() = auth_user_id or public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])));

create policy "employee_auth_links_insert" on public.employee_auth_links for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "employee_auth_links_update" on public.employee_auth_links for update
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "roles_select" on public.roles for select
  using (auth.role() = 'authenticated');

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='roles' AND policyname='roles_manage_insert') THEN
    EXECUTE $p$ CREATE POLICY "roles_manage_insert" ON public.roles FOR INSERT WITH CHECK (auth.role() = 'authenticated' AND public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='roles' AND policyname='roles_manage_update') THEN
    EXECUTE $p$ CREATE POLICY "roles_manage_update" ON public.roles FOR UPDATE USING (auth.role() = 'authenticated' AND public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

create policy "permissions_select" on public.permissions for select
  using (auth.role() = 'authenticated');

create policy "permissions_manage" on public.permissions for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "role_permissions_select" on public.role_permissions for select
  using (auth.role() = 'authenticated');

create policy "role_permissions_manage" on public.role_permissions for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "departments_select" on public.departments for select
  using (auth.role() = 'authenticated');

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='departments' AND policyname='departments_manage_insert') THEN
    EXECUTE $p$ CREATE POLICY "departments_manage_insert" ON public.departments FOR INSERT WITH CHECK (auth.role() = 'authenticated' AND public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='departments' AND policyname='departments_manage_update') THEN
    EXECUTE $p$ CREATE POLICY "departments_manage_update" ON public.departments FOR UPDATE USING (auth.role() = 'authenticated' AND public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

create policy "units_select" on public.units for select
  using (auth.role() = 'authenticated');

create policy "units_manage" on public.units for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "employee_assignments_select" on public.employee_assignments for select
  using (auth.role() = 'authenticated');

create policy "employee_assignments_insert" on public.employee_assignments for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "employee_assignments_update" on public.employee_assignments for update
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "employee_sessions_select" on public.employee_sessions for select
  using (auth.role() = 'authenticated' and (employee_id in (select id from public.employees where corporate_email = auth.email()) or public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])));

create policy "employee_sessions_update" on public.employee_sessions for update
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "employee_audit_events_select" on public.employee_audit_events for select
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "employee_audit_events_insert" on public.employee_audit_events for insert
  with check (auth.role() = 'authenticated');

insert into public.roles (code, name, is_technical) values
  ('gerente', 'Gerente', false),
  ('conciliador', 'Conciliador(a)', false),
  ('assessor_parcerias', 'Assessor(a) de Parcerias', false),
  ('assistente_financeiro', 'Assistente Financeiro', false),
  ('lider_vendas', 'Líder de Vendas', false),
  ('lider_cobranca', 'Líder de Cobrança', false),
  ('coordenador_vendas', 'Coordenador(a) de Vendas', false),
  ('auxiliar_cobranca', 'Auxiliar de Cobrança', false),
  ('pos_vendas', 'Pós-vendas', false),
  ('assessor_expansao', 'Assessor de Expansão de Parcerias', false),
  ('super_admin', 'SUPER ADMIN', true)
on conflict (code) do nothing;

insert into public.permissions (code, description) values
  ('employee.read', 'Visualizar funcionários'),
  ('employee.create', 'Criar funcionários'),
  ('employee.update', 'Alterar dados de funcionários'),
  ('employee.assign', 'Atribuir cargos e departamentos'),
  ('employee.auth.link', 'Vincular funcionário a usuário auth'),
  ('employee.auth.disable', 'Desativar acesso de funcionário'),
  ('security.session.revoke', 'Revogar sessões de funcionário'),
  ('security.audit.view', 'Visualizar auditoria'),
  ('communication.conversation.assign', 'Assumir conversa'),
  ('communication.conversation.transfer', 'Transferir conversa'),
  ('communication.conversation.close', 'Encerrar conversa'),
  ('communication.queue.manage', 'Gerenciar filas'),
  ('customer.read', 'Visualizar clientes'),
  ('customer.create', 'Criar clientes'),
  ('customer.update', 'Alterar clientes'),
  ('customer.documents.attach', 'Anexar documentos')
on conflict (code) do nothing;

insert into public.departments (code, name) values
  ('vendas', 'Vendas'),
  ('cobranca', 'Cobrança'),
  ('financeiro', 'Financeiro'),
  ('suporte', 'Suporte'),
  ('administrativo', 'Administrativo')
on conflict (code) do nothing;

insert into public.units (code, name) values
  ('matriz', 'Matriz Campinas Sul')
on conflict (code) do nothing;

-- ================================================================
-- MIGRATION 00013: documents_core
-- ================================================================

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

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='document_folders' AND policyname='document_folders_manage_insert') THEN
    EXECUTE $p$ CREATE POLICY "document_folders_manage_insert" ON public.document_folders FOR INSERT WITH CHECK (auth.role() = 'authenticated' AND public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='document_folders' AND policyname='document_folders_manage_update') THEN
    EXECUTE $p$ CREATE POLICY "document_folders_manage_update" ON public.document_folders FOR UPDATE USING (auth.role() = 'authenticated' AND public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO'])) $p$;
  END IF;
END$$;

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

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='document_tag_links' AND policyname='document_tag_links_manage_insert') THEN
    EXECUTE $p$ CREATE POLICY "document_tag_links_manage_insert" ON public.document_tag_links FOR INSERT WITH CHECK (auth.role() = 'authenticated') $p$;
  END IF;
END$$;

DO $$BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='document_tag_links' AND policyname='document_tag_links_manage_delete') THEN
    EXECUTE $p$ CREATE POLICY "document_tag_links_manage_delete" ON public.document_tag_links FOR DELETE USING (auth.role() = 'authenticated') $p$;
  END IF;
END$$;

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

-- ================================================================
-- MIGRATION 00014: scheduling_core
-- ================================================================

create extension if not exists pgcrypto;

do $$ begin
  create type appointment_status as enum (
    'scheduled','confirmed','in_progress','completed','cancelled','no_show'
  );
exception when duplicate_object then null;
end $$;

create table if not exists public.appointment_types (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  duration_minutes integer not null check(duration_minutes > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  weekday integer not null check(weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  max_daily_appointments integer not null default 10,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid,
  appointment_type_id uuid not null references public.appointment_types(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status appointment_status not null default 'scheduled',
  google_event_id text,
  notes text,
  created_by_employee_id uuid,
  cancelled_at timestamptz,
  cancellation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ck_appointment_end_after_start check (ends_at > starts_at)
);

create unique index if not exists uq_appointment_slot
  on public.appointments(starts_at) where status in ('scheduled', 'confirmed');

create index if not exists idx_appointments_customer on public.appointments(customer_id);
create index if not exists idx_appointments_status on public.appointments(status);
create index if not exists idx_appointments_starts on public.appointments(starts_at);

create table if not exists public.appointment_events (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments(id),
  event_type text not null,
  actor_employee_id uuid,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_appointment_events_appt on public.appointment_events(appointment_id);

alter table public.appointment_types enable row level security;
alter table public.availability_rules enable row level security;
alter table public.appointments enable row level security;
alter table public.appointment_events enable row level security;

create policy "appointment_types_select" on public.appointment_types for select
  using (auth.role() = 'authenticated');

create policy "appointment_types_manage" on public.appointment_types for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "availability_rules_select" on public.availability_rules for select
  using (auth.role() = 'authenticated');

create policy "availability_rules_manage" on public.availability_rules for insert
  with check (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "availabilty_rules_manage" on public.availability_rules for update
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "appointments_select" on public.appointments for select
  using (auth.role() = 'authenticated');

create policy "appointments_insert" on public.appointments for insert
  with check (auth.role() = 'authenticated');

create policy "appointments_update" on public.appointments for update
  using (auth.role() = 'authenticated');

create policy "appointment_events_select" on public.appointment_events for select
  using (auth.role() = 'authenticated' and public.communication_has_cargo(array['GERENTE','ASSISTENTE FINANCEIRO']));

create policy "appointment_events_insert" on public.appointment_events for insert
  with check (auth.role() = 'authenticated');

-- ================================================================
-- MIGRATION 00015: reconciliation_core
-- ================================================================

CREATE TABLE IF NOT EXISTS public.payment_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL,
  receipt_type TEXT NOT NULL CHECK (receipt_type IN ('pix', 'ted', 'doc', 'boleto', 'outros')),
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'processing', 'processed', 'failed', 'duplicate', 'pending_review')),
  amount NUMERIC(14,2),
  occurred_at TIMESTAMPTZ,
  payer_name TEXT,
  beneficiary_name TEXT,
  beneficiary_document TEXT,
  confidence NUMERIC(5,2),
  duplicate_of_receipt_id UUID REFERENCES public.payment_receipts(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.bank_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id TEXT,
  occurred_at TIMESTAMPTZ NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  description TEXT,
  counterparty_document TEXT,
  source_file_document_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reconciliation_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed')),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_by_employee_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reconciliation_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id UUID NOT NULL REFERENCES public.reconciliation_runs(id),
  receipt_id UUID REFERENCES public.payment_receipts(id),
  bank_transaction_id UUID REFERENCES public.bank_transactions(id),
  enrollment TEXT,
  status TEXT NOT NULL CHECK (status IN ('exact', 'probable', 'divergent', 'no_match', 'pending_review')),
  score NUMERIC(5,2) NOT NULL DEFAULT 0,
  reason JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reconciliation_matches_run_id ON public.reconciliation_matches(run_id);
CREATE INDEX IF NOT EXISTS idx_reconciliation_matches_receipt_id ON public.reconciliation_matches(receipt_id);
CREATE INDEX IF NOT EXISTS idx_reconciliation_matches_bank_transaction_id ON public.reconciliation_matches(bank_transaction_id);
CREATE INDEX IF NOT EXISTS idx_payment_receipts_status ON public.payment_receipts(status);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_occurred_at ON public.bank_transactions(occurred_at);

ALTER TABLE public.payment_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reconciliation_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reconciliation_matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "reconciliation_select" ON public.payment_receipts FOR SELECT USING (true);
CREATE POLICY "reconciliation_insert" ON public.payment_receipts FOR INSERT WITH CHECK (true);
CREATE POLICY "reconciliation_update" ON public.payment_receipts FOR UPDATE USING (true);

CREATE POLICY "reconciliation_select" ON public.bank_transactions FOR SELECT USING (true);
CREATE POLICY "reconciliation_insert" ON public.bank_transactions FOR INSERT WITH CHECK (true);

CREATE POLICY "reconciliation_select" ON public.reconciliation_runs FOR SELECT USING (true);
CREATE POLICY "reconciliation_insert" ON public.reconciliation_runs FOR INSERT WITH CHECK (true);

CREATE POLICY "reconciliation_select" ON public.reconciliation_matches FOR SELECT USING (true);
CREATE POLICY "reconciliation_insert" ON public.reconciliation_matches FOR INSERT WITH CHECK (true);

-- ================================================================
-- MIGRATION 00016: analytics_core
-- ================================================================

CREATE TABLE IF NOT EXISTS public.metric_definitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  value_type TEXT NOT NULL CHECK (value_type IN ('numeric', 'percentage', 'currency', 'duration', 'json')),
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.metric_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_id UUID NOT NULL REFERENCES public.metric_definitions(id),
  scope_type TEXT NOT NULL CHECK (scope_type IN ('global', 'employee', 'department', 'period')),
  scope_id UUID,
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  value_numeric NUMERIC,
  value_json JSONB,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ranking_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ranking_code TEXT NOT NULL,
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  entries JSONB NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_metric_snapshots_metric_id ON public.metric_snapshots(metric_id);
CREATE INDEX IF NOT EXISTS idx_metric_snapshots_scope ON public.metric_snapshots(scope_type, scope_id);
CREATE INDEX IF NOT EXISTS idx_metric_snapshots_period ON public.metric_snapshots(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_ranking_snapshots_code ON public.ranking_snapshots(ranking_code);
CREATE INDEX IF NOT EXISTS idx_ranking_snapshots_period ON public.ranking_snapshots(period_start, period_end);

ALTER TABLE public.metric_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metric_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ranking_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "analytics_select" ON public.metric_definitions FOR SELECT USING (true);
CREATE POLICY "analytics_select" ON public.metric_snapshots FOR SELECT USING (true);
CREATE POLICY "analytics_select" ON public.ranking_snapshots FOR SELECT USING (true);

CREATE POLICY "analytics_insert" ON public.metric_definitions FOR INSERT WITH CHECK (true);
CREATE POLICY "analytics_insert" ON public.metric_snapshots FOR INSERT WITH CHECK (true);
CREATE POLICY "analytics_insert" ON public.ranking_snapshots FOR INSERT WITH CHECK (true);

-- ================================================================
-- END OF MIGRATIONS 00006 TO 00016
-- ================================================================
