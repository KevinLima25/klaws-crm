import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/customer/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data, error } = await supabase.from("customer_dependents").select("*, enrollment:customer_enrollments!inner(customer_id)").eq("enrollment.customer_id", id).is("ended_at", null)
    if (error) throw error
    return apiOk(data)
  } catch (err: any) {
    return apiError("DEPENDENTS_FETCH_FAILED", err.message, 500)
  }
}
