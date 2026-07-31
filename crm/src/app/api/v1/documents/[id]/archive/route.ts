import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
import { SupabaseDocumentAuthorizationService, extractDocumentActorContext } from "@/modules/documents/application/auth"
import { apiOk, apiError } from "@/modules/documents/api/http"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const actor = await extractDocumentActorContext(supabase)
    const auth = new SupabaseDocumentAuthorizationService(supabase)
    await auth.assertMayUpdateDocument(actor.employeeId, id)
    const repo = new SupabaseDocumentRepository(supabase)
    await repo.updateStatus({ documentId: id, status: "archived", actorEmployeeId: actor.employeeId })
    return apiOk({ archived: true })
  } catch (err: unknown) {
    return apiError("ARCHIVE_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
