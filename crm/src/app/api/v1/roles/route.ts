import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from("roles").select("*, permissions:role_permissions(permission:permissions(code))").eq("is_active", true).order("name")
    if (error) throw error
    return apiOk(data)
  } catch (err: unknown) {
    return apiError("ROLES_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
