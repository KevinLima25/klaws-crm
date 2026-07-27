"use client"

import { useState, useCallback } from "react"
import { CustomerSearchBar } from "./customer-search-bar"
import { CustomerTable } from "./customer-table"
import { customerFetch } from "@/lib/customer/client"

interface CustomerSummary {
  id: string
  fullName: string
  maskedCpf: string | null
  status: string
  primaryEnrollment: string | null
  primaryPhone: string | null
}

export function CustomerWorkspace() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<CustomerSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = useCallback(async (q: string) => {
    setQuery(q)
    if (!q.trim()) {
      setResults([])
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await customerFetch<CustomerSummary[]>("/api/v1/customers/search", {
        method: "POST",
        body: JSON.stringify({ name: q.trim(), limit: 50 }),
      })
      setResults(data)
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Erro ao buscar clientes")
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-100">Clientes</h1>
        <p className="text-sm text-slate-400">
          Consulte por matrícula, CPF, telefone, e-mail ou nome.
        </p>
      </header>

      <CustomerSearchBar value={query} onChange={handleSearch} />
      {error && (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}
      <CustomerTable query={query} results={results} loading={loading} />
    </main>
  )
}
