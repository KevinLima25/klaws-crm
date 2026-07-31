"use client"

import { useState, useEffect } from "react"
import { BarChart3, Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { analyticsFetch } from "@/lib/analytics/client"

interface Metric {
  id: string
  code: string
  name: string
  description: string | null
  value_type: string
  snapshots?: Array<{
    value_numeric: number | null
    value_json: Record<string, unknown> | null
    period_start: string
    generated_at: string
  }>
}

export function AnalyticsDashboard() {
  const [metrics, setMetrics] = useState<Metric[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMetrics = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await analyticsFetch<Metric[]>("/api/v1/analytics/metrics")
      setMetrics(data)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMetrics()
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await analyticsFetch<{ refreshed: number }>("/api/v1/analytics/refresh", {
        method: "POST",
        body: JSON.stringify({}),
      })
      await fetchMetrics()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setRefreshing(false)
    }
  }

  const formatValue = (metric: Metric): string => {
    const snapshot = metric.snapshots?.[0]
    if (!snapshot) return "-"
    const val = snapshot.value_numeric
    if (val === null || val === undefined) return "-"
    switch (metric.value_type) {
      case "currency":
        return `R$ ${Number(val).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
      case "percentage":
        return `${Number(val).toFixed(1)}%`
      case "duration":
        return `${Math.round(Number(val))}min`
      default:
        return Number(val).toLocaleString("pt-BR")
    }
  }

  return (
    <main className="space-y-6 p-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Dashboards</h1>
          <p className="text-sm text-slate-400">Indicadores e métricas do sistema.</p>
        </div>
        <Button onClick={handleRefresh} disabled={refreshing} variant="outline" className="gap-2">
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Atualizar
        </Button>
      </header>

      {error && (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      ) : metrics.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-[#1e2030] bg-[#131520] p-6 text-sm text-slate-500">
          <BarChart3 className="h-4 w-4" />
          <span>Nenhuma métrica disponível. Execute uma atualização para gerar dados.</span>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((metric) => (
            <div key={metric.id} className="rounded-lg border border-[#1e2030] bg-[#131520] p-5">
              <p className="text-xs text-slate-500 mb-1">{metric.code}</p>
              <p className="text-sm font-medium text-slate-200 mb-2">{metric.name}</p>
              <p className="text-3xl font-semibold text-slate-100">{formatValue(metric)}</p>
              {metric.description && (
                <p className="mt-2 text-xs text-slate-500">{metric.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
