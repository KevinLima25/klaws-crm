import { createClient } from "@/lib/supabase/server"
import { extractDocumentActorContext } from "@/modules/documents/application/auth"
import { apiOk, apiError } from "@/modules/documents/api/http"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    await extractDocumentActorContext(supabase)
    const { data, error } = await supabase
      .from("document_audit_events")
      .select("*")
      .eq("document_id", id)
      .order("created_at", { ascending: false })
    if (error) throw error
    return apiOk(data ?? [])
  } catch (err: unknown) {
    return apiError("TIMELINE_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
