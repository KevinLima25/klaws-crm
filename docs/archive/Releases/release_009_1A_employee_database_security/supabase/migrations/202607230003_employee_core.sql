begin;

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

-- Conectar RLS ao modelo oficial do projeto.
-- Não criar permissões diretas por usuário.

commit;
