import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
import { SupabaseDocumentAuthorizationService, extractDocumentActorContext } from "@/modules/documents/application/auth"
import { apiOk, apiError } from "@/modules/documents/api/http"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; processingId: string }> },
) {
  try {
    const { processingId } = await params
    const body = await request.json()
    const supabase = await createClient()
    const actor = await extractDocumentActorContext(supabase)
    const auth = new SupabaseDocumentAuthorizationService(supabase)
    await auth.assertMayReview(actor.employeeId, processingId)
    const repo = new SupabaseDocumentRepository(supabase)
    await repo.reviewProcessing({
      processingId,
      reviewRequired: body.reviewRequired ?? false,
      reviewedByEmployeeId: actor.employeeId,
    })
    return apiOk({ reviewed: true })
  } catch (err: unknown) {
    return apiError("REVIEW_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
