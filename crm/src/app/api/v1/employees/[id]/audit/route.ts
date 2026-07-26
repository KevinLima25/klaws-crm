import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/employee/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data, error } = await supabase.from("employee_audit_events")
      .select("*, actor:profiles!actor_employee_id(full_name)")
      .eq("employee_id", id)
      .order("created_at", { ascending: false })
      .limit(100)
    if (error) throw error
    return apiOk(data)
  } catch (err: any) {
    return apiError("AUDIT_FETCH_FAILED", err.message, 500)
  }
}
