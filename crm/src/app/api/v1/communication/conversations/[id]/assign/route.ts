import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { SupabaseCommunicationRepository } from "@/modules/communication/infrastructure/supabase-repository"
import { CommunicationService } from "@/modules/communication/application/service"
import { SupabaseAuthorizationService, extractActorContext } from "@/modules/communication/application/auth"
import { apiOk, apiError } from "@/modules/communication/api/http"
import { assignConversationSchema } from "@/modules/communication/schemas"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const parsed = assignConversationSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("VALIDATION_ERROR", "Invalid payload", 400, parsed.error.flatten())
    }

    const supabase = await createClient()
    const actor = await extractActorContext(supabase)
    const repo = new SupabaseCommunicationRepository(supabase)
    const auth = new SupabaseAuthorizationService(supabase)
    const service = new CommunicationService(repo, auth)

    const result = await service.assignConversation(actor, {
      conversationId: id,
      idempotencyKey: parsed.data.idempotencyKey,
    })
    return apiOk(result)
  } catch (err: any) {
    if (err.message === "CONVERSATION_ALREADY_ASSIGNED") {
      return apiError("CONVERSATION_ALREADY_ASSIGNED", err.message, 409)
    }
    if (err.message === "EMPLOYEE_NOT_AUTHORIZED") {
      return apiError("EMPLOYEE_NOT_AUTHORIZED", err.message, 403)
    }
    return apiError("ASSIGN_FAILED", err.message, 500)
  }
}
