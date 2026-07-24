begin;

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

commit;
