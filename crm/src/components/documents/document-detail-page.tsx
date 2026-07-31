"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { FileText, Clock, ArrowLeft, Archive, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DocumentDetail {
  id: string
  title: string
  document_type: string
  status: string
  current_version_number: number
  classification: string | null
  source_system: string
  created_at: string
  versions: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
  links: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
  processing: // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any[]
}

export function DocumentDetailPage({ documentId }: { documentId: string }) {
  const router = useRouter()
  const [doc, setDoc] = useState<DocumentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setLoading(true); setError(null)
    fetch(`/api/v1/documents/${documentId}`)
      .then((r) => r.json())
      .then((res) => { if (res.data) setDoc(res.data); else setError(res.error?.message || "Erro") })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [documentId])

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </div>
  )

  if (error || !doc) return (
    <div className="space-y-4 p-6">
      <Button variant="ghost" onClick={() => router.back()}><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Button>
      <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">{error || "Documento não encontrado"}</div>
    </div>
  )

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={() => router.back()}><ArrowLeft className="h-4 w-4" /></Button>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
          <FileText className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-slate-100">{doc.title}</h1>
          <p className="text-xs text-slate-500 font-mono">{doc.id}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Tipo</p>
          <p className="mt-1 text-sm text-slate-200">{doc.document_type}</p>
        </div>
        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Status</p>
          <p className="mt-1 text-sm text-slate-200 capitalize">{doc.status}</p>
        </div>
        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Versão atual</p>
          <p className="mt-1 text-sm text-slate-200">v{doc.current_version_number}</p>
        </div>
        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Classificação</p>
          <p className="mt-1 text-sm text-slate-200">{doc.classification || "—"}</p>
        </div>
        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Origem</p>
          <p className="mt-1 text-sm text-slate-200">{doc.source_system}</p>
        </div>
        <div className="rounded-lg border border-[#1e2030] bg-[#1a1c30] p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Criado em</p>
          <p className="mt-1 text-sm text-slate-200">{new Date(doc.created_at).toLocaleDateString("pt-BR")}</p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" size="sm"><Archive className="mr-2 h-4 w-4" />Arquivar</Button>
        <Button variant="outline" size="sm" className="text-rose-400 border-rose-500/30"><Trash2 className="mr-2 h-4 w-4" />Excluir</Button>
      </div>

      {doc.versions && doc.versions.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-3"><Clock className="h-4 w-4" />Versões</h2>
          <div className="space-y-2">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {doc.versions.map((v: any) => (
              <div key={v.id} className="flex items-center justify-between rounded-lg border border-[#1e2030] bg-[#1a1c30] px-4 py-2">
                <div>
                  <p className="text-sm text-slate-200">v{v.version_number} — {v.file_name}</p>
                  <p className="text-xs text-slate-500">{v.mime_type} · {(v.size_bytes / 1024).toFixed(1)} KB</p>
                </div>
                <span className="text-[11px] font-mono text-slate-600">{v.sha256?.slice(0, 16)}…</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
