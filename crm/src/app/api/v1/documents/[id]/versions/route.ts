import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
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
      .from("document_versions")
      .select("*")
      .eq("document_id", id)
      .order("version_number", { ascending: false })
    if (error) throw error
    return apiOk(data ?? [])
  } catch (err: unknown) {
    return apiError("VERSIONS_FETCH_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}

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

    const doc = await repo.getById(id)
    if (!doc) return apiError("DOCUMENT_NOT_FOUND", "Documento não encontrado", 404)

    if (!body.driveFileId) return apiError("VALIDATION_ERROR", "driveFileId é obrigatório", 400)

    const result = await repo.addVersion({
      documentId: id,
      fileName: body.fileName ?? "unknown",
      mimeType: body.mimeType ?? "application/octet-stream",
      sizeBytes: body.sizeBytes ?? 0,
      sha256: body.sha256,
      origin: body.origin ?? "manual",
      reason: body.reason ?? null,
      driveFileId: body.driveFileId,
      createdByEmployeeId: actor.employeeId,
    })
    return apiOk(result, 201)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    if (msg === "DOCUMENT_ALREADY_DELETED") {
      return apiError("DOCUMENT_ALREADY_DELETED", "Documento deletado não pode receber versões", 409)
    }
    return apiError("VERSION_CREATE_FAILED", msg, 500)
  }
}
