import type { SupabaseClient } from "@supabase/supabase-js"
import type { MetricRepository } from "../application/contracts"

export class SupabaseMetricRepository implements MetricRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listDefinitions(codes?: string[]) {
    let query = this.db.from("metric_definitions").select("*")
    if (codes && codes.length > 0) query = query.in("code", codes)
    const { data, error } = await query
    if (error) throw error
    return data ?? []
  }

  async createSnapshot(input: {
    metricId: string
    scopeType: string
    scopeId?: string
    periodStart: string
    periodEnd: string
    valueNumeric?: number
    valueJson?: Record<string, unknown>
  }) {
    const { data, error } = await this.db
      .from("metric_snapshots")
      .insert({
        metric_id: input.metricId,
        scope_type: input.scopeType,
        scope_id: input.scopeId ?? null,
        period_start: input.periodStart,
        period_end: input.periodEnd,
        value_numeric: input.valueNumeric ?? null,
        value_json: input.valueJson ?? null,
      })
      .select("id")
      .single()
    if (error) throw error
    return { id: data.id as string }
  }

  async findSnapshots(input: {
    metricIds?: string[]
    scopeType?: string
    scopeId?: string
    periodStart?: string
    periodEnd?: string
  }) {
    let query = this.db.from("metric_snapshots").select("*")
    if (input.metricIds && input.metricIds.length > 0) query = query.in("metric_id", input.metricIds)
    if (input.scopeType) query = query.eq("scope_type", input.scopeType)
    if (input.scopeId) query = query.eq("scope_id", input.scopeId)
    if (input.periodStart) query = query.gte("period_start", input.periodStart)
    if (input.periodEnd) query = query.lte("period_end", input.periodEnd)
    const { data, error } = await query.order("period_start", { ascending: false })
    if (error) throw error
    return data ?? []
  }

  async listRankings(code?: string) {
    let query = this.db.from("ranking_snapshots").select("*").order("period_start", { ascending: false })
    if (code) query = query.eq("ranking_code", code)
    const { data, error } = await query
    if (error) throw error
    return data ?? []
  }

  async saveRanking(input: {
    rankingCode: string
    periodStart: string
    periodEnd: string
    entries: unknown[]
  }) {
    const { data, error } = await this.db
      .from("ranking_snapshots")
      .insert({
        ranking_code: input.rankingCode,
        period_start: input.periodStart,
        period_end: input.periodEnd,
        entries: input.entries,
      })
      .select("id")
      .single()
    if (error) throw error
    return { id: data.id as string }
  }
}
