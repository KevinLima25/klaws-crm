"use client"

import { useState } from "react"
import { Clock, Loader2, Check } from "lucide-react"
import { schedulingFetch } from "@/lib/scheduling/client"
interface Slot {
  start: string
  end: string
  available: boolean
}

interface Props {
  date: string
  slots: Slot[]
  onSlotBooked: () => void
}

export function SlotPicker({ date: _date, slots, onSlotBooked }: Props) {
  void _date
  const [selected, setSelected] = useState<string | null>(null)
  const [booking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const formatTime = (iso: string) => {
    const d = new Date(iso)
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`
  }

  const handleBook = async (slot: Slot) => {
    setSelected(slot.start)
    setError(null)
    setSuccess(null)

    try {
      await schedulingFetch<{ appointmentId: string }>("/api/v1/appointments", {
        method: "POST",
        body: JSON.stringify({
          customerId: null,
          appointmentTypeId: "00000000-0000-0000-0000-000000000000",
          startsAt: slot.start,
          endsAt: slot.end,
        }),
      })
      setSuccess(`Agendado para ${formatTime(slot.start)}`)
      onSlotBooked()
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Erro ao agendar")
    } finally {
      setSelected(null)
    }
  }

  if (slots.length === 0) {
    return (
      <div className="rounded-lg border border-[#1e2030] bg-[#131520] p-6">
        <h2 className="mb-4 text-lg font-medium text-slate-100">Horários Disponíveis</h2>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Clock className="h-4 w-4" />
          <span>Nenhum horário disponível para esta data.</span>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-[#1e2030] bg-[#131520] p-6">
      <h2 className="mb-4 text-lg font-medium text-slate-100">Horários Disponíveis</h2>
      <p className="mb-4 text-xs text-slate-500">
        {slots.filter((s) => s.available).length} de {slots.length} vagas disponíveis
      </p>

      {error && (
        <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 text-sm text-emerald-300 flex items-center gap-2">
          <Check className="h-4 w-4" />
          {success}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {slots.map((slot) => {
          const isAvailable = slot.available
          const isPast = new Date(slot.start) <= new Date()
          const isSelected = selected === slot.start

          if (!isAvailable || isPast) {
            return (
              <div
                key={slot.start}
                className="rounded-lg border border-[#1e2030] bg-[#0e1019] px-3 py-2 text-center text-xs text-slate-600 cursor-not-allowed"
              >
                {formatTime(slot.start)}
              </div>
            )
          }

          return (
            <button
              key={slot.start}
              onClick={() => handleBook(slot)}
              disabled={isSelected && booking}
              className="rounded-lg border border-[#1e2030] bg-[#1c1e30] px-3 py-2 text-center text-xs text-slate-200 hover:bg-indigo-500/20 hover:border-indigo-500/50 transition-all disabled:opacity-50"
            >
              {isSelected && booking ? (
                <Loader2 className="mx-auto h-3 w-3 animate-spin" />
              ) : (
                formatTime(slot.start)
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
