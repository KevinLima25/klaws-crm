import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
import { extractDocumentActorContext } from "@/modules/documents/application/auth"
import { apiOk, apiError } from "@/modules/documents/api/http"

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; linkId: string }> },
) {
  try {
    const { linkId } = await params
    const supabase = await createClient()
    await extractDocumentActorContext(supabase)
    const repo = new SupabaseDocumentRepository(supabase)
    await repo.unlinkDocument(linkId)
    return apiOk({ deleted: true })
  } catch (err: unknown) {
    return apiError("LINK_DELETE_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
