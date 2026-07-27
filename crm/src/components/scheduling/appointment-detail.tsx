"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Calendar, Clock, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { schedulingFetch } from "@/lib/scheduling/client"
import { CancelDialog } from "./cancel-dialog"

interface AppointmentFull {
  id: string
  starts_at: string
  ends_at: string
  status: string
  customer_id: string | null
  appointment_type_id: string
  created_by_employee_id: string | null
  cancelled_at: string | null
  cancellation_reason: string | null
  notes: string | null
  google_event_id: string | null
}

export function AppointmentDetail({ appointmentId }: { appointmentId: string }) {
  const router = useRouter()
  const [apt, setApt] = useState<AppointmentFull | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCancel, setShowCancel] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    setError(null)
    schedulingFetch<AppointmentFull>(`/api/v1/appointments/${appointmentId}`)
      .then(setApt)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
  }, [appointmentId])

  const formatTime = (iso: string) => {
    const d = new Date(iso)
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`
  }

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`
  }

  const statusLabel: Record<string, string> = {
    scheduled: "Agendado",
    confirmed: "Confirmado",
    in_progress: "Em andamento",
    completed: "Concluído",
    cancelled: "Cancelado",
    no_show: "Não compareceu",
  }

  const statusColor: Record<string, string> = {
    scheduled: "text-blue-400",
    confirmed: "text-emerald-400",
    in_progress: "text-amber-400",
    completed: "text-slate-400",
    cancelled: "text-rose-400",
    no_show: "text-rose-400",
  }

  if (loading) {
    return (
      <main className="flex items-center justify-center p-6 min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </main>
    )
  }

  if (error || !apt) {
    return (
      <main className="space-y-4 p-6">
        <Button variant="ghost" onClick={() => router.back()} className="text-slate-400">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
          {error || "Agendamento não encontrado"}
        </div>
      </main>
    )
  }

  const canCancel = apt.status === "scheduled" || apt.status === "confirmed"

  return (
    <main className="space-y-6 p-6">
      <Button variant="ghost" onClick={() => router.push("/crm/appointments")} className="text-slate-400">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Voltar para Agenda
      </Button>

      <div className="rounded-lg border border-[#1e2030] bg-[#131520] p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-slate-100">Detalhes do Agendamento</h1>
          <span className={`text-sm font-medium ${statusColor[apt.status] ?? "text-slate-400"}`}>
            {statusLabel[apt.status] ?? apt.status}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg bg-[#1c1e30] p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
              <Calendar className="h-4 w-4" />
              <span>Data</span>
            </div>
            <p className="text-sm font-medium text-slate-200">{formatDate(apt.starts_at)}</p>
          </div>

          <div className="rounded-lg bg-[#1c1e30] p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
              <Clock className="h-4 w-4" />
              <span>Horário</span>
            </div>
            <p className="text-sm font-medium text-slate-200">
              {formatTime(apt.starts_at)} - {formatTime(apt.ends_at)}
            </p>
          </div>

          <div className="rounded-lg bg-[#1c1e30] p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
              <Calendar className="h-4 w-4" />
              <span>Status</span>
            </div>
            <p className={`text-sm font-medium ${statusColor[apt.status] ?? "text-slate-200"}`}>
              {statusLabel[apt.status] ?? apt.status}
            </p>
          </div>
        </div>

        {apt.notes && (
          <div className="mt-4 rounded-lg bg-[#1c1e30] p-4">
            <p className="text-xs text-slate-500 mb-1">Observações</p>
            <p className="text-sm text-slate-200">{apt.notes}</p>
          </div>
        )}

        {apt.cancelled_at && (
          <div className="mt-4 rounded-lg bg-rose-500/10 border border-rose-500/30 p-4">
            <p className="text-xs text-rose-400 mb-1">Cancelado em {formatDate(apt.cancelled_at)}</p>
            {apt.cancellation_reason && (
              <p className="text-sm text-rose-300">{apt.cancellation_reason}</p>
            )}
          </div>
        )}
      </div>

      {canCancel && (
        <div className="flex gap-3">
          <Button variant="destructive" onClick={() => setShowCancel(true)}>
            Cancelar Agendamento
          </Button>
        </div>
      )}

      {showCancel && (
        <CancelDialog
          appointmentId={appointmentId}
          onClose={() => setShowCancel(false)}
          onCancelled={() => {
            setShowCancel(false)
            router.refresh()
          }}
        />
      )}
    </main>
  )
}
