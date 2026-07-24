begin;
create table if not exists public.appointment_types(
 id uuid primary key default gen_random_uuid(), code text unique not null,
 name text not null, duration_minutes integer not null check(duration_minutes>0),
 is_active boolean not null default true);
create table if not exists public.availability_rules(
 id uuid primary key default gen_random_uuid(), weekday integer not null check(weekday between 0 and 6),
 start_time time not null, end_time time not null, max_daily_appointments integer not null default 10,
 is_active boolean not null default true);
create table if not exists public.appointments(
 id uuid primary key default gen_random_uuid(), customer_id uuid,
 appointment_type_id uuid not null references public.appointment_types(id),
 starts_at timestamptz not null, ends_at timestamptz not null,
 status text not null default 'scheduled', google_event_id text,
 created_by_employee_id uuid, cancelled_at timestamptz,
 created_at timestamptz not null default now(), check(ends_at>starts_at));
create unique index if not exists uq_appointment_slot on public.appointments(starts_at)
 where status in('scheduled','confirmed');
commit;
