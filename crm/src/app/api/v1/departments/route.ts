import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from("departments").select("*").eq("is_active", true).order("name")
    if (error) throw error
    return apiOk(data)
  } catch (err: unknown) {
    return apiError("DEPARTMENTS_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
