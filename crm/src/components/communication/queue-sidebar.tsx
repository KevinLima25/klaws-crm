"use client"

import { useEffect } from "react"
import { cn } from "@/lib/utils"

interface Queue {
  id: string
  code: string
  name: string
  department_id: string
}

interface Props {
  selectedId: string | null
  onSelect(id: string): void
  queues: Queue[]
  onQueuesChange(queues: Queue[]): void
  loading: boolean
  onLoadingChange(loading: boolean): void
  className?: string
}

export function QueueSidebar({ selectedId, onSelect, queues, onQueuesChange, loading, onLoadingChange, className }: Props) {
  useEffect(() => {
    if (queues.length > 0) return
    onLoadingChange(true)
    fetch("/api/v1/communication/queues")
      .then((r) => r.json())
      .then((res) => {
        if (res.data) onQueuesChange(res.data)
      })
      .catch(() => {})
      .finally(() => onLoadingChange(false))
  }, [])

  return (
    <aside className={cn("border-r border-[#1e2030] bg-[#131520] p-4 flex flex-col gap-2", className)} aria-label="Filas de atendimento">
      <h2 className="mb-2 text-sm font-semibold text-slate-300 uppercase tracking-wider">Filas</h2>
      {loading && queues.length === 0 && (
        <div className="flex items-center justify-center py-8">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        </div>
      )}
      {queues.map((q) => (
        <button
          key={q.id}
          type="button"
          onClick={() => onSelect(q.id)}
          className={cn(
            "w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-all",
            selectedId === q.id
              ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/30"
              : "text-slate-400 hover:bg-[#1c1e30] hover:text-slate-200 border border-transparent"
          )}
        >
          {q.name}
        </button>
      ))}
      {!loading && queues.length === 0 && (
        <p className="text-xs text-slate-500">Nenhuma fila disponível.</p>
      )}
    </aside>
  )
}
