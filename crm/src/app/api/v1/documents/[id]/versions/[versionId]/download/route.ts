import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
import { extractDocumentActorContext } from "@/modules/documents/application/auth"
import { apiError } from "@/modules/documents/api/http"
import { NextResponse } from "next/server"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; versionId: string }> },
) {
  try {
    const { id, versionId } = await params
    const supabase = await createClient()
    await extractDocumentActorContext(supabase)
    const repo = new SupabaseDocumentRepository(supabase)
    const version = await repo.getVersion(versionId)
    if (!version) return apiError("VERSION_NOT_FOUND", "Versão não encontrada", 404)

    // Audit
    await supabase.from("document_audit_events").insert({
      document_id: id,
      document_version_id: versionId,
      event_type: "document.download",
      payload: {},
    })

    const v = version as Record<string, unknown>
    return NextResponse.json({
      data: {
        id: v.id as string,
        fileName: v.file_name as string,
        mimeType: v.mime_type as string,
        sizeBytes: v.size_bytes as number,
        sha256: v.sha256 as string,
        driveFileId: v.drive_file_id as string,
      },
    })
  } catch (err: unknown) {
    return apiError("DOWNLOAD_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
