import { createClient } from "@/lib/supabase/server"
import { SupabaseCustomerAuthorizationService } from "@/modules/customer/application/auth"
import { apiOk, apiError } from "@/modules/customer/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return apiError("Unauthorized", "Not authenticated", 401)

    const auth = new SupabaseCustomerAuthorizationService(supabase)
    await auth.assertMayViewTimeline(user.id, id)

    const { data, error } = await supabase
      .from("customer_status_history")
      .select("*, changed_by:profiles(full_name)")
      .eq("customer_id", id)
      .order("created_at", { ascending: false })

    if (error) throw error
    return apiOk(data)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    if (msg === "TIMELINE_RESTRICTED") {
      return apiError("TIMELINE_RESTRICTED", "Acesso restrito a líderes ou superiores", 403)
    }
    return apiError("TIMELINE_FETCH_FAILED", msg, 500)
  }
}
