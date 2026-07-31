import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
import { SupabaseDocumentAuthorizationService, extractDocumentActorContext } from "@/modules/documents/application/auth"
import { apiOk, apiError } from "@/modules/documents/api/http"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    await extractDocumentActorContext(supabase)
    const repo = new SupabaseDocumentRepository(supabase)
    const doc = await repo.getById(id)
    if (!doc) return apiError("DOCUMENT_NOT_FOUND", "Documento não encontrado", 404)
    return apiOk(doc)
  } catch (err: unknown) {
    return apiError("DOCUMENT_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const actor = await extractDocumentActorContext(supabase)
    const auth = new SupabaseDocumentAuthorizationService(supabase)
    await auth.assertMayDeleteDocument(actor.employeeId, id)
    const repo = new SupabaseDocumentRepository(supabase)
    await repo.updateStatus({ documentId: id, status: "deleted", actorEmployeeId: actor.employeeId })
    return apiOk({ deleted: true })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    return apiError("DOCUMENT_DELETE_FAILED", msg, 500)
  }
}
