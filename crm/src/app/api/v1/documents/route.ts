import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
import { SupabaseDocumentAuthorizationService, extractDocumentActorContext } from "@/modules/documents/application/auth"
import { apiOk, apiError } from "@/modules/documents/api/http"
import { createDocumentSchema } from "@/modules/documents/schemas"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const supabase = await createClient()
    await extractDocumentActorContext(supabase)
    const repo = new SupabaseDocumentRepository(supabase)
    const results = await repo.search({
      title: searchParams.get("title") || undefined,
      documentType: searchParams.get("documentType") || undefined,
      status: searchParams.get("status") as import("@/modules/documents/types").DocumentStatus | undefined,
      folderId: searchParams.get("folderId") || undefined,
      limit: Number(searchParams.get("limit")) || 50,
      offset: Number(searchParams.get("offset")) || 0,
    })
    return apiOk(results)
  } catch (err: unknown) {
    return apiError("DOCUMENTS_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = createDocumentSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const actor = await extractDocumentActorContext(supabase)
    const auth = new SupabaseDocumentAuthorizationService(supabase)
    await auth.assertMayCreateDocument(actor.employeeId)

    const repo = new SupabaseDocumentRepository(supabase)
    const result = await repo.create({
      folderId: parsed.data.folderId ?? null,
      documentType: parsed.data.documentType,
      title: parsed.data.title,
      classification: parsed.data.classification ?? null,
      sourceSystem: parsed.data.sourceSystem ?? "klaws",
      createdByEmployeeId: actor.employeeId,
    })
    return apiOk(result, 201)
  } catch (err: unknown) {
    return apiError("DOCUMENT_CREATE_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
