import { createClient } from "@/lib/supabase/server"
import { calculatePeriodRange } from "@/modules/analytics/domain/rules"
import { score } from "@/modules/reconciliation/scoring"

export class RefreshMetrics {
  async execute(codes?: string[], period?: string) {
    const supabase = await createClient()
    const range = period ? calculatePeriodRange(period) : calculatePeriodRange("today")

    let query = supabase
      .from("metric_definitions")
      .select("*")
      .eq("is_active", true)

    if (codes && codes.length > 0) {
      query = query.in("code", codes)
    }

    const { data: definitions } = await query

    if (!definitions || definitions.length === 0) return { refreshed: 0 }

    let refreshed = 0

    for (const def of definitions) {
      const value = await this.computeMetric(supabase, def.code, range)
      if (value === null) continue

      await supabase.from("metric_snapshots").insert({
        metric_id: def.id,
        scope_type: "global",
        period_start: new Date(range.start).toISOString(),
        period_end: new Date(range.end).toISOString(),
        value_numeric: typeof value === "number" ? value : null,
        value_json: typeof value === "object" ? value : null,
      })

      refreshed++
    }

    return { refreshed }
  }

  private async computeMetric(
    supabase: ReturnType<typeof createClient> extends Promise<infer T> ? T : never,
    code: string,
    range: { start: string; end: string },
  ): Promise<number | Record<string, unknown> | null> {
    switch (code) {
      case "total_appointments": {
        const { count } = await supabase
          .from("appointments")
          .select("*", { count: "exact", head: true })
          .gte("created_at", range.start)
          .lt("created_at", range.end)
        return count ?? 0
      }
      case "total_receipts": {
        const { count } = await supabase
          .from("payment_receipts")
          .select("*", { count: "exact", head: true })
          .gte("created_at", range.start)
          .lt("created_at", range.end)
        return count ?? 0
      }
      case "total_documents": {
        const { count } = await supabase
          .from("documents")
          .select("*", { count: "exact", head: true })
          .gte("created_at", range.start)
          .lt("created_at", range.end)
        return count ?? 0
      }
      default:
        return null
    }
  }
}
