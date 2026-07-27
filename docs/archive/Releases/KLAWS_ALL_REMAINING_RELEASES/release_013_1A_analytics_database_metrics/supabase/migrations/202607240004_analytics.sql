begin;
create table if not exists public.metric_definitions(
 id uuid primary key default gen_random_uuid(), code text unique not null,
 name text not null, description text, value_type text not null,
 is_active boolean not null default true);
create table if not exists public.metric_snapshots(
 id uuid primary key default gen_random_uuid(),
 metric_id uuid not null references public.metric_definitions(id),
 scope_type text not null, scope_id uuid, period_start timestamptz not null,
 period_end timestamptz not null, value_numeric numeric, value_json jsonb,
 generated_at timestamptz not null default now());
create table if not exists public.ranking_snapshots(
 id uuid primary key default gen_random_uuid(), ranking_code text not null,
 period_start timestamptz not null, period_end timestamptz not null,
 entries jsonb not null, generated_at timestamptz not null default now());
commit;
