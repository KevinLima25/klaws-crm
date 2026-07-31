"use client"

import { useState, useCallback } from "react"
import { DocumentSearchBar } from "./document-search-bar"
import { DocumentTable } from "./document-table"
import { documentFetch } from "@/lib/documents/client"

export function DocumentWorkspace() {
  const [query, setQuery] = useState("")
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = useCallback(async (q: string) => {
    setQuery(q)
    if (!q.trim()) { setResults([]); return }
    setLoading(true)
    setError(null)
    try {
      const data = await documentFetch<Record<string, unknown>[]>(`/api/v1/documents?title=${encodeURIComponent(q.trim())}`)
      setResults(data)
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Erro ao buscar documentos")
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-100">Documentos</h1>
        <p className="text-sm text-slate-400">Consulte por título, tipo ou status.</p>
      </header>
      <DocumentSearchBar value={query} onChange={handleSearch} />
      {error && <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">{error}</div>}
      <DocumentTable query={query} results={results} loading={loading} />
    </main>
  )
}
