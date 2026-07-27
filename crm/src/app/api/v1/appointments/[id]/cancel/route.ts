import { createClient } from "@/lib/supabase/server"
import { extractSchedulingActorContext } from "@/modules/scheduling/application/auth"
import { apiOk, apiError } from "@/modules/scheduling/api/http"
import { cancelAppointmentSchema } from "@/modules/scheduling/schemas"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const body = await request.json()
    const parsed = cancelAppointmentSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const actor = await extractSchedulingActorContext(supabase)

    const { error } = await supabase
      .from("appointments")
      .update({
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        cancellation_reason: parsed.data.reason,
      })
      .eq("id", id)

    if (error) throw error

    await supabase.from("appointment_events").insert({
      appointment_id: id,
      event_type: "appointment.cancelled",
      actor_employee_id: actor.employeeId,
      payload: { reason: parsed.data.reason },
    })

    return apiOk({ cancelled: true })
  } catch (err: unknown) {
    return apiError("CANCEL_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}
