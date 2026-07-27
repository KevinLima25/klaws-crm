import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/communication/api/http"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("communication_queues")
      .select("id, code, name, department_id, is_active, max_concurrent_per_employee")
      .eq("is_active", true)
      .order("name")

    if (error) throw error
    return apiOk(data)
  } catch (err: unknown) {
    return apiError("QUEUES_FETCH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}
