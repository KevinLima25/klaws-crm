"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { schedulingFetch } from "@/lib/scheduling/client"

interface Props {
  appointmentId: string
  onClose: () => void
  onCancelled: () => void
}

export function CancelDialog({ appointmentId, onClose, onCancelled }: Props) {
  const [reason, setReason] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCancel = async () => {
    if (!reason.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await schedulingFetch<{ cancelled: boolean }>(
        `/api/v1/appointments/${appointmentId}/cancel`,
        {
          method: "POST",
          body: JSON.stringify({ reason: reason.trim() }),
        }
      )
      onCancelled()
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Erro ao cancelar")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-lg border border-[#1e2030] bg-[#131520] p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-100 mb-2">Cancelar Agendamento</h2>
        <p className="text-sm text-slate-400 mb-4">Informe o motivo do cancelamento.</p>

        {error && (
          <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Motivo do cancelamento..."
          rows={3}
          maxLength={500}
          className="w-full rounded-lg border border-[#1e2030] bg-[#1c1e30] p-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-indigo-500/50 focus:outline-none resize-none"
        />

        <div className="mt-4 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose} disabled={submitting} className="text-slate-400">
            Voltar
          </Button>
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={!reason.trim() || submitting}
          >
            {submitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Confirmar Cancelamento
          </Button>
        </div>
      </div>
    </div>
  )
}
