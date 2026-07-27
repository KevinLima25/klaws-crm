begin;
create table if not exists public.payment_receipts(
 id uuid primary key default gen_random_uuid(), document_id uuid not null,
 receipt_type text not null, status text not null default 'received',
 amount numeric, occurred_at timestamptz, payer_name text,
 beneficiary_name text, beneficiary_document text, confidence numeric,
 duplicate_of_receipt_id uuid references public.payment_receipts(id),
 created_at timestamptz not null default now());
create table if not exists public.bank_transactions(
 id uuid primary key default gen_random_uuid(), external_id text,
 occurred_at timestamptz not null, amount numeric not null,
 description text, counterparty_document text, source_file_document_id uuid,
 created_at timestamptz not null default now());
create table if not exists public.reconciliation_runs(
 id uuid primary key default gen_random_uuid(), status text not null default 'queued',
 started_at timestamptz, completed_at timestamptz, created_by_employee_id uuid,
 created_at timestamptz not null default now());
create table if not exists public.reconciliation_matches(
 id uuid primary key default gen_random_uuid(),
 run_id uuid not null references public.reconciliation_runs(id),
 receipt_id uuid references public.payment_receipts(id),
 bank_transaction_id uuid references public.bank_transactions(id),
 enrollment text, status text not null, score numeric,
 reason jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
commit;
