import { extractAnalyticsActorContext } from "@/modules/analytics/application/auth"
import { apiOk, apiError } from "@/modules/analytics/api/http"
import { RefreshMetrics } from "@/modules/analytics/refresh"
import { refreshAnalyticsSchema } from "@/modules/analytics/schemas"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = refreshAnalyticsSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    await extractAnalyticsActorContext(supabase)

    const refresher = new RefreshMetrics()
    const result = await refresher.execute(parsed.data.metricCodes, parsed.data.period)

    return apiOk(result)
  } catch (err: unknown) {
    return apiError("REFRESH_FAILED", err instanceof Error ? err.message : "Unknown error", 500)
  }
}
