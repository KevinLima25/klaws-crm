import { createClient } from "@/lib/supabase/server"
import { extractAnalyticsActorContext } from "@/modules/analytics/application/auth"
import { apiOk, apiError } from "@/modules/analytics/api/http"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    await extractAnalyticsActorContext(supabase)

    const { searchParams } = new URL(request.url)
    const codes = searchParams.get("codes")?.split(",").filter(Boolean)
    // const scopeType = searchParams.get("scopeType")
    // const scopeId = searchParams.get("scopeId")

    let query = supabase
      .from("metric_definitions")
      .select("*, snapshots:metric_snapshots(*)")
      .eq("is_active", true)
      .order("code")

    if (codes && codes.length > 0) {
      query = query.in("code", codes)
    }

    const { data, error } = await query
    if (error) throw error

    return apiOk(data ?? [])
  } catch (err: unknown) {
    return apiError("METRICS_FETCH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}
