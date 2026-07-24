import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  const checks: Record<string, string> = {}

  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from("metric_definitions").select("id").limit(1)
    if (error) throw error
    checks.database = data ? "ok" : "error"
  } catch {
    checks.database = "error"
  }

  const allOk = Object.values(checks).every((v) => v === "ok")

  return NextResponse.json({
    status: allOk ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    checks,
  })
}
