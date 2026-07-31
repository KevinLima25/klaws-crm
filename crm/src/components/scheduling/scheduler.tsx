"use client"

import { useState, useEffect, useCallback } from "react"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { schedulingFetch } from "@/lib/scheduling/client"
import { SlotPicker } from "./slot-picker"
import { AppointmentList } from "./appointment-list"
export function Scheduler() {
  const today = new Date().toISOString().slice(0, 10)
  const [date, setDate] = useState(today)
  const [slots, setSlots] = useState<{ start: string; end: string; available: boolean }[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSlots = useCallback(async (d: string) => {
    setLoading(true)
    setError(null)
    try {
      const data = await schedulingFetch<{ date: string; slots: { start: string; end: string; available: boolean }[]; maxDaily: number }>(
        `/api/v1/availability?date=${d}`
      )
      setSlots(data.slots ?? [])
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message || "Erro ao buscar horários")
      setSlots([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSlots(date)
  }, [date, fetchSlots])

  const navigateDay = (offset: number) => {
    const d = new Date(date)
    d.setUTCDate(d.getUTCDate() + offset)
    setDate(d.toISOString().slice(0, 10))
  }

  const formatDate = (d: string) => {
    const [y, m, day] = d.split("-")
    return `${day}/${m}/${y}`
  }

  const weekDayNames = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"]
  const dayOfWeek = new Date(date).getUTCDay()

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-100">Agenda</h1>
        <p className="text-sm text-slate-400">Gerencie horários e agendamentos.</p>
      </header>

      <div className="flex items-center gap-4">
        <button
          onClick={() => navigateDay(-1)}
          className="rounded-lg border border-[#1e2030] bg-[#1c1e30] p-2 text-slate-300 hover:bg-[#1f2136]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="text-center">
          <p className="text-lg font-medium text-slate-100">{formatDate(date)}</p>
          <p className="text-xs text-slate-500">{weekDayNames[dayOfWeek]}</p>
        </div>
        <button
          onClick={() => navigateDay(1)}
          className="rounded-lg border border-[#1e2030] bg-[#1c1e30] p-2 text-slate-300 hover:bg-[#1f2136]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <SlotPicker date={date} slots={slots} onSlotBooked={() => fetchSlots(date)} />
          <AppointmentList date={date} />
        </div>
      )}
    </main>
  )
}
