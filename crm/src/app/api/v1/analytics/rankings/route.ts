import { createClient } from "@/lib/supabase/server"
import { extractAnalyticsActorContext } from "@/modules/analytics/application/auth"
import { apiOk, apiError } from "@/modules/analytics/api/http"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    await extractAnalyticsActorContext(supabase)

    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")

    let query = supabase
      .from("ranking_snapshots")
      .select("*")
      .order("generated_at", { ascending: false })

    if (code) {
      query = query.eq("ranking_code", code)
    }

    const { data, error } = await query
    if (error) throw error

    return apiOk(data ?? [])
  } catch (err: unknown) {
    return apiError("RANKINGS_FETCH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}
