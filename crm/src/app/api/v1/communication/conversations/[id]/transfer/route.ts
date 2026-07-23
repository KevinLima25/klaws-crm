import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { SupabaseCommunicationRepository } from "@/modules/communication/infrastructure/supabase-repository"
import { CommunicationService } from "@/modules/communication/application/service"
import { SupabaseAuthorizationService, extractActorContext } from "@/modules/communication/application/auth"
import { apiOk, apiError } from "@/modules/communication/api/http"
import { transferConversationSchema } from "@/modules/communication/schemas"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const parsed = transferConversationSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const actor = await extractActorContext(supabase)
    const repo = new SupabaseCommunicationRepository(supabase)
    const auth = new SupabaseAuthorizationService(supabase)
    const service = new CommunicationService(repo, auth)

    await service.transferConversation(actor, {
      conversationId: id,
      ...parsed.data,
    })
    return apiOk({ status: "transferred" })
  } catch (err: any) {
    if (err.message === "TRANSFER_NOT_ALLOWED") {
      return apiError("TRANSFER_NOT_ALLOWED", err.message, 403)
    }
    if (err.message === "INVALID_STATE_TRANSITION") {
      return apiError("INVALID_STATE_TRANSITION", err.message, 409)
    }
    return apiError("TRANSFER_FAILED", err.message, 500)
  }
}
