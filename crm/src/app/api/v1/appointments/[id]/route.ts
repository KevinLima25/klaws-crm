import { createClient } from "@/lib/supabase/server"
import { extractSchedulingActorContext } from "@/modules/scheduling/application/auth"
import { apiOk, apiError } from "@/modules/scheduling/api/http"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    await extractSchedulingActorContext(supabase)

    const { data, error } = await supabase
      .from("appointments")
      .select("*, appointment_type:appointment_types(*), events:appointment_events(*)")
      .eq("id", id)
      .single()

    if (error) {
      if (error.code === "PGRST116") return apiError("APPOINTMENT_NOT_FOUND", "Agendamento não encontrado", 404)
      throw error
    }
    return apiOk(data)
  } catch (err: unknown) {
    return apiError("APPOINTMENT_FETCH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}
