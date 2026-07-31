import { createClient } from "@/lib/supabase/server"
import { SupabaseCommunicationRepository } from "@/modules/communication/infrastructure/supabase-repository"
import { CommunicationService } from "@/modules/communication/application/service"
import { SupabaseAuthorizationService, extractActorContext } from "@/modules/communication/application/auth"
import { apiOk, apiError } from "@/modules/communication/api/http"
import { sendMessageSchema } from "@/modules/communication/schemas"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const parsed = sendMessageSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const actor = await extractActorContext(supabase)
    const repo = new SupabaseCommunicationRepository(supabase)
    const auth = new SupabaseAuthorizationService(supabase)
    const service = new CommunicationService(repo, auth)

    const result = await service.sendHumanMessage(actor, {
      conversationId: id,
      ...parsed.data,
    })
    return apiOk(result, 201)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    if (msg === "AI_HANDOFF_LOCKED") {
      return apiError("AI_HANDOFF_LOCKED", "AI cannot respond after handoff", 403)
    }
    if (msg === "MESSAGE_DUPLICATE") {
      return apiError("MESSAGE_DUPLICATE", msg, 409)
    }
    return apiError("MESSAGE_FAILED", msg, 500)
  }
}
