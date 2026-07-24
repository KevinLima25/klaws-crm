"use client"

import Link from "next/link"
import { User, Phone, FileText } from "lucide-react"
import { cn } from "@/lib/utils"

interface CustomerSummary {
  id: string
  fullName: string
  maskedCpf: string | null
  status: string
  primaryEnrollment: string | null
  primaryPhone: string | null
}

interface Props {
  query: string
  results: CustomerSummary[]
  loading: boolean
}

const statusColor: Record<string, string> = {
  active: "text-emerald-400 bg-emerald-500/10",
  inactive: "text-slate-400 bg-slate-500/10",
  blocked: "text-rose-400 bg-rose-500/10",
  cancelled: "text-slate-500 bg-slate-500/10",
  pending_review: "text-amber-400 bg-amber-500/10",
  archived: "text-slate-600 bg-slate-500/10",
}

export function CustomerTable({ query, results, loading }: Props) {
  if (!query.trim()) {
    return (
      <section aria-label="Resultados da busca" className="flex flex-col items-center justify-center py-16 text-slate-500">
        <User className="mb-3 h-10 w-10 text-slate-600" />
        <p className="text-sm">Informe um critério para iniciar a busca.</p>
      </section>
    )
  }

  if (loading) {
    return (
      <section aria-label="Resultados da busca" className="flex items-center justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </section>
    )
  }

  if (results.length === 0) {
    return (
      <section aria-label="Resultados da busca" className="flex flex-col items-center justify-center py-16 text-slate-500">
        <FileText className="mb-3 h-10 w-10 text-slate-600" />
        <p className="text-sm">Nenhum cliente encontrado.</p>
      </section>
    )
  }

  return (
    <section aria-label="Resultados da busca">
      <div className="space-y-2">
        {results.map((c) => (
          <Link
            key={c.id}
            href={`/crm/customers/${c.id}`}
            className="flex items-center justify-between rounded-lg border border-[#1e2030] bg-[#1a1c30] px-4 py-3 transition hover:border-indigo-500/30 hover:bg-[#1f2136]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
                <User className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">{c.fullName}</p>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  {c.primaryEnrollment && <span>Matrícula: {c.primaryEnrollment}</span>}
                  {c.maskedCpf && <span>CPF: {c.maskedCpf}</span>}
                  {c.primaryPhone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {c.primaryPhone}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize", statusColor[c.status] || "text-slate-500")}>
              {c.status === "pending_review" ? "Revisão" : c.status}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
