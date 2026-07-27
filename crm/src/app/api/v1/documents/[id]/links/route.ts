import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
import { extractDocumentActorContext } from "@/modules/documents/application/auth"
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
    const repo = new SupabaseDocumentRepository(supabase)
    const result = await repo.linkDocument({
      documentId: id,
      entityType: body.entityType,
      entityId: body.entityId,
      linkType: body.linkType ?? "attachment",
      createdByEmployeeId: actor.employeeId,
    })
    return apiOk(result, 201)
  } catch (err: unknown) {
    return apiError("LINK_CREATE_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
