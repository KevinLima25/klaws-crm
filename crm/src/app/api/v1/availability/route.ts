import { createClient } from "@/lib/supabase/server"
import { extractSchedulingActorContext } from "@/modules/scheduling/application/auth"
import { apiOk, apiError } from "@/modules/scheduling/api/http"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date")
    if (!date) return apiError("VALIDATION_ERROR", "Parâmetro date é obrigatório", 400)

    const supabase = await createClient()
    await extractSchedulingActorContext(supabase)

    const { data: rules } = await supabase
      .from("availability_rules")
      .select("*")
      .eq("is_active", true)

    const { data: existing } = await supabase
      .from("appointments")
      .select("starts_at, ends_at")
      .gte("starts_at", `${date}T00:00:00Z`)
      .lt("starts_at", `${date}T23:59:59Z`)
      .in("status", ["scheduled", "confirmed"])

    const dayOfWeek = new Date(date).getUTCDay()
    const dayRule = (rules ?? []).find((r: { weekday: number }) => r.weekday === dayOfWeek)

    if (!dayRule) return apiOk({ slots: [] })

    const slots: { start: string; end: string; available: boolean }[] = []
    const [sh, sm] = dayRule.start_time.split(":").map(Number)
    const [eh, em] = dayRule.end_time.split(":").map(Number)
    const startMin = sh * 60 + sm
    const endMin = eh * 60 + em

    for (let m = startMin; m + 30 <= endMin; m += 30) {
      const h = Math.floor(m / 60)
      const min = m % 60
      const startStr = `${date}T${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}:00.000Z`
      const endMinTotal = m + 30
      const eh2 = Math.floor(endMinTotal / 60)
      const em2 = endMinTotal % 60
      const endStr = `${date}T${String(eh2).padStart(2, "0")}:${String(em2).padStart(2, "0")}:00.000Z`

      if (!isValidSlot(startStr, endStr, dayRule)) continue

      const conflict = (existing ?? []).some((e: { starts_at: string }) => e.starts_at === startStr)
      slots.push({ start: startStr, end: endStr, available: !conflict })
    }

    return apiOk({ date, slots, maxDaily: dayRule.max_daily_appointments })
  } catch (err: unknown) {
    return apiError("AVAILABILITY_FETCH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}

function isValidSlot(start: string, end: string, rule: { start_time: string; end_time: string }): boolean {
  const [sh, sm] = rule.start_time.split(":").map(Number)
  const [eh, em] = rule.end_time.split(":").map(Number)
  const startMin = sh * 60 + sm
  const endMin = eh * 60 + em
  const s = new Date(start)
  const e = new Date(end)
  const sMin = s.getUTCHours() * 60 + s.getUTCMinutes()
  const eMin = e.getUTCHours() * 60 + e.getUTCMinutes()
  return sMin >= startMin && eMin <= endMin
}
