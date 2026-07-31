"use client"

import { useState } from "react"
import { Loader2, Play, Check, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { reconciliationFetch } from "@/lib/reconciliation/client"

interface RunResult {
  runId: string
  totalReceipts: number
  totalMatches: number
}

export function ReconciliationPanel() {
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleRun = async () => {
    setRunning(true)
    setError(null)
    setResult(null)
    try {
      const data = await reconciliationFetch<RunResult>("/api/v1/reconciliation/run", {
        method: "POST",
        body: JSON.stringify({}),
      })
      setResult(data)
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Erro ao executar conciliação")
    } finally {
      setRunning(false)
    }
  }

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-100">Conciliação</h1>
        <p className="text-sm text-slate-400">Executar conciliação de recibos com extratos bancários.</p>
      </header>

      <div className="rounded-lg border border-[#1e2030] bg-[#131520] p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-slate-100">Nova Conciliação</h2>
            <p className="text-sm text-slate-400">Processa recibos pendentes contra transações bancárias.</p>
          </div>
          <Button onClick={handleRun} disabled={running} className="gap-2">
            {running ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {running ? "Executando..." : "Executar"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Check className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-medium text-emerald-100">Conciliação Concluída</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-[#1c1e30] p-4">
              <p className="text-xs text-slate-500 mb-1">ID da Execução</p>
              <p className="text-sm font-mono text-slate-200">{result.runId.slice(0, 8)}...</p>
            </div>
            <div className="rounded-lg bg-[#1c1e30] p-4">
              <p className="text-xs text-slate-500 mb-1">Recibos Processados</p>
              <p className="text-2xl font-semibold text-slate-100">{result.totalReceipts}</p>
            </div>
            <div className="rounded-lg bg-[#1c1e30] p-4">
              <p className="text-xs text-slate-500 mb-1">Matches Encontrados</p>
              <p className="text-2xl font-semibold text-slate-100">{result.totalMatches}</p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-[#1e2030] bg-[#131520] p-6">
        <h2 className="mb-4 text-lg font-medium text-slate-100">Recibos Pendentes</h2>
        <PendingReceiptsSection />
      </div>
    </main>
  )
}

function PendingReceiptsSection() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [receipts, setReceipts] = useState<any[] | null>(null)
  const [loading, setLoading] = useState(false)

  const loadReceipts = async () => {
    setLoading(true)
    try {
      const data = await reconciliationFetch<Record<string, unknown>[]>("/api/v1/receipts?status=received")
      setReceipts(data)
    } catch {
      setReceipts([])
    } finally {
      setLoading(false)
    }
  }

  if (!receipts && !loading) {
    return (
      <Button variant="outline" onClick={loadReceipts} className="text-sm">
        Carregar Recibos
      </Button>
    )
  }

  if (loading) {
    return <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
  }

  if (receipts && receipts.length === 0) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <XCircle className="h-4 w-4" />
        <span>Nenhum recibo pendente.</span>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {receipts?.map((r: any) => (
        <div key={r.id} className="flex items-center justify-between rounded-lg border border-[#1e2030] bg-[#1c1e30] px-4 py-3">
          <div>
            <p className="text-sm font-medium text-slate-200">
              {r.beneficiary_name || r.payer_name || "Sem nome"}
            </p>
            <p className="text-xs text-slate-500">
              {r.receipt_type?.toUpperCase()} - R$ {Number(r.amount).toFixed(2)}
            </p>
          </div>
          <span className="rounded-full bg-amber-500/10 text-amber-400 px-2.5 py-0.5 text-[10px] font-medium">
            {r.status}
          </span>
        </div>
      ))}
    </div>
  )
}
