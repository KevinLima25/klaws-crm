"use client"

import Link from "next/link"
import { User, Shield } from "lucide-react"
import { cn } from "@/lib/utils"

interface EmployeeSummary {
  id: string
  internalEnrollment: string
  fullName: string
  maskedCpf: string | null
  corporateEmail: string
  status: string
  roleName: string | null
  departmentName: string | null
}

interface Props { query: string; results: EmployeeSummary[]; loading: boolean }

const statusColor: Record<string, string> = {
  active: "text-emerald-400 bg-emerald-500/10",
  inactive: "text-slate-400 bg-slate-500/10",
  suspended: "text-amber-400 bg-amber-500/10",
  terminated: "text-rose-400 bg-rose-500/10",
  archived: "text-slate-600 bg-slate-500/10",
}

export function EmployeeTable({ query, results, loading }: Props) {
  if (!query.trim()) return (
    <section aria-label="Resultados" className="flex flex-col items-center justify-center py-16 text-slate-500">
      <User className="mb-3 h-10 w-10 text-slate-600" />
      <p className="text-sm">Informe um critério para iniciar a busca.</p>
    </section>
  )

  if (loading) return (
    <section aria-label="Resultados" className="flex items-center justify-center py-16">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </section>
  )

  if (results.length === 0) return (
    <section aria-label="Resultados" className="flex flex-col items-center justify-center py-16 text-slate-500">
      <Shield className="mb-3 h-10 w-10 text-slate-600" />
      <p className="text-sm">Nenhum funcionário encontrado.</p>
    </section>
  )

  return (
    <section aria-label="Resultados">
      <div className="space-y-2">
        {results.map((e) => (
          <Link key={e.id} href={`/crm/employees/${e.id}`}
            className="flex items-center justify-between rounded-lg border border-[#1e2030] bg-[#1a1c30] px-4 py-3 transition hover:border-indigo-500/30 hover:bg-[#1f2136]">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
                <User className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">{e.fullName}</p>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="font-mono">{e.internalEnrollment}</span>
                  {e.maskedCpf && <span>CPF: {e.maskedCpf}</span>}
                  {e.roleName && <span>{e.roleName}</span>}
                  {e.departmentName && <span>· {e.departmentName}</span>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize", statusColor[e.status] || "text-slate-500")}>
                {e.status}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
