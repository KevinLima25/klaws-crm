import { NextResponse } from "next/server"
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
  } catch (err: any) {
    if (err.message === "AI_HANDOFF_LOCKED") {
      return apiError("AI_HANDOFF_LOCKED", "AI cannot respond after handoff", 403)
    }
    if (err.message === "MESSAGE_DUPLICATE") {
      return apiError("MESSAGE_DUPLICATE", err.message, 409)
    }
    return apiError("MESSAGE_FAILED", err.message, 500)
  }
}
