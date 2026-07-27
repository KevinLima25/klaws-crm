"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Calendar, Loader2 } from "lucide-react"
import { schedulingFetch } from "@/lib/scheduling/client"

interface AppointmentItem {
  id: string
  starts_at: string
  ends_at: string
  status: string
  customer_id: string | null
  appointment_type_id: string
  google_event_id: string | null
}

interface Props {
  date: string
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
  scheduled: "text-blue-400 bg-blue-500/10",
  confirmed: "text-emerald-400 bg-emerald-500/10",
  in_progress: "text-amber-400 bg-amber-500/10",
  completed: "text-slate-400 bg-slate-500/10",
  cancelled: "text-rose-400 bg-rose-500/10",
  no_show: "text-rose-400 bg-rose-500/10",
}

export function AppointmentList({ date }: Props) {
  const [appointments, setAppointments] = useState<AppointmentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    setError(null)
    schedulingFetch<AppointmentItem[]>(`/api/v1/appointments?date=${date}`)
      .then(setAppointments)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
  }, [date])

  const formatTime = (iso: string) => {
    const d = new Date(iso)
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`
  }

  return (
    <div className="rounded-lg border border-[#1e2030] bg-[#131520] p-6">
      <h2 className="mb-4 text-lg font-medium text-slate-100">Agendamentos do Dia</h2>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        </div>
      ) : error ? (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      ) : appointments.length === 0 ? (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Calendar className="h-4 w-4" />
          <span>Nenhum agendamento para esta data.</span>
        </div>
      ) : (
        <div className="space-y-2">
          {appointments.map((apt) => (
            <Link
              key={apt.id}
              href={`/crm/appointments/${apt.id}`}
              className="flex items-center justify-between rounded-lg border border-[#1e2030] bg-[#1c1e30] px-4 py-3 hover:bg-[#1f2136] transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="text-sm font-medium text-slate-200">
                  {formatTime(apt.starts_at)} - {formatTime(apt.ends_at)}
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${statusColor[apt.status] ?? "text-slate-400 bg-slate-500/10"}`}>
                {statusLabel[apt.status] ?? apt.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
