import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data, error } = await supabase.from("employee_sessions")
      .select("*").eq("employee_id", id).order("started_at", { ascending: false })
    if (error) throw error
    return apiOk(data)
  } catch (err: any) {
    return apiError("SESSIONS_FETCH_FAILED", err.message, 500)
  }
}
