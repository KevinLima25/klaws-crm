"use client"

import Link from "next/link"
import { FileText, FolderOpen } from "lucide-react"
import { cn } from "@/lib/utils"

interface DocumentSummary {
  id: string
  title: string
  documentType: string
  status: string
  currentVersionNumber: number
  folderId: string | null
  createdAt: string
}

interface Props { query: string; results: DocumentSummary[]; loading: boolean }

const statusColor: Record<string, string> = {
  pending_upload: "text-amber-400 bg-amber-500/10",
  active: "text-emerald-400 bg-emerald-500/10",
  processing: "text-blue-400 bg-blue-500/10",
  pending_review: "text-orange-400 bg-orange-500/10",
  rejected: "text-rose-400 bg-rose-500/10",
  archived: "text-slate-400 bg-slate-500/10",
  deleted: "text-slate-600 bg-slate-500/10",
  failed: "text-rose-400 bg-rose-500/10",
}

export function DocumentTable({ query, results, loading }: Props) {
  if (!query.trim()) return (
    <section aria-label="Resultados" className="flex flex-col items-center justify-center py-16 text-slate-500">
      <FolderOpen className="mb-3 h-10 w-10 text-slate-600" />
      <p className="text-sm">Informe um critério para buscar documentos.</p>
    </section>
  )

  if (loading) return (
    <section aria-label="Resultados" className="flex items-center justify-center py-16">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </section>
  )

  if (results.length === 0) return (
    <section aria-label="Resultados" className="flex flex-col items-center justify-center py-16 text-slate-500">
      <FileText className="mb-3 h-10 w-10 text-slate-600" />
      <p className="text-sm">Nenhum documento encontrado.</p>
    </section>
  )

  return (
    <section aria-label="Resultados">
      <div className="space-y-2">
        {results.map((d) => (
          <Link key={d.id} href={`/crm/documents/${d.id}`}
            className="flex items-center justify-between rounded-lg border border-[#1e2030] bg-[#1a1c30] px-4 py-3 transition hover:border-indigo-500/30 hover:bg-[#1f2136]">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">{d.title}</p>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>{d.documentType}</span>
                  <span>v{d.currentVersionNumber}</span>
                </div>
              </div>
            </div>
            <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize", statusColor[d.status] || "text-slate-500")}>
              {d.status}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
