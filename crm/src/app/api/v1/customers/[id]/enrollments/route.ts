import { createClient } from "@/lib/supabase/server"
import { apiOk, apiError } from "@/modules/customer/api/http"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data, error } = await supabase.from("customer_enrollments").select("*").eq("customer_id", id).is("archived_at", null)
    if (error) throw error
    return apiOk(data)
  } catch (err: unknown) {
    return apiError("ENROLLMENTS_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
