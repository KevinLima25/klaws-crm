import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data } = await supabase.from("metric_definitions").select("id").limit(1)
    return NextResponse.json({
      ready: true,
      timestamp: new Date().toISOString(),
    })
  } catch {
    return NextResponse.json(
      { ready: false, timestamp: new Date().toISOString() },
      { status: 503 },
    )
  }
}
