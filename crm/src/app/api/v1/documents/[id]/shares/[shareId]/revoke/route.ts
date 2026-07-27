import { createClient } from "@/lib/supabase/server"
import { SupabaseDocumentRepository } from "@/modules/documents/infrastructure/supabase-repository"
import { extractDocumentActorContext } from "@/modules/documents/application/auth"
import { apiOk, apiError } from "@/modules/documents/api/http"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; shareId: string }> },
) {
  try {
    const { shareId } = await params
    const supabase = await createClient()
    await extractDocumentActorContext(supabase)
    const repo = new SupabaseDocumentRepository(supabase)
    await repo.revokeShare(shareId)
    return apiOk({ revoked: true })
  } catch (err: unknown) {
    return apiError("SHARE_REVOKE_FAILED", err instanceof Error ? err.message : String(err), 500)
  }
}
