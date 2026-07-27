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
