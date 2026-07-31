import { createClient } from "@/lib/supabase/server"
import { SupabaseCommunicationRepository } from "@/modules/communication/infrastructure/supabase-repository"
import { CommunicationService } from "@/modules/communication/application/service"
import { SupabaseAuthorizationService, extractActorContext } from "@/modules/communication/application/auth"
import { apiOk, apiError } from "@/modules/communication/api/http"
import { closeConversationSchema } from "@/modules/communication/schemas"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const parsed = closeConversationSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const actor = await extractActorContext(supabase)
    const repo = new SupabaseCommunicationRepository(supabase)
    const auth = new SupabaseAuthorizationService(supabase)
    const service = new CommunicationService(repo, auth)

    await service.closeConversation(actor, {
      conversationId: id,
      ...parsed.data,
    })
    return apiOk({ status: "closed" })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    if (msg === "INVALID_STATE_TRANSITION") {
      return apiError("INVALID_STATE_TRANSITION", msg, 409)
    }
    if (msg === "CONVERSATION_ALREADY_CLOSED") {
      return apiError("CONVERSATION_ALREADY_CLOSED", msg, 409)
    }
    if (msg === "CONVERSATION_NOT_FOUND") {
      return apiError("CONVERSATION_NOT_FOUND", msg, 404)
    }
    return apiError("CLOSE_FAILED", msg, 500)
  }
}
