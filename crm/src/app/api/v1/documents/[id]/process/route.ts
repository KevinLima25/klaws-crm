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
    const body = await request.json()
    const supabase = await createClient()
    const actor = await extractDocumentActorContext(supabase)
    const auth = new SupabaseDocumentAuthorizationService(supabase)
    await auth.assertMayProcess(actor.employeeId, id)
    const repo = new SupabaseDocumentRepository(supabase)
    const { processingId } = await repo.createProcessing({
      documentId: id,
      documentVersionId: body.documentVersionId,
      processingType: body.processingType,
      provider: body.provider ?? "internal",
      model: body.model ?? null,
      inputHash: body.inputHash ?? "pending",
    })
    return apiOk({ processingId }, 201)
  } catch (err: unknown) {
    return apiError("PROCESSING_START_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
