import { createClient } from "@/lib/supabase/server"
import { extractSchedulingActorContext } from "@/modules/scheduling/application/auth"
import { apiOk, apiError } from "@/modules/scheduling/api/http"
import { createAppointmentSchema } from "@/modules/scheduling/schemas"
import { assertValidAppointmentSlot, assertDailyLimitNotExceeded } from "@/modules/scheduling/domain/rules"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date")
    const supabase = await createClient()
    await extractSchedulingActorContext(supabase)

    let query = supabase
      .from("appointments")
      .select("*")
      .order("starts_at", { ascending: false })

    if (date) {
      query = query.gte("starts_at", `${date}T00:00:00Z`).lt("starts_at", `${date}T23:59:59Z`)
    }

    const { data, error } = await query
    if (error) throw error
    return apiOk(data ?? [])
  } catch (err: unknown) {
    return apiError("APPOINTMENTS_FETCH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = createAppointmentSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const actor = await extractSchedulingActorContext(supabase)

    assertValidAppointmentSlot(parsed.data.startsAt, parsed.data.endsAt)

    const dateStr = parsed.data.startsAt.slice(0, 10)
    const { count } = await supabase
      .from("appointments")
      .select("*", { count: "exact", head: true })
      .gte("starts_at", `${dateStr}T00:00:00Z`)
      .lt("starts_at", `${dateStr}T23:59:59Z`)
      .in("status", ["scheduled", "confirmed"])

    assertDailyLimitNotExceeded(count ?? 0)

    const { data, error } = await supabase
      .from("appointments")
      .insert({
        customer_id: parsed.data.customerId ?? null,
        appointment_type_id: parsed.data.appointmentTypeId,
        starts_at: parsed.data.startsAt,
        ends_at: parsed.data.endsAt,
        notes: parsed.data.notes ?? null,
        created_by_employee_id: actor.employeeId,
      })
      .select("id")
      .single()

    if (error) {
      if (error.code === "23505") return apiError("SLOT_CONFLICT", "Horário já agendado", 409)
      throw error
    }

    return apiOk({ appointmentId: data.id as string }, 201)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    if (msg.startsWith("APPOINTMENT_")) {
      return apiError(msg, msg, 400)
    }
    return apiError("APPOINTMENT_CREATE_FAILED", msg, 500)
  }
}
