"use client"

import { useRef, useState } from "react"
import { Download, Eye, Paperclip, Trash2, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TaskAttachment } from "./types"

export function TaskAttachments({ attachments }: { attachments: TaskAttachment[] }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [localAttachments, setLocalAttachments] = useState<TaskAttachment[]>([])
  const visibleAttachments = [...attachments, ...localAttachments]

  function handleFiles(files: FileList | null) {
    if (!files) return
    const next = Array.from(files).map((file, index) => ({
      id: `local-${file.name}-${index}-${Date.now()}`,
      name: file.name,
      type: file.type || "Arquivo",
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toISOString(),
      retained: true,
    }))
    setLocalAttachments((current) => [...current, ...next])
  }

  return (
    <section className="rounded-2xl border border-[#2a2d42] bg-[#11131e] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-semibold text-white"><Paperclip className="h-4 w-4" /> Anexos simulados</h3>
          <p className="mt-1 text-xs text-slate-400">Os anexos permanecerão disponíveis por até 30 dias.</p>
        </div>
        <input ref={inputRef} type="file" multiple className="hidden" onChange={(event) => handleFiles(event.target.files)} aria-label="Selecionar anexos simulados" />
        <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} className="border-[#2a2d42] bg-[#171928] text-slate-100 hover:bg-[#202337]" aria-label="Selecionar arquivo simulado">
          <Upload className="h-4 w-4" /> Selecionar arquivo
        </Button>
      </div>
      <div className="mt-4 space-y-2">
        {visibleAttachments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-700 p-4 text-sm text-slate-500">Nenhum anexo simulado.</p>
        ) : visibleAttachments.map((attachment) => (
          <div key={attachment.id} className="flex flex-col gap-3 rounded-xl bg-[#171928] p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{attachment.name}</p>
              <p className="text-xs text-slate-500">{attachment.type} · {attachment.size} · {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(attachment.uploadedAt))}</p>
              {!attachment.retained && <p className="mt-1 text-xs text-amber-200">Anexo removido conforme política de retenção.</p>}
            </div>
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="icon" className="text-slate-300" aria-label={`Visualizar ${attachment.name}`}><Eye className="h-4 w-4" /></Button>
              <Button type="button" variant="ghost" size="icon" className="text-slate-300" aria-label={`Baixar ${attachment.name}`}><Download className="h-4 w-4" /></Button>
              <Button type="button" variant="ghost" size="icon" className="text-rose-300" aria-label={`Excluir ${attachment.name}`}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
