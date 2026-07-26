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
