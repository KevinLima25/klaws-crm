"use client"

import { useState, useCallback } from "react"
import { EmployeeSearchBar } from "./employee-search-bar"
import { EmployeeTable } from "./employee-table"
import { employeeFetch } from "@/lib/employee/client"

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

export function EmployeeWorkspace() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<EmployeeSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = useCallback(async (q: string) => {
    setQuery(q)
    if (!q.trim()) { setResults([]); return }
    setLoading(true)
    setError(null)
    try {
      const data = await employeeFetch<EmployeeSummary[]>(`/api/v1/employees?name=${encodeURIComponent(q.trim())}`)
      setResults(data)
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Erro ao buscar funcionários")
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-100">Funcionários</h1>
        <p className="text-sm text-slate-400">Consulte por matrícula interna, e-mail ou nome.</p>
      </header>
      <EmployeeSearchBar value={query} onChange={handleSearch} />
      {error && <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">{error}</div>}
      <EmployeeTable query={query} results={results} loading={loading} />
    </main>
  )
}
