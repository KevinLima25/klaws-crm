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
    await auth.assertMayShare(actor.employeeId, id)
    const repo = new SupabaseDocumentRepository(supabase)

    const crypto = require("node:crypto")
    const token = crypto.randomBytes(32).toString("hex")
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex")

    const result = await repo.createShare({
      documentId: id,
      shareType: body.shareType ?? "internal_link",
      tokenHash,
      expiresAt: body.expiresAt,
      createdByEmployeeId: actor.employeeId,
    })
    return apiOk({ ...result, token }, 201)
  } catch (err: any) {
    return apiError("SHARE_CREATE_FAILED", err.message, 500)
  }
}
